// Pelacak analitik anonim untuk landing page (halaman landing sendiri statis).
'use client';

import { ReactNode, useEffect } from 'react';
import Link from 'next/link';
import { catatEvent } from '@/lib/analitik';

export function LacakKunjungan() {
  useEffect(() => {
    catatEvent('kunjungan_landing');
  }, []);
  return null;
}

export function TautanMulai({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={className} onClick={() => catatEvent('klik_mulai_buat')}>
      {children}
    </Link>
  );
}
