// Kerangka bersama untuk halaman hukum (Kebijakan Privasi, Syarat & Ketentuan). Server component, tanpa state.
import Link from 'next/link';
import type { ReactNode } from 'react';
import Logo from '@/components/Logo';

// Isi NEXT_PUBLIC_KONTAK_EMAIL di hosting/.env.local. Dibaca saat build, jadi build ulang setelah mengubahnya.
const KONTAK_EMAIL = (process.env.NEXT_PUBLIC_KONTAK_EMAIL || '').trim();

export function TautanKontak() {
  if (KONTAK_EMAIL) {
    return (
      <a href={`mailto:${KONTAK_EMAIL}`} className="font-semibold text-brand-dark underline">
        {KONTAK_EMAIL}
      </a>
    );
  }
  // Di produksi jangan tampilkan placeholder mentah; di pengembangan ingatkan pemilik agar mengisinya.
  if (process.env.NODE_ENV !== 'production') {
    return <span className="rounded bg-amber-100 px-1 font-semibold text-amber-900">[isi NEXT_PUBLIC_KONTAK_EMAIL]</span>;
  }
  return <span>kontak pemilik situs</span>;
}

export function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-navy-900">{judul}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}

export default function HalamanLegal({ judul, diperbarui, children }: { judul: string; diperbarui: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="mb-4 block w-fit">
        <Logo />
      </Link>
      <Link href="/" className="text-sm text-brand hover:underline">
        ← Kembali ke beranda
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900">{judul}</h1>
      <p className="mt-1 text-xs text-slate-500">Terakhir diperbarui: {diperbarui}</p>
      {children}
      <nav aria-label="Halaman hukum lainnya" className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-4 text-sm">
        <Link href="/privasi" className="text-brand-dark underline">
          Kebijakan Privasi
        </Link>
        <Link href="/syarat" className="text-brand-dark underline">
          Syarat &amp; Ketentuan
        </Link>
        <Link href="/refund" className="text-brand-dark underline">
          Kebijakan Refund
        </Link>
        <Link href="/faq" className="text-brand-dark underline">
          FAQ
        </Link>
        <Link href="/kontak" className="text-brand-dark underline">
          Kontak
        </Link>
      </nav>
    </main>
  );
}
