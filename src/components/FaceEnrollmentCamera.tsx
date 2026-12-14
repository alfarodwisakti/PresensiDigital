import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  X
} from 'lucide-react';
import type { FaceLandmarker } from '@mediapipe/tasks-vision';
import {
  appendConsistentFace3dSample,
  averageFace3dBiometricSamples,
  extractAlignedFace3dSampleOptimized,
  faceDescriptorDistance,
  loadFaceRecognitionModel,
  synthesizeMultiPoseFaceProfile,
  type Face3dBiometricSample
} from '../services/faceRecognition';
import {
  detectFacesWithFallback,
  detectFacesInImage,
  evaluateFaceFrame,
  extractFaceSampleFromImage,
  releaseFaceDetectionBuffers,
  selectPrimaryFace,
} from '../services/faceDetection';
import {
  clearFaceMesh3dOverlay,
  loadFaceMesh3dLandmarker,
  renderFaceMesh3dOverlay,
  type FaceMesh3dAnalysis
} from '../services/faceMesh3d';
import {
  logFaceWebMlPerfSummary,
  startAdaptiveCameraLoop,
  type AdaptiveCameraLoopHandle,
  type CameraActivityHint
} from '../services/faceWebMlRuntime';

const CENTER_REQUIRED_SAMPLES = 3;
const CENTER_MAX_SAMPLE_DISTANCE = 0.30;
const CENTER_MAX_MESH3D_DISTANCE = 0.42;
const ORBIT_MAX_DISTANCE_TO_FRONTAL = 0.54;
const ORBIT_MIN_YAW_SPAN_DEG = 19;
const ORBIT_MIN_PITCH_SPAN_DEG = 14.5;
const RING_TICK_COUNT = 64;

type OrbitZone = 'left' | 'up' | 'right' | 'down';

const ORBIT_ZONES: ReadonlyArray<{
  key: OrbitZone;
  label: string;
  instruction: string;
  startTick: number;
  endTick: number;
}> = [
  {
    key: 'left',
    label: 'Kiri',
    instruction: 'Tolehkan wajah perlahan ke arah KIRI layar.',
    startTick: 24,
    endTick: 40
  },
  {
    key: 'up',
    label: 'Atas',
    instruction: 'Angkat dagu sedikit ke arah ATAS.',
    startTick: 40,
    endTick: 56
  },
  {
    key: 'right',
    label: 'Kanan',
    instruction: 'Tolehkan wajah perlahan ke arah KANAN layar.',
    startTick: 56,
    endTick: 8 // melintasi 0 (56..63 dan 0..7)
  },
  {
    key: 'down',
    label: 'Bawah',
    instruction: 'Tundukkan dagu sedikit ke arah BAWAH.',
    startTick: 8,
    endTick: 24
  }
];

function isTickInZone(tickIdx: number, zone: OrbitZone): boolean {
  if (zone === 'right') {
    return tickIdx >= 56 || tickIdx < 8;
  }
  if (zone === 'down') {
    return tickIdx >= 8 && tickIdx < 24;
  }
  if (zone === 'left') {
    return tickIdx >= 24 && tickIdx < 40;
  }
  return tickIdx >= 40 && tickIdx < 56;
}

function classifyOrbitPoseZone(yawDeg: number, pitchDeg: number): OrbitZone | null {
  // Pada tampilan selfie bercermin:
  // yawDeg < 0 = wajah menoleh ke KIRI layar; yawDeg > 0 = menoleh ke KANAN layar
  // pitchDeg < 0 = dagu terangkat ke ATAS; pitchDeg > 0 = menunduk ke BAWAH
  const absYaw = Math.abs(yawDeg);
  const absPitch = Math.abs(pitchDeg);

  // Prioritaskan sumbu dominan dengan ambang ergonomis di laptop maupun smartphone
  if (yawDeg <= -9.5 && absYaw >= absPitch * 0.85 && absYaw <= 32 && absPitch <= 22) {
    return 'left';
  }
  if (yawDeg >= 9.5 && absYaw >= absPitch * 0.85 && absYaw <= 32 && absPitch <= 22) {
    return 'right';
  }
  if (pitchDeg <= -7.2 && absPitch <= 26 && absYaw <= 22) {
    return 'up';
  }
  if (pitchDeg >= 7.2 && absPitch <= 26 && absYaw <= 22) {
    return 'down';
  }
  return null;
}

interface FaceEnrollmentCameraProps {
  onCapture: (descriptor: number[], faceMesh3d?: number[], poseGallery?: number[][]) => void;
  onClose: () => void;
}

export const FaceEnrollmentCamera: React.FC<FaceEnrollmentCameraProps> = ({
  onCapture,
  onClose
}) => {
  const modalRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const loopHandleRef = useRef<AdaptiveCameraLoopHandle | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mountedRef = useRef(false);
  const scanningRef = useRef(false);

  // Penyimpanan sampel liveness 3D multi-sudut
  const phaseRef = useRef<'center' | 'orbit' | 'done'>('center');
  const centerSamplesRef = useRef<Face3dBiometricSample[]>([]);
  const frontalAnchorDescriptorRef = useRef<number[] | null>(null);
  const orbitSamplesRef = useRef<Record<OrbitZone, Face3dBiometricSample[]>>({
    left: [],
    up: [],
    right: [],
    down: []
  });
  const scannedTicksRef = useRef<Set<number>>(new Set());
  const poseRangeRef = useRef({
    minYaw: 0,
    maxYaw: 0,
    minPitch: 0,
    maxPitch: 0
  });

  const [phase, setPhase] = useState<'center' | 'orbit' | 'done'>('center');
  const [status, setStatus] = useState('Meminta akses kamera...');
  const [error, setError] = useState('');
  const [loadingModels, setLoadingModels] = useState(true);
  const [frameFits, setFrameFits] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [centerProgress, setCenterProgress] = useState(0);
  const [completedZones, setCompletedZones] = useState<Record<OrbitZone, boolean>>({
    left: false,
    up: false,
    right: false,
    down: false
  });
  const [litTicks, setLitTicks] = useState<number[]>([]);
  const [activePointerTick, setActivePointerTick] = useState<number | null>(null);
  const [meshTelemetry, setMeshTelemetry] = useState<FaceMesh3dAnalysis | null>(null);
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [processingImage, setProcessingImage] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState('');
  const uploadedPreviewRef = useRef('');

  const playLivenessTone = useCallback((kind: 'step' | 'complete') => {
    try {
      const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtor();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (kind === 'complete') {
        osc.frequency.setValueAtTime(740, now);
        osc.frequency.exponentialRampToValueAtTime(1175, now + 0.19);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.start(now);
        osc.stop(now + 0.21);
      } else {
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.09);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch {
      // Abaikan bila audio dibatasi browser
    }
  }, []);

  const resetEnrollmentScan = useCallback(() => {
    phaseRef.current = 'center';
    centerSamplesRef.current = [];
    frontalAnchorDescriptorRef.current = null;
    orbitSamplesRef.current = { left: [], up: [], right: [], down: [] };
    scannedTicksRef.current = new Set();
    poseRangeRef.current = { minYaw: 0, maxYaw: 0, minPitch: 0, maxPitch: 0 };

    setPhase('center');
    setCenterProgress(0);
    setCompletedZones({ left: false, up: false, right: false, down: false });
    setLitTicks([]);
    setActivePointerTick(null);
    setError('');
    setStatus('Tahap 1: Hadapkan wajah lurus ke tengah lingkaran untuk mengunci 3D Mesh.');
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const active = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (!active) setIsFullscreen(false);
      else if (active === modalRef.current) setIsFullscreen(true);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // R-32 Modal Escape & Focus Trap
  useEffect(() => {
    const dialog = modalRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable?.[0];
    const last = focusable?.[focusable.length - 1];
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => undefined);
          }
        } else {
          onClose();
        }
        return;
      }
      if (e.key === 'Tab' && first && last) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, onClose]);

  const toggleFullscreen = async () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch {
        // Abaikan
      }
    } else {
      setIsFullscreen(true);
      const el = modalRef.current as any;
      try {
        if (el?.requestFullscreen) await el.requestFullscreen();
        else if (el?.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      } catch {
        // Fallback CSS 100dvh aktif untuk iOS Safari
      }
    }
  };

  useEffect(() => {
    let effectActive = true;
    mountedRef.current = true;
    const stopCamera = () => {
      scanningRef.current = false;
      if (loopHandleRef.current) {
        loopHandleRef.current.stop();
        loopHandleRef.current = null;
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      clearFaceMesh3dOverlay(meshCanvasRef.current);
      releaseFaceDetectionBuffers();
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };

    const getNextOrbitPrompt = (
      zones: Record<OrbitZone, Face3dBiometricSample[]>,
      yawSpan: number,
      pitchSpan: number
    ): string => {
      for (const z of ORBIT_ZONES) {
        if (zones[z.key].length === 0) {
          return `Putar wajah melingkar: ${z.instruction}`;
        }
      }
      if (yawSpan < ORBIT_MIN_YAW_SPAN_DEG) {
        return 'Tolehkan kepala sedikit lebih lebar ke kiri dan kanan untuk verifikasi 3D.';
      }
      if (pitchSpan < ORBIT_MIN_PITCH_SPAN_DEG) {
        return 'Gerakkan dagu sedikit lebih jelas ke atas dan bawah untuk verifikasi 3D.';
      }
      return 'Memverifikasi konsistensi keaktifan 3D wajah...';
    };

    const scanFrame = async (): Promise<CameraActivityHint> => {
      if (!effectActive || !scanningRef.current || phaseRef.current === 'done') {
        return 'idle';
      }
      const video = videoRef.current;
      if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        return 'tracking';
      }

      let stage = 'mendeteksi jaring 3D wajah';
      try {
        const landmarker = landmarkerRef.current;
        if (!landmarker) throw new Error('Model 3D Face Mesh belum siap.');
        const faces = await detectFacesWithFallback(video, landmarker);
        const faceBox = selectPrimaryFace(faces);
        logFaceWebMlPerfSummary('PerekamanFaceID3D');

        if (!effectActive || !scanningRef.current) return 'idle';

        if (!faceBox) {
          if (phaseRef.current === 'center') {
            centerSamplesRef.current = [];
            setCenterProgress(0);
          }
          setFrameFits(false);
          setActivePointerTick(null);
          setMeshTelemetry(null);
          clearFaceMesh3dOverlay(meshCanvasRef.current);
          setStatus(
            faces.length > 1
              ? 'Terdeteksi lebih dari satu wajah. Pastikan hanya satu siswa di depan kamera.'
              : 'Posisikan wajah di dalam lingkaran pemindai 3D.'
          );
          return faces.length > 1 ? 'tracking' : 'idle';
        }

        const isOrbitPhase = phaseRef.current === 'orbit';
        const frame = evaluateFaceFrame(video, faceBox, {
          maxYawDeg: isOrbitPhase ? 34 : 10.5,
          maxPitchDeg: isOrbitPhase ? 27 : 11.5,
          maxRollDeg: isOrbitPhase ? 26 : 18
        });

        setMeshTelemetry(faceBox.mesh3d ?? null);
        renderFaceMesh3dOverlay(meshCanvasRef.current, video, faceBox.normalizedLandmarks, {
          mirrored: true,
          aligned: frame.fits,
          analysis: faceBox.mesh3d,
          fallbackBox: faceBox
        });

        if (!faceBox.normalizedLandmarks || faceBox.normalizedLandmarks.length < 468 || !faceBox.mesh3d) {
          setFrameFits(false);
          setStatus('Menunggu pembentukan 478 titik 3D Face Mesh yang utuh...');
          return 'tracking';
        }

        const { yawDeg, pitchDeg } = faceBox.mesh3d.pose;
        const radialTilt = Math.hypot(yawDeg, pitchDeg * 1.25);
        if (radialTilt >= 5.5) {
          const angleRad = Math.atan2(pitchDeg, yawDeg);
          const normalizedAngle = angleRad < 0 ? angleRad + Math.PI * 2 : angleRad;
          const pointerTick = Math.floor((normalizedAngle / (Math.PI * 2)) * RING_TICK_COUNT) % RING_TICK_COUNT;
          setActivePointerTick(pointerTick);
        } else {
          setActivePointerTick(null);
        }

        if (!frame.fits) {
          if (!isOrbitPhase) {
            centerSamplesRef.current = [];
            setCenterProgress(0);
          }
          setFrameFits(false);
          setStatus(frame.status);
          return 'tracking';
        }

        // === TAHAP 1: KUNCI WAJAH TENGAH (FRONTAL ANCHOR) ===
        if (!isOrbitPhase) {
          stage = 'mengunci jangkar wajah tengah';
          const extracted = await extractAlignedFace3dSampleOptimized(video, faceBox);
          if (!effectActive || !scanningRef.current) return 'idle';

          if (!extracted.ok || !extracted.sample) {
            setFrameFits(false);
            setStatus(extracted.status);
            return 'tracking';
          }

          setFrameFits(true);
          const updated = appendConsistentFace3dSample(
            centerSamplesRef.current,
            extracted.sample,
            CENTER_MAX_SAMPLE_DISTANCE,
            CENTER_MAX_MESH3D_DISTANCE
          );
          centerSamplesRef.current = updated.samples;
          setCenterProgress(centerSamplesRef.current.length);

          poseRangeRef.current.minYaw = Math.min(poseRangeRef.current.minYaw, yawDeg);
          poseRangeRef.current.maxYaw = Math.max(poseRangeRef.current.maxYaw, yawDeg);
          poseRangeRef.current.minPitch = Math.min(poseRangeRef.current.minPitch, pitchDeg);
          poseRangeRef.current.maxPitch = Math.max(poseRangeRef.current.maxPitch, pitchDeg);

          if (centerSamplesRef.current.length >= CENTER_REQUIRED_SAMPLES) {
            const frontalAvg = averageFace3dBiometricSamples(centerSamplesRef.current);
            frontalAnchorDescriptorRef.current = frontalAvg.descriptor;
            phaseRef.current = 'orbit';
            setPhase('orbit');
            playLivenessTone('step');
            setStatus(
              'Wajah tengah terkunci! Sekarang putar kepala perlahan melingkar (Kiri, Atas, Kanan, Bawah) seperti Face ID.'
            );
            return 'locked';
          }

          setStatus(
            `Tahap 1: Tahan tatapan lurus ke tengah (${centerSamplesRef.current.length}/${CENTER_REQUIRED_SAMPLES})...`
          );
          return 'locked';
        }

        // === TAHAP 2: LIVENESS PUTAR WAJAH MELINGKAR 3D (GAYA FACE ID / SAMSUNG) ===
        setFrameFits(true);
        poseRangeRef.current.minYaw = Math.min(poseRangeRef.current.minYaw, yawDeg);
        poseRangeRef.current.maxYaw = Math.max(poseRangeRef.current.maxYaw, yawDeg);
        poseRangeRef.current.minPitch = Math.min(poseRangeRef.current.minPitch, pitchDeg);
        poseRangeRef.current.maxPitch = Math.max(poseRangeRef.current.maxPitch, pitchDeg);

        // Nyalakan segmen cincin radial secara halus mengikuti arah putaran hidung 3D
        if (radialTilt >= 7.2 && faceBox.mesh3d.is3dSurfaceValid) {
          const angleRad = Math.atan2(pitchDeg, yawDeg);
          const normalizedAngle = angleRad < 0 ? angleRad + Math.PI * 2 : angleRad;
          const centerTick =
            Math.floor((normalizedAngle / (Math.PI * 2)) * RING_TICK_COUNT) % RING_TICK_COUNT;
          let addedTick = false;
          for (let offset = -2; offset <= 2; offset += 1) {
            const t = (centerTick + offset + RING_TICK_COUNT) % RING_TICK_COUNT;
            if (!scannedTicksRef.current.has(t)) {
              scannedTicksRef.current.add(t);
              addedTick = true;
            }
          }
          if (addedTick) {
            setLitTicks(Array.from(scannedTicksRef.current));
          }
        }

        const currentZone = classifyOrbitPoseZone(yawDeg, pitchDeg);
        const yawSpan = poseRangeRef.current.maxYaw - poseRangeRef.current.minYaw;
        const pitchSpan = poseRangeRef.current.maxPitch - poseRangeRef.current.minPitch;

        if (!currentZone) {
          setStatus(getNextOrbitPrompt(orbitSamplesRef.current, yawSpan, pitchSpan));
          return 'tracking';
        }

        // Jika kuadran arah ini belum terisi penuh (maks 2 sampel tajam per arah), rekam sampel biometrik sudut ini
        const existingBucket = orbitSamplesRef.current[currentZone];
        if (existingBucket.length < 2) {
          stage = `memetakan sudut 3D (${currentZone})`;
          const extracted = await extractAlignedFace3dSampleOptimized(video, faceBox);
          if (!effectActive || !scanningRef.current) return 'idle';

          if (!extracted.ok || !extracted.sample) {
            setStatus(extracted.status);
            return 'tracking';
          }

          const frontalAnchor = frontalAnchorDescriptorRef.current;
          if (frontalAnchor) {
            const distToFrontal = faceDescriptorDistance(frontalAnchor, extracted.sample.descriptor);
            if (!Number.isFinite(distToFrontal) || distToFrontal > ORBIT_MAX_DISTANCE_TO_FRONTAL) {
              setStatus(
                'Pastikan wajah siswa yang sama tetap berada di tengah kamera selama memutar kepala.'
              );
              return 'tracking';
            }
          }

          const wasEmpty = existingBucket.length === 0;
          orbitSamplesRef.current = {
            ...orbitSamplesRef.current,
            [currentZone]: [...existingBucket, extracted.sample]
          };

          if (wasEmpty) {
            // Penuhi seluruh 16 tick pada kuadran tersebut
            for (let t = 0; t < RING_TICK_COUNT; t += 1) {
              if (isTickInZone(t, currentZone)) {
                scannedTicksRef.current.add(t);
              }
            }
            setLitTicks(Array.from(scannedTicksRef.current));
            setCompletedZones((prev) => ({ ...prev, [currentZone]: true }));
            playLivenessTone('step');
          }
        }

        const buckets = orbitSamplesRef.current;
        const allZonesCaptured =
          buckets.left.length > 0 &&
          buckets.right.length > 0 &&
          buckets.up.length > 0 &&
          buckets.down.length > 0;

        const updatedYawSpan = poseRangeRef.current.maxYaw - poseRangeRef.current.minYaw;
        const updatedPitchSpan = poseRangeRef.current.maxPitch - poseRangeRef.current.minPitch;

        if (
          allZonesCaptured &&
          updatedYawSpan >= ORBIT_MIN_YAW_SPAN_DEG &&
          updatedPitchSpan >= ORBIT_MIN_PITCH_SPAN_DEG
        ) {
          stage = 'menyintesis profil biometrik 3D multi-sudut';
          const profile = synthesizeMultiPoseFaceProfile({
            center: centerSamplesRef.current,
            left: buckets.left,
            right: buckets.right,
            up: buckets.up,
            down: buckets.down
          });

          phaseRef.current = 'done';
          setPhase('done');
          playLivenessTone('complete');
          logFaceWebMlPerfSummary('PerekamanFaceID3D·Selesai', true);
          setStatus('Verifikasi keaktifan 3D berhasil! Menyimpan profil wajah...');
          stopCamera();
          onCapture(profile.descriptor, profile.mesh3d, profile.poseGallery);
          return 'idle';
        }

        setStatus(getNextOrbitPrompt(buckets, updatedYawSpan, updatedPitchSpan));
        return 'locked';
      } catch (scanError) {
        stopCamera();
        const detail = scanError instanceof Error ? scanError.message : String(scanError);
        console.error(`Perekaman liveness 3D gagal saat ${stage}:`, scanError);
        setError(`Gagal ${stage}: ${detail}`);
        return 'idle';
      }
    };

    const startCamera = async () => {
      try {
        setLoadingModels(true);
        setError('');
        setStatus('Memuat model pengenalan wajah...');
        if (mode === 'upload') {
          const [landmarker] = await Promise.all([
            loadFaceMesh3dLandmarker(),
            loadFaceRecognitionModel()
          ]);
          if (!effectActive) return;
          landmarkerRef.current = landmarker;
          setLoadingModels(false);
          setStatus('Pilih foto berisi satu wajah yang jelas untuk mengambil data wajah.');
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Browser ini tidak mendukung akses kamera.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        if (!effectActive) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) throw new Error('Tampilan kamera tidak tersedia.');
        video.srcObject = stream;
        await video.play();
        setStatus('Memuat model 3D Face Mesh (478 titik) & verifikasi liveness...');
        const [landmarker] = await Promise.all([
          loadFaceMesh3dLandmarker(),
          loadFaceRecognitionModel()
        ]);
        landmarkerRef.current = landmarker;
        if (!effectActive) return;
        scanningRef.current = true;
        setLoadingModels(false);
        setStatus('Tahap 1: Hadapkan wajah lurus ke tengah lingkaran pemindai.');
        loopHandleRef.current?.stop();
        loopHandleRef.current = startAdaptiveCameraLoop({
          video,
          lockedIntervalMs: 70,
          trackingIntervalMs: 85,
          idleIntervalMs: 150,
          onFrame: scanFrame
        });
      } catch (cameraError) {
        if (!effectActive) return;
        const detail = cameraError instanceof Error ? cameraError.message : String(cameraError);
        console.error('Gagal menyiapkan kamera atau model 3D Face Mesh:', cameraError);
        setLoadingModels(false);
        setError(`Gagal menyiapkan kamera/model 3D Face Mesh: ${detail}`);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };

    void startCamera();
    return () => {
      mountedRef.current = false;
      effectActive = false;
      scanningRef.current = false;
      if (loopHandleRef.current) {
        loopHandleRef.current.stop();
        loopHandleRef.current = null;
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      clearFaceMesh3dOverlay(meshCanvasRef.current);
      releaseFaceDetectionBuffers();
      if (audioContextRef.current) {
        void audioContextRef.current.close().catch(() => undefined);
        audioContextRef.current = null;
      }
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [mode, onCapture, playLivenessTone]);

  useEffect(() => () => {
    if (uploadedPreviewRef.current) URL.revokeObjectURL(uploadedPreviewRef.current);
  }, []);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 10 MB.');
      return;
    }
    if (!landmarkerRef.current) {
      setError('Model pengenalan wajah belum siap. Tunggu sebentar lalu coba lagi.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    if (uploadedPreviewRef.current) URL.revokeObjectURL(uploadedPreviewRef.current);
    uploadedPreviewRef.current = previewUrl;
    setUploadedPreview(previewUrl);
    setError('');
    setProcessingImage(true);
    setStatus('Memeriksa foto dan mengambil data wajah secara lokal...');

    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Gambar tidak dapat dibuka.'));
        image.src = previewUrl;
      });
      if (
        image.naturalWidth > 8192 ||
        image.naturalHeight > 8192 ||
        image.naturalWidth * image.naturalHeight > 40000000
      ) {
        throw new Error('Resolusi gambar terlalu besar. Gunakan foto maksimal 40 megapiksel.');
      }
      const faces = detectFacesInImage(image, landmarkerRef.current);
      if (faces.length !== 1) {
        throw new Error(
          faces.length > 1
            ? 'Foto harus berisi tepat satu wajah.'
            : 'Wajah tidak terdeteksi. Gunakan foto wajah yang jelas dan menghadap ke depan.'
        );
      }

      const extracted = await extractFaceSampleFromImage(image, faces[0]);
      if (!extracted.ok || !extracted.sample) {
        throw new Error(extracted.status || 'Data wajah tidak berhasil diambil dari foto.');
      }
      if (!mountedRef.current || mode !== 'upload') return;
      onCapture(extracted.sample.descriptor, extracted.sample.mesh3d, [extracted.sample.descriptor]);
    } catch (imageError) {
      const detail = imageError instanceof Error ? imageError.message : String(imageError);
      setError(detail);
      setStatus('Periksa foto, lalu pilih gambar lain atau gunakan kamera.');
    } finally {
      setProcessingImage(false);
    }
  };

  const litTickSet = useMemo(() => new Set(litTicks), [litTicks]);
  const completedOrbitCount =
    Number(completedZones.left) +
    Number(completedZones.up) +
    Number(completedZones.right) +
    Number(completedZones.down);

  const overallPercent = useMemo(() => {
    if (phase === 'done') return 100;
    if (phase === 'center') {
      return Math.round((centerProgress / CENTER_REQUIRED_SAMPLES) * 24);
    }
    const tickRatio = Math.min(1, litTicks.length / RING_TICK_COUNT);
    const zoneRatio = completedOrbitCount / 4;
    return Math.min(99, 24 + Math.round((0.65 * zoneRatio + 0.35 * tickRatio) * 76));
  }, [centerProgress, completedOrbitCount, litTicks.length, phase]);

  // Zona berikutnya yang belum selesai untuk memberi highlight busur panduan
  const suggestedZoneKey: OrbitZone | null = useMemo(() => {
    if (phase !== 'orbit') return null;
    for (const z of ORBIT_ZONES) {
      if (!completedZones[z.key]) return z.key;
    }
    return null;
  }, [completedZones, phase]);

  const radialTicks = useMemo(() => {
    const cx = 160;
    const cy = 160;
    const innerR = 136;
    const outerR = 148;
    const activeOuterR = 152;
    return Array.from({ length: RING_TICK_COUNT }, (_, idx) => {
      const angle = (idx / RING_TICK_COUNT) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        idx,
        x1: cx + innerR * cos,
        y1: cy + innerR * sin,
        x2: cx + outerR * cos,
        y2: cy + outerR * sin,
        ax2: cx + activeOuterR * cos,
        ay2: cy + activeOuterR * sin
      };
    });
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-4">
      <section
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="face-enrollment-title"
        className={
          isFullscreen
            ? 'safe-top safe-bottom safe-x fixed inset-0 z-[999] flex h-[100dvh] w-[100dvw] flex-col justify-between overflow-y-auto bg-slate-950 p-4 text-white sm:p-6'
            : 'surface-card max-h-[94dvh] w-full max-w-lg space-y-3.5 overflow-y-auto p-5 text-slate-900 shadow-xl sm:p-6'
        }
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="face-enrollment-title"
              className={`flex items-center gap-2 text-lg font-extrabold ${
                isFullscreen ? 'text-white' : 'text-slate-900'
              }`}
            >
              <ShieldCheck
                aria-hidden="true"
                className={`h-5 w-5 ${isFullscreen ? 'text-emerald-400' : 'text-sky-700'}`}
              />
              Rekam Data Wajah
            </h2>
            <p
              className={`mt-0.5 text-xs ${
                isFullscreen ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {mode === 'camera'
                ? 'Kamera dengan verifikasi liveness 3D'
                : 'Unggah foto untuk mengambil data wajah'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                isFullscreen
                  ? 'border border-white/25 bg-slate-800 text-white hover:bg-slate-700'
                  : 'border border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
              }`}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Kecilkan</span>
                </>
              ) : (
                <>
                  <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Layar Penuh</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup kamera"
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition ${
                isFullscreen
                  ? 'border border-white/20 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('camera')}
            disabled={processingImage}
            aria-pressed={mode === 'camera'}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
              mode === 'camera'
                ? 'border-sky-600 bg-sky-50 text-sky-900'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            <Camera aria-hidden="true" className="h-4 w-4" />
            Kamera + Liveness
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            disabled={processingImage}
            aria-pressed={mode === 'upload'}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
              mode === 'upload'
                ? 'border-sky-600 bg-sky-50 text-sky-900'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            <ImagePlus aria-hidden="true" className="h-4 w-4" />
            Unggah Foto
          </button>
        </div>

        {mode === 'camera' ? (
          <>
        {/* Face ID 64-Tick Orbital Scanner Viewport */}
        <div
          className={`relative mx-auto flex items-center justify-center ${
            isFullscreen ? 'my-2 h-[min(84vw,380px)] w-[min(84vw,380px)]' : 'h-72 w-72 sm:h-80 sm:w-80'
          }`}
        >
          {/* SVG 64-Segment Radial Face ID Ring */}
          <svg
            viewBox="0 0 320 320"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {radialTicks.map((tick) => {
              const isCompletedTick =
                phase === 'done' ||
                (phase === 'orbit' &&
                  (litTickSet.has(tick.idx) ||
                    (completedZones.left && isTickInZone(tick.idx, 'left')) ||
                    (completedZones.up && isTickInZone(tick.idx, 'up')) ||
                    (completedZones.right && isTickInZone(tick.idx, 'right')) ||
                    (completedZones.down && isTickInZone(tick.idx, 'down'))));

              const isPointerNear =
                activePointerTick !== null &&
                (Math.abs(activePointerTick - tick.idx) <= 2 ||
                  Math.abs(activePointerTick - tick.idx) >= RING_TICK_COUNT - 2);

              const isSuggestedArc =
                phase === 'orbit' &&
                !isCompletedTick &&
                suggestedZoneKey !== null &&
                isTickInZone(tick.idx, suggestedZoneKey);

              const isCenterLocking =
                phase === 'center' &&
                tick.idx < Math.round((centerProgress / CENTER_REQUIRED_SAMPLES) * RING_TICK_COUNT);

              let stroke = isFullscreen ? 'rgba(148, 163, 184, 0.25)' : 'rgba(148, 163, 184, 0.38)';
              let strokeWidth = 3.1;
              let useExtended = false;

              if (isCompletedTick) {
                stroke = '#10b981'; // Emerald 500
                strokeWidth = 4.0;
                useExtended = true;
              } else if (isPointerNear) {
                stroke = '#38bdf8'; // Sky 400
                strokeWidth = 4.2;
                useExtended = true;
              } else if (isCenterLocking) {
                stroke = '#0284c7'; // Sky 600
                strokeWidth = 3.6;
              } else if (isSuggestedArc) {
                stroke = isFullscreen ? 'rgba(56, 189, 248, 0.65)' : 'rgba(2, 132, 199, 0.58)';
                strokeWidth = 3.4;
              }

              return (
                <line
                  key={tick.idx}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={useExtended ? tick.ax2 : tick.x2}
                  y2={useExtended ? tick.ay2 : tick.y2}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Circular Camera Feed */}
          <div
            className={`relative aspect-square w-[80%] overflow-hidden rounded-full bg-slate-950 ring-2 transition-colors ${
              phase === 'done' || (phase === 'orbit' && completedOrbitCount === 4)
                ? 'ring-emerald-500'
                : frameFits
                  ? 'ring-sky-500'
                  : isFullscreen
                    ? 'ring-white/25'
                    : 'ring-slate-300'
            }`}
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              width={1280}
              height={720}
              className="h-full w-full rounded-full object-cover [transform:scaleX(-1)]"
            />
            <canvas
              ref={meshCanvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full rounded-full"
            />
          </div>

          {/* Persentase Liveness Pill */}
          {!loadingModels && !error && (
            <div
              className={`absolute -bottom-1 rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-tight shadow-xs ${
                isFullscreen
                  ? 'border-white/20 bg-slate-900 text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-900'
              }`}
            >
              {phase === 'center' ? 'Mengunci Tengah' : 'Putar Wajah 3D'} · {overallPercent}%
            </div>
          )}
        </div>

        {/* Checklist 5 Arah Putaran Liveness 3D */}
        <div className="space-y-3 pt-1">
          <div
            aria-label="Status kelengkapan sudut putaran wajah 3D"
            className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-bold"
          >
            {[
              { key: 'center', label: 'Tengah', done: phase !== 'center' },
              { key: 'left', label: 'Kiri', done: completedZones.left },
              { key: 'up', label: 'Atas', done: completedZones.up },
              { key: 'right', label: 'Kanan', done: completedZones.right },
              { key: 'down', label: 'Bawah', done: completedZones.down }
            ].map((step) => {
              const isSuggested =
                (phase === 'center' && step.key === 'center') ||
                (phase === 'orbit' && suggestedZoneKey === step.key);
              return (
                <div
                  key={step.key}
                  className={`flex min-h-9 items-center justify-center gap-1 rounded-xl border px-1.5 py-1.5 transition ${
                    step.done
                      ? isFullscreen
                        ? 'border-emerald-400/40 bg-emerald-950/75 text-emerald-200'
                        : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : isSuggested
                        ? isFullscreen
                          ? 'border-sky-400/60 bg-sky-950/70 text-sky-200'
                          : 'border-sky-400 bg-sky-50 text-sky-900'
                        : isFullscreen
                          ? 'border-white/15 bg-slate-900 text-slate-400'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {step.done && (
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  )}
                  <span>{step.label}</span>
                </div>
              );
            })}
          </div>

          {/* Telemetri 3D */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold">
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 ${
                isFullscreen
                  ? 'border-sky-400/30 bg-sky-950/60 text-sky-200'
                  : 'border-sky-200 bg-sky-50 text-sky-800'
              }`}
            >
              <Box aria-hidden="true" className="h-3.5 w-3.5" />
              Liveness 3D · 478 Titik
            </span>
            {meshTelemetry && (
              <>
                <span
                  className={`rounded-lg border px-2.5 py-1 font-mono ${
                    isFullscreen
                      ? 'border-white/15 bg-slate-900 text-slate-200'
                      : 'border-slate-200 bg-slate-100 text-slate-800'
                  }`}
                >
                  Yaw {meshTelemetry.pose.yawDeg}° · Pitch {meshTelemetry.pose.pitchDeg}°
                </span>
                <span
                  className={`rounded-lg border px-2.5 py-1 ${
                    meshTelemetry.is3dSurfaceValid
                      ? isFullscreen
                        ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : isFullscreen
                        ? 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {meshTelemetry.is3dSurfaceValid
                    ? `Relief 3D Valid (${meshTelemetry.depthRelief})`
                    : 'Cek Kedalaman 3D'}
                </span>
              </>
            )}
          </div>

          {/* Panduan Interaktif Real-time */}
          <p
            role={error ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-bold sm:text-sm ${
              error
                ? isFullscreen
                  ? 'border-rose-400/35 bg-rose-950 text-rose-100'
                  : 'border-rose-300 bg-rose-50 text-rose-900'
                : frameFits
                  ? isFullscreen
                    ? 'border-emerald-400/35 bg-emerald-950 text-emerald-100'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : loadingModels
                    ? isFullscreen
                      ? 'border-sky-400/30 bg-slate-900 text-sky-100'
                      : 'border-sky-200 bg-sky-50 text-sky-900'
                    : isFullscreen
                      ? 'border-amber-400/30 bg-amber-950 text-amber-100'
                      : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {loadingModels && !error && (
              <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
            )}
            {!loadingModels && !error && (
              <ScanFace aria-hidden="true" className="h-4 w-4 shrink-0" />
            )}
            <span>{error || status}</span>
          </p>

          {/* Footer Tombol Ulangi & Tutup */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p
              className={`text-[11px] leading-relaxed ${
                isFullscreen ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Diproses 100% lokal di perangkat; foto tidak pernah disimpan.
            </p>
            <div className="flex items-center gap-2">
              {!loadingModels && phase !== 'done' && (
                <button
                  type="button"
                  onClick={resetEnrollmentScan}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isFullscreen
                      ? 'border border-white/20 bg-slate-800 text-slate-200 hover:bg-slate-700'
                      : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Ulangi</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  isFullscreen
                    ? 'border border-white/20 bg-slate-800 text-slate-100 hover:bg-slate-700'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Camera aria-hidden="true" className="h-3.5 w-3.5 opacity-70" />
                <span>Tutup</span>
              </button>
            </div>
          </div>
        </div>
          </>
        ) : (
          <div className="space-y-3">
            <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold leading-relaxed text-amber-900">
              Foto diproses hanya di perangkat ini dan tidak disimpan. Unggah hanya foto siswa yang
              berizin. Metode foto tidak melakukan verifikasi liveness.
            </p>
            <label className="block text-sm font-bold text-slate-800" htmlFor="face-enrollment-image">
              Pilih foto wajah (JPG, PNG, atau WebP; maksimal 10 MB)
            </label>
            <input
              id="face-enrollment-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={loadingModels || processingImage}
              onChange={(event) => void handleImageUpload(event)}
              className="block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-sky-50 file:px-3 file:py-1.5 file:font-bold file:text-sky-800 disabled:opacity-60"
            />
            {uploadedPreview && (
              <img
                src={uploadedPreview}
                alt="Pratinjau foto yang dipilih"
                className="mx-auto max-h-56 max-w-full rounded-xl border border-slate-200 object-contain"
              />
            )}
            <p
              role={error ? 'alert' : 'status'}
              aria-live="polite"
              className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${
                error
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-sky-200 bg-sky-50 text-sky-900'
              }`}
            >
              {processingImage || loadingModels ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <ScanFace aria-hidden="true" className="h-4 w-4 shrink-0" />
              )}
              <span>{error || status}</span>
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <X aria-hidden="true" className="h-4 w-4" />
                Tutup
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
