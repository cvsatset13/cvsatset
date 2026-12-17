// Kartu pembayaran QRIS manual: nomor referensi, batas waktu, gambar QRIS, dan nominal persis.
'use client';

import { useState } from 'react';
import { formatRupiah } from '@/lib/tipe';
import TombolSalin from './TombolSalin';

interface Props {
  orderId: string;
  total: number;
  kodeUnik: number;
  sisaMenit: number | null;
}

export default function KartuQris({ orderId, total, kodeUnik, sisaMenit }: Props) {
  const [qrisGagal, setQrisGagal] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 text-center">
      <p className="text-xs uppercase tracking-wide text-slate-500">Nomor referensi — simpan nomor ini</p>
      <p className="mt-1 break-all font-mono text-lg font-semibold">{orderId}</p>
      <TombolSalin teks={orderId} label="nomor referensi" className="mt-2" />
      {sisaMenit !== null && (
        <p className="mt-2 text-xs text-slate-500">
          Batas pembayaran: {sisaMenit >= 60 ? `${Math.floor(sisaMenit / 60)} jam ${sisaMenit % 60} menit lagi` : `${sisaMenit} menit lagi`}
        </p>
      )}

      <p className="mt-4 text-sm text-slate-600">Scan QRIS ini dengan aplikasi pembayaran apa pun (e-wallet atau m-banking):</p>
      {qrisGagal ? (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Gambar QRIS belum tersedia di server. Pemilik situs perlu menaruh file QRIS di public/qris-statis.png.
        </p>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/qris-statis.png"
            alt="QRIS pembayaran"
            onError={() => setQrisGagal(true)}
            className="mx-auto mt-3 w-64 max-w-full rounded-lg border border-slate-200"
          />
          <a href="/qris-statis.png" download="qris-cvsatset.png" className="mt-2 inline-block min-h-[44px] text-sm font-semibold text-brand underline">
            Simpan gambar QRIS ke HP
          </a>
        </>
      )}

      <p className="mt-2 text-sm font-semibold">Masukkan nominal tepat {formatRupiah(total)}</p>
      {/* Hanya angka, supaya bisa ditempel langsung ke kolom nominal aplikasi pembayaran. */}
      <TombolSalin teks={String(total)} label="nominal" className="mt-2" />
      {kodeUnik > 0 && (
        <p className="mt-2 text-xs text-slate-500">
          Sudah termasuk kode unik {formatRupiah(kodeUnik)}. Mohon jangan dibulatkan agar pembayaranmu terdeteksi.
        </p>
      )}
    </div>
  );
}
