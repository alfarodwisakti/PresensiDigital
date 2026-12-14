export {};

interface DatabaseWebhookPayload {
  type: string;
  schema: string;
  table: string;
  record?: Record<string, unknown> | null;
  old_record?: Record<string, unknown> | null;
}

interface DenoRuntime {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
}

const runtime = (globalThis as typeof globalThis & { Deno: DenoRuntime }).Deno;
const tableColumns: Record<string, string[]> = {
  presensi8g_students: ['nomor_qr', 'barcode', 'nama', 'kelas', 'no_ortu', 'active'],
  presensi8g_attendance: [
    'id', 'attendance_date', 'attendance_time', 'nomor_qr', 'nama', 'kelas',
    'status', 'metode', 'keterangan'
  ],
  presensi8g_subject_attendance: [
    'id', 'attendance_date', 'attendance_time', 'nomor_qr', 'nama', 'kelas',
    'mapel', 'guru', 'status', 'metode', 'keterangan'
  ],
  presensi8g_teacher_schedules: [
    'id', 'teacher', 'mapel', 'kelas', 'weekday', 'starts_at', 'ends_at', 'active'
  ],
  presensi8g_school_holidays: ['holiday_date']
};

function copyableRecord(
  table: string,
  record: Record<string, unknown> | null | undefined
): Record<string, unknown> | null {
  if (!record) return null;
  const columns = tableColumns[table];
  if (!columns) return null;
  return Object.fromEntries(columns.map((column) => [column, record[column] ?? null]));
}

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

async function notifyClassRealtime(): Promise<string | null> {
  const projectUrl = runtime.env.get('SUPABASE_URL')?.trim().replace(/\/+$/, '');
  const serviceKey = runtime.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();
  if (!projectUrl || !serviceKey) return 'Supabase realtime credentials are not configured.';

  try {
    const response = await fetch(
      `${projectUrl}/realtime/v1/api/broadcast/presensi-kelas-8-g/events/class-data-updated`,
      {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ changedAt: new Date().toISOString() })
      }
    );
    if (!response.ok) return `Supabase Realtime returned HTTP ${response.status}.`;
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : 'Supabase Realtime request failed.';
  }
}

runtime.serve(async (request: Request) => {
  if (request.method !== 'POST') {
    return jsonResponse(405, { success: false, message: 'Method not allowed.' });
  }

  const webhookSecret = runtime.env.get('SUPABASE_SYNC_WEBHOOK_SECRET')?.trim();
  const authorization = request.headers.get('authorization') || '';
  if (!webhookSecret || authorization !== `Bearer ${webhookSecret}`) {
    return jsonResponse(401, { success: false, message: 'Unauthorized.' });
  }

  const appsScriptUrl = runtime.env.get('APPS_SCRIPT_SYNC_URL')?.trim();
  const appsScriptSecret = runtime.env.get('APPS_SCRIPT_SYNC_SECRET')?.trim();
  if (!appsScriptUrl || !appsScriptSecret) {
    return jsonResponse(500, { success: false, message: 'Sync destination is not configured.' });
  }

  let payload: DatabaseWebhookPayload;
  try {
    payload = await request.json() as DatabaseWebhookPayload;
  } catch {
    return jsonResponse(400, { success: false, message: 'Invalid JSON payload.' });
  }

  const eventType = String(payload.type || '').toUpperCase();
  if (
    payload.schema !== 'public' ||
    !Object.prototype.hasOwnProperty.call(tableColumns, payload.table) ||
    !['INSERT', 'UPDATE', 'DELETE'].includes(eventType)
  ) {
    return jsonResponse(400, { success: false, message: 'Unsupported database event.' });
  }

  const record = eventType === 'DELETE' ? payload.old_record : payload.record;
  if (!record || typeof record !== 'object') {
    return jsonResponse(400, { success: false, message: 'Database event has no record.' });
  }
  const safeRecord = copyableRecord(payload.table, record);
  if (!safeRecord) {
    return jsonResponse(400, { success: false, message: 'Database record cannot be copied.' });
  }

  const syncRequest = {
    action: 'syncFromSupabase',
    syncSecret: appsScriptSecret,
    table: payload.table,
    eventType,
    record: eventType === 'DELETE' ? null : safeRecord,
    oldRecord: eventType === 'DELETE'
      ? safeRecord
      : copyableRecord(payload.table, payload.old_record)
  };

  let lastError = 'Apps Script did not confirm the sync.';
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncRequest)
      });
      const responseText = await response.text();
      let result: { success?: boolean; message?: string; operation?: string };
      try {
        result = JSON.parse(responseText);
      } catch {
        result = { success: false, message: 'Apps Script returned an invalid response.' };
      }

      if (response.ok && result.success === true) {
        const realtimeError = await notifyClassRealtime();
        if (realtimeError) {
          return jsonResponse(502, {
            success: false,
            message: 'Spreadsheet copy succeeded, but the Realtime notification failed.',
            detail: realtimeError
          });
        }
        return jsonResponse(200, {
          success: true,
          table: payload.table,
          operation: result.operation || eventType.toLowerCase()
        });
      }
      lastError = result.message || `Apps Script returned HTTP ${response.status}.`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'Apps Script request failed.';
    }

    if (attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 300 * (2 ** attempt)));
    }
  }

  return jsonResponse(502, {
    success: false,
    message: 'Google Sheets sync failed after 3 attempts.',
    detail: lastError
  });
});
