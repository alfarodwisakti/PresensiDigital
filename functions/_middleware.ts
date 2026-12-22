// Cloudflare Pages Middleware:
// 1. Blokir akses langsung ke file sensitif/konfigurasi (mis. /.env, /.git, /package.json) dengan 404.
// 2. Cegah SPA fallback mengembalikan text/html untuk berkas aset (/assets/*, *.js, *.css, *.wasm) yang sudah usang.
// 3. Pastikan respons HTML (index.html) tidak di-cache secara agresif agar hash JS selalu sinkron dengan deploy terbaru.
// 4. Tambahkan HTTP security headers standar ke setiap respons web.

interface MiddlewareContext {
  request: Request;
  next: () => Promise<Response>;
}

const BLOCKED_EXACT_PATHS = new Set([
  '/.env',
  '/.htaccess',
  '/.htpasswd',
  '/.npmrc',
  '/.ds_store',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/tsconfig.json',
  '/wp-login.php',
  '/xmlrpc.php',
  '/phpinfo.php',
]);

const BLOCKED_PREFIXES = [
  '/.env.',
  '/.git',
  '/.aws',
  '/.ssh',
  '/wp-admin',
  '/wp-includes',
];

const STATIC_ASSET_RE = /\.(?:js|mjs|cjs|css|wasm|onnx|task|map|json|png|jpg|jpeg|webp|svg|ico|mp3|woff2?)$/i;

function isBlockedPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  if (BLOCKED_EXACT_PATHS.has(lower)) return true;
  if (BLOCKED_PREFIXES.some((prefix) => lower.startsWith(prefix))) return true;
  if (lower.endsWith('/.env') || lower.includes('/.env.') || lower.includes('/.git/')) {
    return true;
  }
  return false;
}

function applySecurityHeaders(headers: Headers): void {
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set(
    'Permissions-Policy',
    'camera=(self), microphone=(), geolocation=(), payment=(), usb=()'
  );
  headers.set('X-Permitted-Cross-Domain-Policies', 'none');
}

export async function onRequest(context: MiddlewareContext): Promise<Response> {
  const { pathname } = new URL(context.request.url);

  if (isBlockedPath(pathname)) {
    const blockedHeaders = new Headers({
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    applySecurityHeaders(blockedHeaders);
    return new Response('Not Found', {
      status: 404,
      headers: blockedHeaders,
    });
  }

  const response = await context.next();
  const contentType = (response.headers.get('content-type') || '').toLowerCase();

  // Jika request aset statis (/assets/*.js, *.css, *.wasm, dll.) malah jatuh ke SPA fallback text/html,
  // kembalikan 404 yang jelas (tanpa cache) agar browser/CDN tidak pernah menyimpan HTML sebagai modul JS.
  if (
    (pathname.startsWith('/assets/') || STATIC_ASSET_RE.test(pathname)) &&
    contentType.includes('text/html')
  ) {
    const notFoundHeaders = new Headers({
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    applySecurityHeaders(notFoundHeaders);
    return new Response('Asset Not Found', {
      status: 404,
      headers: notFoundHeaders,
    });
  }

  const securedHeaders = new Headers(response.headers);
  applySecurityHeaders(securedHeaders);

  // Pastikan dokumen HTML (index.html) selalu fresh dan tidak pernah ter-cache lama di CDN/browser
  if (contentType.includes('text/html') || pathname === '/' || pathname === '/index.html') {
    securedHeaders.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: securedHeaders,
  });
}
