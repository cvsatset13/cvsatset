// Dialog konfirmasi sendiri (elemen <dialog> bawaan browser) sebagai pengganti window.confirm.
// window.confirm tampak jadul dan di sebagian WebView (WhatsApp, Instagram, TikTok) bisa diblokir.
// Pemakaian: const konfirmasi = useKonfirmasi(); if (await konfirmasi({ judul: '...', berbahaya: true })) { ... }
'use client';

import { ReactNode, createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export interface OpsiKonfirmasi {
  judul: string;
  isi?: string;
  // Teks tombol. Bawaan: "Lanjutkan" dan "Batal".
  ya?: string;
  tidak?: string;
  // true = tombol "ya" berwarna merah (menghapus atau menimpa data).
  berbahaya?: boolean;
}

type Tanya = (opsi: OpsiKonfirmasi) => Promise<boolean>;

function teksBawaan(opsi: OpsiKonfirmasi): string {
  return opsi.isi ? `${opsi.judul}\n\n${opsi.isi}` : opsi.judul;
}

// Tanpa pembungkus (atau browser lama tanpa <dialog>), jatuh ke window.confirm supaya aksi tetap ada pengamannya.
const KonfirmasiCtx = createContext<Tanya>(async (opsi) => (typeof window !== 'undefined' ? window.confirm(teksBawaan(opsi)) : false));

export const useKonfirmasi = (): Tanya => useContext(KonfirmasiCtx);

interface Aktif {
  opsi: OpsiKonfirmasi;
  selesai: (jawaban: boolean) => void;
}

export function ProviderKonfirmasi({ children }: { children: ReactNode }) {
  const [aktif, setAktif] = useState<Aktif | null>(null);
  const aktifRef = useRef<Aktif | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const tanya = useCallback<Tanya>((opsi) => {
    const didukung = typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';
    if (!didukung) return Promise.resolve(window.confirm(teksBawaan(opsi)));
    return new Promise<boolean>((resolve) => {
      // Bila masih ada pertanyaan yang terbuka, anggap dibatalkan.
      aktifRef.current?.selesai(false);
      const baru: Aktif = { opsi, selesai: resolve };
      aktifRef.current = baru;
      setAktif(baru);
    });
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (aktif && el && !el.open) el.showModal();
  }, [aktif]);

  function selesai(jawaban: boolean) {
    const a = aktifRef.current;
    if (!a) return;
    aktifRef.current = null;
    setAktif(null);
    if (dialog.current?.open) dialog.current.close();
    a.selesai(jawaban);
  }

  return (
    <KonfirmasiCtx.Provider value={tanya}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="judul-konfirmasi"
        aria-describedby="isi-konfirmasi"
        // Tombol Esc dan penutupan oleh browser dianggap "batal".
        onClose={() => selesai(false)}
        // Ketuk area gelap di luar kotak = batal.
        onClick={(e) => {
          if (e.target === e.currentTarget) selesai(false);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm border-0 bg-transparent p-0 text-left backdrop:bg-navy-950/60"
      >
        {aktif && (
          <div className="rounded-2xl bg-white p-5 shadow-[0_20px_60px_rgba(1,27,83,0.35)]">
            <h2 id="judul-konfirmasi" className="text-lg font-bold text-navy-900">
              {aktif.opsi.judul}
            </h2>
            {aktif.opsi.isi && (
              <p id="isi-konfirmasi" className="mt-2 text-sm leading-relaxed text-slate-600">
                {aktif.opsi.isi}
              </p>
            )}
            {/* Urutan DOM: Batal dulu supaya fokus awal jatuh ke pilihan yang aman. Di HP "ya" tampil di atas (flex-col-reverse). */}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => selesai(false)}
                className="min-h-[48px] rounded-xl border border-slate-300 px-5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                {aktif.opsi.tidak ?? 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => selesai(true)}
                className={`min-h-[48px] rounded-xl px-5 text-sm font-semibold text-white ${aktif.opsi.berbahaya ? 'bg-red-600 hover:bg-red-700' : 'bg-brand hover:bg-brand-dark'}`}
              >
                {aktif.opsi.ya ?? 'Lanjutkan'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </KonfirmasiCtx.Provider>
  );
}
