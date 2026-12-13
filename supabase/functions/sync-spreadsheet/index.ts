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
const allowedTables = new Set(['presensi8g_students', 'presensi8g_attendance']);

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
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
    !allowedTables.has(payload.table) ||
    !['INSERT', 'UPDATE', 'DELETE'].includes(eventType)
  ) {
    return jsonResponse(400, { success: false, message: 'Unsupported database event.' });
  }
  if (payload.table === 'presensi8g_attendance' && eventType === 'DELETE') {
    return jsonResponse(400, { success: false, message: 'Attendance deletion sync is not enabled.' });
  }

  const record = eventType === 'DELETE' ? payload.old_record : payload.record;
  if (!record || typeof record !== 'object') {
    return jsonResponse(400, { success: false, message: 'Database event has no record.' });
  }

  const syncRequest = {
    action: 'syncFromSupabase',
    syncSecret: appsScriptSecret,
    table: payload.table,
    eventType,
    record,
    oldRecord: payload.old_record || null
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
