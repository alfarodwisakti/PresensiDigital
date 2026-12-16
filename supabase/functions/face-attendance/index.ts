import { sendFonnteWhatsApp } from '../_shared/fonnte.ts';

interface StudentFaceRow {
  nomor_qr: string;
  nama: string;
  kelas: string;
  no_ortu: string | null;
  face_descriptor: number[];
  face_mesh3d: number[] | null;
  face_pose_gallery: number[][] | null;
}

interface OnlineSessionRow {
  token_hash: string;
  kelas: string;
  mapel: string | null;
  guru: string | null;
  teacher_user_id: string | null;
  attendance_mode: 'harian' | 'perMapel';
  created_by: string;
  starts_at: string;
  expires_at: string;
}

interface MatchResult {
  student: StudentFaceRow | null;
  reason: 'matched' | 'empty' | 'none' | 'ambiguous';
}

const runtime = (globalThis as typeof globalThis & {
  Deno: { env: { get(name: string): string | undefined }; serve(handler: (request: Request) => Response | Promise<Response>): void };
}).Deno;
const supabaseUrl = runtime.env.get('SUPABASE_URL')?.replace(/\/+$/, '') || '';
const anonKey = runtime.env.get('SUPABASE_ANON_KEY') || '';
const serviceKey = runtime.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const matchThreshold = 0.53;
const minMatchMargin = 0.025;
const maxMatchRatio = 0.94;
const maxHybridAppearance = 0.55;
const maxMeshDistance = 1.1;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json'
};

function respond(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function validNumberArray(value: unknown, length: number): value is number[] {
  return Array.isArray(value) &&
    value.length === length &&
    value.every((item) => typeof item === 'number' && Number.isFinite(item));
}

function descriptorDistance(left: number[], right: number[]): number {
  if (!validNumberArray(left, 128) || !validNumberArray(right, 128)) return Infinity;
  let sumSquares = 0;
  let dot = 0;
  let leftNormSq = 0;
  let rightNormSq = 0;
  for (let index = 0; index < 128; index += 1) {
    const lv = left[index];
    const rv = right[index];
    const difference = lv - rv;
    sumSquares += difference * difference;
    dot += lv * rv;
    leftNormSq += lv * lv;
    rightNormSq += rv * rv;
  }

  const leftNorm = Math.sqrt(leftNormSq);
  const rightNorm = Math.sqrt(rightNormSq);
  if (leftNorm < 1e-6 || rightNorm < 1e-6) return Infinity;
  const leftUnit = Math.abs(leftNorm - 1) <= 0.03;
  const rightUnit = Math.abs(rightNorm - 1) <= 0.03;
  let euclidean = Math.sqrt(sumSquares);
  if (leftUnit || rightUnit) {
    const targetNorm = !leftUnit ? leftNorm : !rightUnit ? rightNorm : 1.36;
    const leftScale = targetNorm / leftNorm;
    const rightScale = targetNorm / rightNorm;
    let scaledSquares = 0;
    for (let index = 0; index < 128; index += 1) {
      const difference = left[index] * leftScale - right[index] * rightScale;
      scaledSquares += difference * difference;
    }
    euclidean = Math.sqrt(scaledSquares);
  }
  const cosine = Math.max(-1, Math.min(1, dot / (leftNorm * rightNorm)));
  const angular = 1.36 * Math.sqrt(Math.max(0, 2 * (1 - cosine)));
  return 0.5 * euclidean + 0.5 * angular;
}

function normalize(vector: number[]): number[] {
  const magnitude = Math.hypot(...vector);
  return magnitude > 1e-6 ? vector.map((value) => value / magnitude) : vector;
}

function meshDistance(left: number[], right: number[]): number {
  if (!validNumberArray(left, 64) || !validNumberArray(right, 64)) return Infinity;
  let sumSquares = 0;
  for (let index = 0; index < 64; index += 1) {
    const difference = left[index] - right[index];
    sumSquares += difference * difference;
  }
  return Math.sqrt(sumSquares);
}

function effectiveAppearance(probe: number[], student: StudentFaceRow): number {
  const master = descriptorDistance(probe, student.face_descriptor);
  if (!Number.isFinite(master)) return Infinity;
  const gallery = Array.isArray(student.face_pose_gallery) ? student.face_pose_gallery : [];
  let bestPose = Infinity;
  for (const pose of gallery) {
    if (validNumberArray(pose, 128)) bestPose = Math.min(bestPose, descriptorDistance(probe, pose));
  }
  return Number.isFinite(bestPose) ? Math.min(master, 0.35 * master + 0.65 * bestPose) : master;
}

function matchFace(
  probe: number[],
  probeMesh: number[] | null,
  students: StudentFaceRow[]
): MatchResult {
  if (!students.length) return { student: null, reason: 'empty' };
  const normalizedProbeMesh = probeMesh ? normalize(probeMesh) : null;
  const ranked = students.map((student) => {
    const appearance = effectiveAppearance(probe, student);
    let distance = appearance;
    if (appearance > maxHybridAppearance) {
      distance = Infinity;
    } else if (normalizedProbeMesh && validNumberArray(student.face_mesh3d, 64)) {
      const structuralDistance = meshDistance(normalizedProbeMesh, normalize(student.face_mesh3d));
      if (structuralDistance > maxMeshDistance) {
        distance = Infinity;
      } else {
        const adjustment = Math.max(-0.02, Math.min(0.025, (structuralDistance - 0.42) * 0.06));
        distance = Math.max(0, appearance + adjustment);
      }
    }
    return { student, distance };
  }).sort((left, right) => left.distance - right.distance);

  const best = ranked[0];
  if (!best || !Number.isFinite(best.distance) || best.distance > matchThreshold) {
    return { student: null, reason: 'none' };
  }
  const second = ranked[1];
  if (second && Number.isFinite(second.distance)) {
    const ratio = second.distance > 0 ? best.distance / second.distance : 0;
    if (
      second.distance - best.distance < minMatchMargin ||
      ratio > maxMatchRatio
    ) {
      return { student: null, reason: 'ambiguous' };
    }
  }
  return { student: best.student, reason: 'matched' };
}

function wibDateTime(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const value = (type: string) => parts.find((part) => part.type === type)?.value || '';
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    time: `${value('hour')}:${value('minute')}:${value('second')}`
  };
}

function serviceHeaders(prefer?: string): HeadersInit {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
    ...(prefer ? { Prefer: prefer } : {})
  };
}

async function databaseRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: { ...serviceHeaders(), ...(init.headers || {}) }
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Supabase database request failed (${response.status}): ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : null) as T;
}

async function authenticateStaff(request: Request): Promise<{ id: string; role: string }> {
  const authorization = request.headers.get('authorization');
  if (!authorization) throw new Error('Sesi petugas Supabase diperlukan.');
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: authorization }
  });
  if (!response.ok) throw new Error('Sesi petugas Supabase tidak valid atau telah berakhir.');
  const user = await response.json() as { id?: string };
  if (!user.id) throw new Error('Supabase tidak mengembalikan identitas petugas.');
  const roles = await databaseRequest<Array<{ role: string }>>(
    `presensi8g_staff_roles?select=role&user_id=eq.${encodeURIComponent(user.id)}`
  );
  const role = roles[0]?.role;
  if (role !== 'admin' && role !== 'teacher') {
    throw new Error('Akun tidak memiliki role Admin atau Guru di Supabase.');
  }
  return { id: user.id, role };
}

async function getOnlineSession(token: unknown): Promise<OnlineSessionRow> {
  if (typeof token !== 'string' || !/^pds_[a-f0-9]{64}$/i.test(token)) {
    throw new Error('Token sesi presensi tidak valid.');
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const tokenHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const sessions = await databaseRequest<OnlineSessionRow[]>(
    `presensi8g_online_sessions?select=token_hash,kelas,mapel,guru,teacher_user_id,attendance_mode,created_by,starts_at,expires_at,closed_at&token_hash=eq.${tokenHash}&closed_at=is.null`
  );
  const session = sessions[0];
  if (!session || Date.parse(session.expires_at) <= Date.now()) {
    throw new Error('Sesi presensi sudah ditutup atau kedaluwarsa.');
  }
  if (Date.parse(session.starts_at) > Date.now()) {
    throw new Error('Sesi presensi belum dimulai.');
  }
  return session;
}

async function getStudentGallery(kelas: string): Promise<StudentFaceRow[]> {
  const rows = await databaseRequest<StudentFaceRow[]>(
    `presensi8g_students?select=nomor_qr,nama,kelas,no_ortu,face_descriptor,face_mesh3d,face_pose_gallery&active=eq.true&kelas=eq.${encodeURIComponent(kelas)}&face_descriptor=not.is.null&order=nama.asc`
  );
  return rows.filter((row) => validNumberArray(row.face_descriptor, 128));
}

function matchError(reason: MatchResult['reason']): string {
  if (reason === 'empty') return 'Belum ada template wajah terdaftar untuk kelas ini.';
  if (reason === 'ambiguous') return 'Wajah terlalu mirip dengan lebih dari satu siswa. Dekatkan kamera dan coba lagi.';
  return 'Wajah tidak cocok dengan siswa terdaftar.';
}

async function resolveStudent(
  kelas: string,
  descriptor: unknown,
  mesh3d: unknown
): Promise<StudentFaceRow> {
  if (!validNumberArray(descriptor, 128)) throw new Error('Descriptor wajah tidak valid.');
  if (mesh3d !== undefined && mesh3d !== null && !validNumberArray(mesh3d, 64)) {
    throw new Error('Descriptor Face Mesh 3D tidak valid.');
  }
  const students = await getStudentGallery(kelas);
  const result = matchFace(
    descriptor,
    validNumberArray(mesh3d, 64) ? mesh3d : null,
    students
  );
  if (!result.student) throw new Error(matchError(result.reason));
  return result.student;
}

async function addDailyAttendance(
  student: StudentFaceRow,
  method: 'Wajah' | 'Daring',
  note: string,
  createdBy: string | null
): Promise<Record<string, unknown>> {
  const { date, time } = wibDateTime();
  const status = time > '08:00:00' ? 'Terlambat' : 'Hadir';
  const query = `presensi8g_attendance?select=id,status,metode&nomor_qr=eq.${encodeURIComponent(student.nomor_qr)}&attendance_date=eq.${date}`;
  const existing = await databaseRequest<Array<{ id: string; status: string; metode: string }>>(query);
  if (existing.length) {
    if (existing[0].status === 'Alpa' && existing[0].metode === 'Otomatis' && status === 'Terlambat') {
      await databaseRequest<unknown>(
        `presensi8g_attendance?id=eq.${encodeURIComponent(existing[0].id)}`,
        {
          method: 'PATCH',
          headers: serviceHeaders('return=minimal'),
          body: JSON.stringify({
            attendance_time: time,
            status,
            metode: method,
            keterangan: note
          })
        }
      );
      const whatsapp = await sendFonnteWhatsApp({
        nama: student.nama,
        status,
        noHp: student.no_ortu,
        jam: time.slice(0, 5),
        tanggal: date
      });
      return {
        success: true,
        duplicate: false,
        nama: student.nama,
        nomorQr: student.nomor_qr,
        status,
        whatsapp,
        message: 'Presensi otomatis diperbarui menjadi Terlambat.'
      };
    }
    return {
      success: true,
      duplicate: true,
      nama: student.nama,
      nomorQr: student.nomor_qr,
      status,
      message: `${student.nama} sudah presensi hari ini; presensi tidak dicatat ulang.`
    };
  }

  const inserted = await databaseRequest<Array<{ id: string }>>(
    'presensi8g_attendance?on_conflict=nomor_qr,attendance_date',
    {
    method: 'POST',
    headers: serviceHeaders('resolution=ignore-duplicates,return=representation'),
    body: JSON.stringify({
      attendance_date: date,
      attendance_time: time,
      nomor_qr: student.nomor_qr,
      nama: student.nama,
      kelas: student.kelas,
      status,
      metode: method,
      keterangan: note,
      created_by: createdBy
    })
    }
  );
  if (inserted.length === 0) {
    return {
      success: true,
      duplicate: true,
      nama: student.nama,
      nomorQr: student.nomor_qr,
      status,
      message: `${student.nama} sudah presensi hari ini; presensi tidak dicatat ulang.`
    };
  }
  const whatsapp = await sendFonnteWhatsApp({
    nama: student.nama,
    status,
    noHp: student.no_ortu,
    jam: time.slice(0, 5),
    tanggal: date
  });
  return {
    success: true,
    duplicate: false,
    nama: student.nama,
    nomorQr: student.nomor_qr,
    status,
    whatsapp,
    message: 'Presensi berhasil dicatat di Supabase.'
  };
}

async function addSubjectAttendance(
  student: StudentFaceRow,
  session: OnlineSessionRow
): Promise<Record<string, unknown>> {
  if (!session.mapel || !session.guru) throw new Error('Sesi mapel tidak memiliki jadwal yang valid.');
  const { date, time } = wibDateTime();
  const status = time > '08:00:00' ? 'Terlambat' : 'Hadir';
  const inserted = await databaseRequest<Array<{ id: string }>>(
    'presensi8g_subject_attendance?on_conflict=attendance_date,kelas,mapel,nomor_qr',
    {
      method: 'POST',
      headers: serviceHeaders('resolution=ignore-duplicates,return=representation'),
      body: JSON.stringify({
        attendance_date: date,
        attendance_time: time,
        nomor_qr: student.nomor_qr,
        nama: student.nama,
        kelas: student.kelas,
        mapel: session.mapel,
        guru: session.guru,
        teacher_user_id: session.teacher_user_id,
        status,
        metode: 'Daring',
        keterangan: 'Presensi daring dengan verifikasi wajah',
        created_by: null
      })
    }
  );
  return {
    success: true,
    duplicate: inserted.length === 0,
    nama: student.nama,
    nomorQr: student.nomor_qr,
    status,
    message: inserted.length === 0
      ? `${student.nama} sudah tercatat pada mata pelajaran ini hari ini.`
      : `Presensi ${student.nama} berhasil disimpan di Supabase.`
  };
}

runtime.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return respond(405, { success: false, message: 'Method not allowed.' });
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return respond(500, { success: false, message: 'Konfigurasi Supabase Edge Function belum lengkap.' });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return respond(400, { success: false, message: 'Request bukan JSON yang valid.' });
  }

  try {
    const action = String(body.action || '');
    if (action === 'daily') {
      const staff = await authenticateStaff(request);
      const kelas = String(body.kelas || '8.G');
      const student = await resolveStudent(kelas, body.faceDescriptor, body.faceMesh3d);
      return respond(200, await addDailyAttendance(student, 'Wajah', 'Presensi wajah harian', staff.id));
    }

    if (action === 'verify' || action === 'submit') {
      const session = await getOnlineSession(body.sessionToken);
      const student = await resolveStudent(session.kelas, body.faceDescriptor, body.faceMesh3d);
      if (action === 'verify') {
        return respond(200, {
          success: true,
          nama: student.nama,
          message: 'Wajah cocok dengan data siswa yang terdaftar.'
        });
      }
      if (session.attendance_mode === 'harian') {
        await databaseRequest<unknown>('rpc/record_automatic_alpa', {
          method: 'POST',
          headers: serviceHeaders(),
          body: JSON.stringify({ p_kelas: session.kelas })
        });
      }
      const result = session.attendance_mode === 'perMapel'
        ? await addSubjectAttendance(student, session)
        : await addDailyAttendance(student, 'Daring', 'Presensi daring dengan verifikasi wajah', null);
      return respond(200, result);
    }

    return respond(400, { success: false, message: 'Aksi verifikasi wajah tidak dikenal.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Layanan verifikasi wajah gagal.';
    return respond(400, { success: false, message });
  }
});
