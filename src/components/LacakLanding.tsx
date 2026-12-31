// Pelacak analitik anonim untuk landing page (halaman landing sendiri statis).
'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { catatEvent } from '@/lib/analitik';

export function LacakKunjungan() {
  useEffect(() => {
    catatEvent('kunjungan_landing');
  }, []);
  return null;
}

export function LacakPaket() {
  useEffect(() => {
    catatEvent('lihat_paket');
  }, []);
  return null;
}

// `utama` menandai tombol CTA yang sedang menjadi sorotan di halaman; BarMulaiMobile bersembunyi selama salah satunya terlihat.
export function TautanMulai({ href, className, children, utama = false }: { href: string; className?: string; children: ReactNode; utama?: boolean }) {
  return (
    <Link href={href} className={className} data-cta-utama={utama ? '' : undefined} onClick={() => catatEvent('klik_mulai_buat')}>
      {children}
    </Link>
  );
}

// Satu-satunya tombol tetap di HP. Muncul hanya saat tidak ada CTA utama lain yang terlihat di layar,
// jadi pengunjung tidak pernah melihat dua tombol "Buat CV" sekaligus.
export function BarMulaiMobile() {
  const [tampil, setTampil] = useState(false);
  useEffect(() => {
    const daftar = Array.from(document.querySelectorAll('[data-cta-utama]'));
    if (daftar.length === 0 || typeof IntersectionObserver === 'undefined') {
      setTampil(true);
      return;
    }
    const terlihat = new Set<Element>();
    const io = new IntersectionObserver(
      (entri) => {
        for (const e of entri) {
          if (e.isIntersecting) terlihat.add(e.target);
          else terlihat.delete(e.target);
        }
        setTampil(terlihat.size === 0);
      },
      // Margin bawah setinggi bar: tombol yang tertutup bar dianggap tidak terlihat.
      { rootMargin: '0px 0px -72px 0px' }
    );
    daftar.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!tampil}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur transition-transform duration-200 md:hidden ${tampil ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
    >
      <Link
        href="/buat"
        tabIndex={tampil ? 0 : -1}
        onClick={() => catatEvent('klik_mulai_buat')}
        className="flex min-h-[52px] w-full items-center justify-center rounded-xl bg-brand px-5 text-base font-semibold text-white shadow-sm"
      >
        Buat CV gratis
      </Link>
    </div>
  );
}
