// Cloudflare Pages Function: Open Graph preview khusus tautan Presensi Daring (/daring?presensiDaring=...)

interface CfElement {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  setInnerContent(content: string): void;
}

interface CfHtmlRewriter {
  on(selector: string, handlers: { element(el: CfElement): void }): CfHtmlRewriter;
  transform(response: Response): Response;
}

declare const HTMLRewriter: {
  new (): CfHtmlRewriter;
};

interface PagesContext {
  request: Request;
  env: {
    ASSETS: {
      fetch(input: Request | URL | string): Promise<Response>;
    };
  };
}

function formatCodeLabel(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length === 6) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
  }
  return null;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const origin = `${url.protocol}//${url.host}`;
  const rawToken = url.searchParams.get('presensiDaring') || url.searchParams.get('token');
  const codeLabel = formatCodeLabel(rawToken);

  const ogTitle = codeLabel
    ? `Presensi Daring Kelas 8.G · Kode ${codeLabel} — SMPN 18 Padang`
    : 'Presensi Daring Kelas 8.G — SMP Negeri 18 Padang';
  const ogDescription = codeLabel
    ? `Klik tautan ini untuk melakukan presensi daring Kelas 8.G SMP Negeri 18 Padang (Kode Sesi: ${codeLabel}) dengan verifikasi wajah 3D dan lokasi.`
    : 'Klik tautan ini untuk melakukan presensi daring Kelas 8.G SMP Negeri 18 Padang dengan verifikasi wajah 3D dan lokasi secara langsung.';
  const ogImage = `${origin}/og-presensi-daring.jpg?v=2`;
  const ogUrl = url.toString();

  const indexResp = await context.env.ASSETS.fetch(new URL('/', url));
  if (!indexResp.ok) {
    return indexResp;
  }

  const rewritten = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(ogTitle);
      }
    })
    .on('meta', {
      element(el) {
        const prop = el.getAttribute('property');
        const name = el.getAttribute('name');
        if (name === 'description') {
          el.setAttribute('content', ogDescription);
        } else if (prop === 'og:title' || name === 'twitter:title') {
          el.setAttribute('content', ogTitle);
        } else if (prop === 'og:description' || name === 'twitter:description') {
          el.setAttribute('content', ogDescription);
        } else if (prop === 'og:url') {
          el.setAttribute('content', ogUrl);
        } else if (
          prop === 'og:image' ||
          prop === 'og:image:secure_url' ||
          name === 'twitter:image'
        ) {
          el.setAttribute('content', ogImage);
        } else if (prop === 'og:image:alt') {
          el.setAttribute('content', 'Presensi Daring Kelas 8.G SMP Negeri 18 Padang');
        }
      }
    })
    .transform(indexResp);

  const headers = new Headers(rewritten.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=60');
  return new Response(rewritten.body, {
    status: rewritten.status,
    statusText: rewritten.statusText,
    headers
  });
}
