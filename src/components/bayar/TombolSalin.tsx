// Tombol salin ke clipboard dengan umpan balik singkat di tempat (tanpa toast global).
'use client';

import { useEffect, useRef, useState } from 'react';

export default function TombolSalin({ teks, label, className = '' }: { teks: string; label: string; className?: string }) {
  const [status, setStatus] = useState<'diam' | 'ok' | 'gagal'>('diam');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function salin() {
    let hasil: 'ok' | 'gagal' = 'ok';
    try {
      await navigator.clipboard.writeText(teks);
    } catch {
      hasil = 'gagal';
    }
    setStatus(hasil);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('diam'), 2500);
  }

  return (
    <button
      type="button"
      onClick={salin}
      aria-label={`Salin ${label}`}
      className={`min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-navy-900 hover:bg-slate-100 ${className}`}
    >
      {status === 'ok' ? 'Tersalin ✓' : status === 'gagal' ? 'Gagal, salin manual' : `Salin ${label}`}
    </button>
  );
}
