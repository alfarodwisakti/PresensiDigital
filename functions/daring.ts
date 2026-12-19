// Cloudflare Pages Function: Open Graph preview dinamis per Mapel untuk tautan Presensi Daring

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

const SUBJECT_META: Record<string, { label: string; image: string }> = {
  matematika: { label: 'Matematika', image: '/og-mapel/matematika.jpg?v=1' },
  bahasa_indonesia: { label: 'Bahasa Indonesia', image: '/og-mapel/bahasa_indonesia.jpg?v=1' },
  bahasa_inggris: { label: 'Bahasa Inggris', image: '/og-mapel/bahasa_inggris.jpg?v=1' },
  informatika: { label: 'Informatika', image: '/og-mapel/informatika.jpg?v=1' },
  ipa: { label: 'Ilmu Pengetahuan Alam (IPA)', image: '/og-mapel/ipa.jpg?v=1' },
  ips: { label: 'Ilmu Pengetahuan Sosial (IPS)', image: '/og-mapel/ips.jpg?v=1' },
  pabp: { label: 'Pendidikan Agama & Budi Pekerti', image: '/og-mapel/pabp.jpg?v=1' },
  pp: { label: 'Pendidikan Pancasila', image: '/og-mapel/pp.jpg?v=1' },
  pjok: { label: 'PJOK', image: '/og-mapel/pjok.jpg?v=1' },
  prakarya: { label: 'Prakarya', image: '/og-mapel/prakarya.jpg?v=1' },
  mulok: { label: 'Muatan Lokal Minangkabau', image: '/og-mapel/mulok.jpg?v=1' },
  bk: { label: 'Bimbingan Konseling (BK)', image: '/og-mapel/bk.jpg?v=1' }
};

function resolveMapelKey(raw: string | null): string | null {
  if (!raw) return null;
  const m = raw.trim().toLowerCase();
  if (m in SUBJECT_META) return m;
  if (m.includes('matematika') || m.includes('mtk')) return 'matematika';
  if (m.includes('indonesia') || m.includes('b.ind')) return 'bahasa_indonesia';
  if (m.includes('inggris') || m.includes('b.ing') || m.includes('english')) return 'bahasa_inggris';
  if (m.includes('informatika') || m.includes('tik') || m.includes('(inf)')) return 'informatika';
  if (m.includes('konseling') || /\bbk\b/.test(m)) return 'bk';
  if (m.includes('muatan lokal') || m.includes('mulok') || m.includes('minang')) return 'mulok';
  if (m.includes('prakarya') || m.includes('(pra)') || m.includes('seni')) return 'prakarya';
  if (m.includes('pabp') || m.includes('agama') || m.includes('pai')) return 'pabp';
  if (/\bips\b/.test(m) || m.includes('sosial')) return 'ips';
  if (/\bipa\b/.test(m) || m.includes('alam') || m.includes('biologi') || m.includes('fisika')) return 'ipa';
  if (m.includes('pjok') || m.includes('olahraga') || m.includes('jasmani')) return 'pjok';
  if (m.includes('pancasila') || m.includes('ppkn') || /\(pp\)/.test(m)) return 'pp';
  return null;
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
  const mapelKey = resolveMapelKey(url.searchParams.get('mapel'));
  const subject = mapelKey ? SUBJECT_META[mapelKey] : null;

  const ogTitle = subject
    ? codeLabel
      ? `Presensi ${subject.label} · Kode ${codeLabel} — Kelas 8.G`
      : `Presensi Daring ${subject.label} — Kelas 8.G SMPN 18 Padang`
    : codeLabel
      ? `Presensi Daring Kelas 8.G · Kode ${codeLabel} — SMPN 18 Padang`
      : 'Presensi Daring Kelas 8.G — SMP Negeri 18 Padang';

  const ogDescription = subject
    ? codeLabel
      ? `Klik tautan ini untuk absensi online ${subject.label} Kelas 8.G SMP Negeri 18 Padang (Kode Sesi: ${codeLabel}) dengan verifikasi wajah 3D dan lokasi.`
      : `Klik tautan ini untuk absensi online ${subject.label} Kelas 8.G SMP Negeri 18 Padang dengan verifikasi wajah 3D dan lokasi.`
    : codeLabel
      ? `Klik tautan ini untuk melakukan presensi daring Kelas 8.G SMP Negeri 18 Padang (Kode Sesi: ${codeLabel}) dengan verifikasi wajah 3D dan lokasi.`
      : 'Klik tautan ini untuk melakukan presensi daring Kelas 8.G SMP Negeri 18 Padang dengan verifikasi wajah 3D dan lokasi secara langsung.';

  const ogImage = `${origin}${subject ? subject.image : '/og-presensi-daring.jpg?v=2'}`;
  const ogAlt = subject
    ? `Presensi Daring ${subject.label} Kelas 8.G SMP Negeri 18 Padang`
    : 'Presensi Daring Kelas 8.G SMP Negeri 18 Padang';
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
          el.setAttribute('content', ogAlt);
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
