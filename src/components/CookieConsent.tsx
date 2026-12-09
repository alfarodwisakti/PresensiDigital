import { useState } from 'react';
import { Cookie } from 'lucide-react';

type ConsentChoice = 'all' | 'essential';

const CONSENT_COOKIE = 'presensi_cookie_consent';
const CONSENT_MAX_AGE = 60 * 60 * 24 * 180;

function readConsent(): ConsentChoice | null {
  try {
    const consent = document.cookie
      .split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${CONSENT_COOKIE}=`))
      ?.split('=')[1];
    if (consent === 'all' || consent === 'essential') {
      return consent;
    }
    const stored = localStorage.getItem(CONSENT_COOKIE);
    if (stored === 'all' || stored === 'essential') {
      return stored;
    }
  } catch {
    // Abaikan jika akses storage dibatasi
  }
  return null;
}

function saveConsent(choice: ConsentChoice): boolean {
  let saved = false;
  try {
    const expiresUtc = new Date(Date.now() + CONSENT_MAX_AGE * 1000).toUTCString();
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${CONSENT_MAX_AGE}; Expires=${expiresUtc}; Path=/; SameSite=Lax${secure}`;
    saved = document.cookie.includes(`${CONSENT_COOKIE}=${choice}`);
  } catch (error) {
    console.error('Gagal menyimpan preferensi cookie:', error);
  }
  try {
    localStorage.setItem(CONSENT_COOKIE, choice);
    saved = true;
  } catch {
    // Abaikan
  }
  return saved && readConsent() === choice;
}

export function CookieConsent() {
  const [choice, setChoice] = useState<ConsentChoice | null>(() => readConsent());
  const [isOpen, setIsOpen] = useState(() => readConsent() === null);
  const [saveError, setSaveError] = useState(false);

  const chooseConsent = (nextChoice: ConsentChoice) => {
    if (!saveConsent(nextChoice)) {
      setSaveError(true);
      return;
    }

    setSaveError(false);
    setChoice(nextChoice);
    setIsOpen(false);
  };

  return (
    <>
      {isOpen ? (
        <aside
          aria-label="Pengaturan cookie"
          className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-2xl border border-slate-700 bg-slate-950/95 p-5 text-slate-100 shadow-2xl backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <Cookie aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-cyan-300" />
            <div className="min-w-0">
              <h2 className="text-base font-bold">Pilihan cookie Anda</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Cookie esensial menyimpan sesi masuk (login) dan pilihan ini agar Anda tetap masuk saat memuat ulang atau membuka kembali halaman. Cookie analitik dan pemasaran tidak digunakan.
              </p>
              {choice && (
                <p className="mt-2 text-xs text-cyan-200">
                  Pilihan tersimpan: {choice === 'all' ? 'setujui semua' : 'hanya yang esensial'}.
                </p>
              )}
            </div>
          </div>
          {saveError && (
            <p role="alert" className="mt-3 text-sm text-rose-300">
              Preferensi tidak dapat disimpan. Periksa pengaturan cookie browser lalu coba lagi.
            </p>
          )}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => chooseConsent('essential')}
              className="rounded-xl border border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
            >
              Hanya yang esensial
            </button>
            <button
              type="button"
              onClick={() => chooseConsent('all')}
              className="rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              Setujui semua
            </button>
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Ubah pilihan cookie saat ini: ${choice === 'all' ? 'setujui semua' : 'hanya yang esensial'}`}
          className="fixed bottom-20 right-3 z-30 inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/90 px-3 py-2 text-xs font-semibold text-slate-300 shadow-lg backdrop-blur-xl transition hover:border-cyan-300/40 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 lg:bottom-5 lg:right-5"
        >
          <Cookie aria-hidden="true" className="h-4 w-4" />
          Preferensi cookie
        </button>
      )}
    </>
  );
}
