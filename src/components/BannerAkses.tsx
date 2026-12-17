// Banner status akses: sisa masa akses setelah bayar, atau pesanan yang masih menunggu verifikasi.
// Hak dibaca dari data lokal; pesanan tersimpan dicek ke server satu kali. Keputusan akses tetap ada di server.
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { HakAkses, hapusPesanan, muatHak, muatPesanan, sisaHariAkses } from '@/lib/penyimpanan';
import { aktifkanPesanan } from '@/lib/aktivasiKlien';

type Kondisi =
  | { jenis: 'tidak-ada' }
  | { jenis: 'aktif'; sisa: number | null; paket: string }
  | { jenis: 'berakhir' }
  | { jenis: 'menunggu'; id: string; paket: string };

// Hak yang masih berlaku menang atas pesanan. Pesanan tersimpan baru ditampilkan setelah statusnya dicek ke server
// (supaya pesanan gagal/kedaluwarsa tidak menempel selamanya).
function hitung(hak: HakAkses | null): Kondisi {
  if (!hak) return { jenis: 'tidak-ada' };
  const sisa = sisaHariAkses(hak);
  if (sisa === 0) return { jenis: 'berakhir' };
  return { jenis: 'aktif', sisa, paket: hak.paket };
}

interface Props {
  hak?: HakAkses | null;
  className?: string;
  // Dipanggil bila pesanan tersimpan ternyata sudah disetujui dan hak akses baru berhasil diaktifkan otomatis.
  onAktif?: (hak: HakAkses) => void;
}

export default function BannerAkses({ hak: hakProp, className = '', onAktif }: Props) {
  const [kondisi, setKondisi] = useState<Kondisi>({ jenis: 'tidak-ada' });

  useEffect(() => {
    const hak = hakProp !== undefined ? hakProp : muatHak();
    setKondisi(hitung(hak));

    // Hak masih berlaku: tidak perlu memeriksa pesanan.
    if (hak && sisaHariAkses(hak) !== 0) return;
    const pesanan = muatPesanan();
    if (!pesanan) return;

    let batal = false;
    (async () => {
      try {
        const res = await fetch(`/api/pembayaran?id=${encodeURIComponent(pesanan.id)}`, { cache: 'no-store' });
        if (batal) return;
        if (!res.ok) {
          hapusPesanan();
          return;
        }
        const d = await res.json();
        if (batal) return;
        if (d.status === 'menunggu') {
          setKondisi({ jenis: 'menunggu', id: pesanan.id, paket: pesanan.paket });
        } else if (d.status === 'berhasil') {
          // Admin sudah menyetujui saat pengguna tidak membuka halaman bayar: aktifkan sekarang.
          const hasil = await aktifkanPesanan(pesanan.id);
          if (batal) return;
          if (hasil === 'ok') {
            const baru = muatHak();
            setKondisi(hitung(baru));
            if (baru && onAktif) onAktif(baru);
          } else if (hasil === 'berakhir') {
            hapusPesanan();
          }
        } else {
          // gagal / kedaluwarsa / dibatalkan: pesanan tidak bisa dilanjutkan lagi.
          hapusPesanan();
        }
      } catch {
        // Jaringan buruk: tampilkan sebagai menunggu supaya pengguna tetap bisa melanjutkan, status dicek lagi di halaman bayar.
        if (!batal) setKondisi({ jenis: 'menunggu', id: pesanan.id, paket: pesanan.paket });
      }
    })();
    return () => {
      batal = true;
    };
    // onAktif sengaja tidak jadi dependensi: pemeriksaan hanya perlu berjalan sekali per hak.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hakProp]);

  if (kondisi.jenis === 'tidak-ada') return null;

  if (kondisi.jenis === 'berakhir') {
    return (
      <div role="status" className={`rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 ${className}`}>
        <p className="font-semibold">Masa akses unduh sudah berakhir.</p>
        <p className="mt-1 text-xs">
          Data CV-mu tetap aman di perangkat ini.{' '}
          <Link href="/paket" className="font-semibold underline">
            Buat pesanan baru
          </Link>{' '}
          bila masih perlu mengunduh.
        </p>
      </div>
    );
  }

  if (kondisi.jenis === 'menunggu') {
    return (
      <div role="status" className={`rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 ${className}`}>
        <p className="font-semibold">Ada pesanan yang belum selesai.</p>
        <p className="mt-1 text-xs">
          Nomor referensi <span className="font-mono">{kondisi.id}</span>.{' '}
          <Link href={`/bayar?paket=${encodeURIComponent(kondisi.paket || 'express')}`} className="font-semibold text-brand underline">
            Lanjutkan pembayaran
          </Link>
        </p>
      </div>
    );
  }

  // Aktif. Hak lama tanpa batas waktu tidak perlu banner.
  if (kondisi.sisa === null) return null;
  const hampirHabis = kondisi.sisa <= 2;
  return (
    <div
      role="status"
      className={`rounded-xl border p-3 text-sm ${hampirHabis ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-brand bg-brand-soft text-slate-700'} ${className}`}
    >
      <p className="font-semibold">
        Akses aktif — {kondisi.sisa === 1 ? 'tinggal 1 hari lagi' : `${kondisi.sisa} hari lagi`}.
      </p>
      <p className="mt-1 text-xs">
        {hampirHabis
          ? 'Selesaikan revisi dan unduh dokumenmu sebelum masa akses habis.'
          : 'Revisi dan unduh ulang tanpa biaya tambahan selama masa akses.'}
      </p>
    </div>
  );
}
