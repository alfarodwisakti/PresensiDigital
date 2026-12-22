export interface OfflineAttendanceItem {
  id: string;
  nomorQr: string;
  nama: string;
  kelas: string;
  status: string;
  metode: string;
  keterangan: string;
  tanggal: string;
  jam: string;
  queuedAt: string;
  attempts: number;
  lastError?: string;
}

export interface OfflineQueueSnapshot {
  items: OfflineAttendanceItem[];
  syncing: boolean;
  lastSyncedCount: number;
  lastSyncAt: number | null;
}

const STORAGE_KEY = 'presensi8g_offline_attendance_queue_v1';

type QueueListener = (snapshot: OfflineQueueSnapshot) => void;

const listeners = new Set<QueueListener>();
let syncingState = false;
let lastSyncedCountState = 0;
let lastSyncAtState: number | null = null;

function readItems(): OfflineAttendanceItem[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OfflineAttendanceItem =>
        Boolean(item && typeof item.id === 'string' && typeof item.nomorQr === 'string')
    );
  } catch {
    return [];
  }
}

function writeItems(items: OfflineAttendanceItem[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (items.length === 0) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Abaikan jika penyimpanan lokal penuh
  }
  emitSnapshot(items);
}

function emitSnapshot(items = readItems()): void {
  const snapshot: OfflineQueueSnapshot = {
    items,
    syncing: syncingState,
    lastSyncedCount: lastSyncedCountState,
    lastSyncAt: lastSyncAtState
  };
  for (const listener of listeners) {
    try {
      listener(snapshot);
    } catch {
      // Abaikan error listener UI
    }
  }
}

export function getOfflineQueueSnapshot(): OfflineQueueSnapshot {
  return {
    items: readItems(),
    syncing: syncingState,
    lastSyncedCount: lastSyncedCountState,
    lastSyncAt: lastSyncAtState
  };
}

export function subscribeOfflineQueue(listener: QueueListener): () => void {
  listeners.add(listener);
  listener(getOfflineQueueSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

export function isDeviceOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

export function isLikelyNetworkError(errorOrMessage: unknown): boolean {
  if (!isDeviceOnline()) return true;
  const text =
    errorOrMessage instanceof Error
      ? `${errorOrMessage.name} ${errorOrMessage.message}`
      : String(errorOrMessage ?? '');
  return /failed to fetch|networkerror|load failed|network request failed|err_internet_disconnected|err_name_not_resolved|err_connection|timeout|timed out|abort|502|503|504|offline/i.test(
    text
  );
}

export function enqueueOfflineAttendance(input: {
  nomorQr: string;
  nama?: string;
  kelas?: string;
  status?: string;
  metode?: string;
  keterangan?: string;
  tanggal?: string;
  jam?: string;
}): { queued: boolean; duplicate: boolean; item: OfflineAttendanceItem } {
  const items = readItems();
  const nomorQr = String(input.nomorQr || '').trim();
  const now = new Date();
  const rawTanggal = String(input.tanggal || '').trim();
  // Normalisasi ke yyyy-mm-dd (WIB) agar deduplikasi konsisten dengan format dd/mm/yyyy dari UI
  const dmy = rawTanggal.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  const tanggal = dmy
    ? `${dmy[3]}-${dmy[2]}-${dmy[1]}`
    : rawTanggal ||
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
  const jam =
    String(input.jam || '').trim() ||
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const existing = items.find(
    (entry) => entry.nomorQr === nomorQr && entry.tanggal === tanggal
  );
  if (existing) {
    return { queued: false, duplicate: true, item: existing };
  }

  const item: OfflineAttendanceItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    nomorQr,
    nama: String(input.nama || '').trim() || nomorQr,
    kelas: String(input.kelas || '8.G').trim(),
    status: String(input.status || 'Hadir').trim(),
    metode: String(input.metode || 'Wajah').trim(),
    keterangan: String(input.keterangan || '').trim() || `Tercatat offline pukul ${jam} WIB`,
    tanggal,
    jam,
    queuedAt: now.toISOString(),
    attempts: 0
  };

  writeItems([...items, item]);
  return { queued: true, duplicate: false, item };
}

export async function flushOfflineAttendanceQueue(
  sender: (item: OfflineAttendanceItem) => Promise<{ success: boolean; message?: string; duplicate?: boolean }>
): Promise<{ synced: number; remaining: number }> {
  if (syncingState) {
    const current = readItems();
    return { synced: 0, remaining: current.length };
  }
  const initialItems = readItems();
  if (initialItems.length === 0 || !isDeviceOnline()) {
    return { synced: 0, remaining: initialItems.length };
  }

  syncingState = true;
  emitSnapshot(initialItems);

  let synced = 0;
  const remaining: OfflineAttendanceItem[] = [];

  try {
    for (let i = 0; i < initialItems.length; i += 1) {
      const item = initialItems[i];
      if (!isDeviceOnline()) {
        remaining.push(...initialItems.slice(i));
        break;
      }
      try {
        const res = await sender(item);
        if (res.success || res.duplicate) {
          synced += 1;
        } else if (isLikelyNetworkError(res.message)) {
          remaining.push({
            ...item,
            attempts: item.attempts + 1,
            lastError: res.message
          });
          // Jaringan putus di tengah sinkronisasi; tunda sisa antrean
          remaining.push(...initialItems.slice(i + 1));
          break;
        } else {
          // Error non-jaringan (mis. sesi login habis): tetap simpan agar tidak hilang
          remaining.push({
            ...item,
            attempts: item.attempts + 1,
            lastError: res.message || 'Gagal menyinkronkan ke server.'
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Koneksi terputus.';
        remaining.push({
          ...item,
          attempts: item.attempts + 1,
          lastError: msg
        });
        if (isLikelyNetworkError(err)) {
          remaining.push(...initialItems.slice(i + 1));
          break;
        }
      }
    }

    // Gabungkan dengan item baru yang mungkin masuk selama proses sinkronisasi berjalan
    const latestOnDisk = readItems();
    const processedIds = new Set(initialItems.map((it) => it.id));
    const newlyAdded = latestOnDisk.filter((it) => !processedIds.has(it.id));
    const finalItems = [...remaining, ...newlyAdded];

    if (synced > 0) {
      lastSyncedCountState = synced;
      lastSyncAtState = Date.now();
    }
    syncingState = false;
    writeItems(finalItems);
    return { synced, remaining: finalItems.length };
  } finally {
    if (syncingState) {
      syncingState = false;
      emitSnapshot();
    }
  }
}
