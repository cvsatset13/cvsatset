// Preview CV sebagai bottom sheet di HP. Form tetap terlihat dan bisa diisi sementara preview (setengah layar) ikut berubah.
// Dua posisi terbuka: separuh dan penuh. Bilah atas bisa diseret; tombol di bilah menjadi alternatif untuk papan ketik dan pembaca layar.
// Komponen ini hanya mengatur bingkai dan gerakannya. Isi (CvPreview) dikirim lewat children, jadi tidak ikut dirender ulang saat menyeret.
'use client';

import { ReactNode, useCallback, useEffect, useRef, useState, type PointerEvent as EventPointer } from 'react';

export type StatusSheet = 'tutup' | 'separuh' | 'penuh';

interface Props {
  status: StatusSheet;
  onUbah: (status: StatusSheet) => void;
  // Tinggi sheet dalam px (0 = tertutup). Dipakai halaman untuk menyisakan ruang di bawah form agar isiannya tidak tertutup.
  onTinggi: (px: number) => void;
  memperbarui?: boolean;
  children: ReactNode;
}

// Ruang yang disisakan di atas sheet penuh: header sticky editor + sedikit jeda. Bilah navigasi bawah (4rem) diatur lewat CSS.
const RUANG_ATAS = 152;
// Gerakan jari di bawah ambang ini dianggap ketukan, bukan seretan.
const AMBANG_GERAK = 6;

function tinggiTarget(status: StatusSheet): number {
  if (status === 'tutup') return 0;
  const layar = window.innerHeight;
  return status === 'separuh' ? Math.round(layar * 0.5) : Math.max(280, layar - RUANG_ATAS);
}

export default function PreviewSheet({ status, onUbah, onTinggi, memperbarui = false, children }: Props) {
  const [tinggi, setTinggi] = useState(0);
  const [menyeret, setMenyeret] = useState(false);
  const tinggiRef = useRef(0);
  const seret = useRef<{ y0: number; h0: number; bergerak: boolean } | null>(null);
  const wadah = useRef<HTMLElement>(null);
  const statusLalu = useRef<StatusSheet>('tutup');

  const terapkan = useCallback(
    (px: number) => {
      tinggiRef.current = px;
      setTinggi(px);
      onTinggi(px);
    },
    [onTinggi]
  );

  // Samakan tinggi dengan status (juga saat layar diputar atau papan ketik mengubah tinggi jendela).
  useEffect(() => {
    const sinkron = () => terapkan(tinggiTarget(status));
    sinkron();
    window.addEventListener('resize', sinkron);
    return () => window.removeEventListener('resize', sinkron);
  }, [status, terapkan]);

  // Saat baru dibuka, pindahkan fokus ke sheet agar pembaca layar mengumumkannya.
  useEffect(() => {
    if (statusLalu.current === 'tutup' && status !== 'tutup') wadah.current?.focus({ preventScroll: true });
    statusLalu.current = status;
  }, [status]);

  function mulaiSeret(e: EventPointer<HTMLDivElement>) {
    // Tombol di bilah tetap menerima ketukan biasa.
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    seret.current = { y0: e.clientY, h0: tinggiRef.current, bergerak: false };
    setMenyeret(true);
  }

  function gerak(e: EventPointer<HTMLDivElement>) {
    const d = seret.current;
    if (!d) return;
    const dy = d.y0 - e.clientY;
    if (Math.abs(dy) > AMBANG_GERAK) d.bergerak = true;
    if (!d.bergerak) return;
    const baru = Math.min(tinggiTarget('penuh'), Math.max(0, d.h0 + dy));
    tinggiRef.current = baru;
    setTinggi(baru);
  }

  function lepas() {
    const d = seret.current;
    if (!d) return;
    seret.current = null;
    setMenyeret(false);
    // Ketukan di bilah: bergantian separuh dan penuh.
    if (!d.bergerak) {
      onUbah(status === 'penuh' ? 'separuh' : 'penuh');
      return;
    }
    // Seretan: berhenti di posisi terdekat. Di dekat dasar berarti ditutup.
    const sekarang = tinggiRef.current;
    const pilihan: [StatusSheet, number][] = [
      ['tutup', 0],
      ['separuh', tinggiTarget('separuh')],
      ['penuh', tinggiTarget('penuh')],
    ];
    const [terdekat] = pilihan.reduce((a, b) => (Math.abs(b[1] - sekarang) < Math.abs(a[1] - sekarang) ? b : a));
    if (terdekat === status) terapkan(tinggiTarget(status));
    else onUbah(terdekat);
  }

  return (
    <section
      ref={wadah}
      tabIndex={-1}
      role="region"
      aria-label="Preview CV"
      className={`${status === 'tutup' ? 'hidden' : 'flex'} fixed inset-x-0 z-20 flex-col overflow-hidden rounded-t-2xl border border-b-0 border-slate-200 bg-white shadow-[0_-12px_32px_rgba(15,23,42,0.18)] outline-none lg:hidden`}
      style={{
        bottom: 'calc(4rem + env(safe-area-inset-bottom))',
        height: tinggi,
        transition: menyeret ? 'none' : 'height 200ms ease-out',
      }}
    >
      <div
        onPointerDown={mulaiSeret}
        onPointerMove={gerak}
        onPointerUp={lepas}
        onPointerCancel={lepas}
        style={{ touchAction: 'none' }}
        className="shrink-0 cursor-grab select-none border-b border-slate-100 px-3 pb-1 pt-2"
      >
        <div aria-hidden="true" className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" />
        <div className="flex items-center gap-1">
          <h2 className="flex-1 text-sm font-bold text-navy-900">
            Preview CV
            <span className="ml-2 text-xs font-normal text-slate-500">{memperbarui ? 'Memperbarui…' : 'Sama dengan hasil unduhan'}</span>
          </h2>
          <button
            type="button"
            onClick={() => onUbah(status === 'penuh' ? 'separuh' : 'penuh')}
            aria-label={status === 'penuh' ? 'Kecilkan preview' : 'Perbesar preview'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-navy-900 hover:bg-brand-soft"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-5 w-5 ${status === 'penuh' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 15 6-6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onUbah('tutup')}
            aria-label="Tutup preview"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-navy-900 hover:bg-brand-soft"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2">{children}</div>
    </section>
  );
}
