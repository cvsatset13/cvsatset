// Pesan singkat di atas bilah navigasi bawah. Bisa membawa satu aksi (mis. "Urungkan") dan hilang sendiri.
// Dipakai lewat useToast().tampil(...). Pembungkusnya (ProviderToast) dipasang di layout rute.
'use client';

import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export interface AksiToast {
  label: string;
  jalankan: () => void;
}

export interface OpsiToast {
  aksi?: AksiToast;
  // Lama tampil dalam milidetik. Bawaan 4,5 detik; 8 detik bila ada aksi supaya sempat diketuk.
  durasi?: number;
}

interface ItemToast {
  id: number;
  pesan: string;
  aksi?: AksiToast;
}

interface NilaiToast {
  tampil: (pesan: string, opsi?: OpsiToast) => void;
}

const ToastCtx = createContext<NilaiToast>({ tampil: () => {} });

export const useToast = (): NilaiToast => useContext(ToastCtx);

const MAKS_TAMPIL = 3;

export function ProviderToast({ children }: { children: ReactNode }) {
  const [daftar, setDaftar] = useState<ItemToast[]>([]);
  const nomor = useRef(0);
  const penunda = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const tutup = useCallback((id: number) => {
    const t = penunda.current.get(id);
    if (t) {
      clearTimeout(t);
      penunda.current.delete(id);
    }
    setDaftar((d) => d.filter((x) => x.id !== id));
  }, []);

  const tampil = useCallback(
    (pesan: string, opsi?: OpsiToast) => {
      const id = ++nomor.current;
      setDaftar((d) => [...d, { id, pesan, aksi: opsi?.aksi }].slice(-MAKS_TAMPIL));
      const durasi = opsi?.durasi ?? (opsi?.aksi ? 8000 : 4500);
      penunda.current.set(
        id,
        setTimeout(() => tutup(id), durasi)
      );
    },
    [tutup]
  );

  useEffect(() => {
    const peta = penunda.current;
    return () => {
      peta.forEach((t) => clearTimeout(t));
      peta.clear();
    };
  }, []);

  const nilai = useMemo(() => ({ tampil }), [tampil]);

  return (
    <ToastCtx.Provider value={nilai}>
      {children}
      {/* Wadah selalu ada supaya pembaca layar mengumumkan pesan yang masuk. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6"
      >
        {daftar.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-md items-center gap-1 rounded-xl bg-navy-900 py-1.5 pl-4 pr-1.5 text-sm text-white shadow-[0_8px_24px_rgba(1,27,83,0.35)]"
          >
            <span className="flex-1 py-1.5 leading-snug">{t.pesan}</span>
            {t.aksi && (
              <button
                type="button"
                onClick={() => {
                  const aksi = t.aksi;
                  tutup(t.id);
                  aksi?.jalankan();
                }}
                className="min-h-[44px] shrink-0 rounded-lg px-3 font-semibold text-brand-300 hover:bg-white/10"
              >
                {t.aksi.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => tutup(t.id)}
              aria-label="Tutup pesan"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
