// Kartu pembayaran QRIS DINAMIS (iPaymu): QR dengan nominal terkunci, hitung mundur 5 menit, dan tombol QR baru.
// Pesanan berlaku 1 jam, tetapi tiap QR hanya hidup 5 menit; QR baru = transaksi iPaymu baru untuk pesanan yang sama.
// QR digambar di browser dari isi QRIS (library qrcode); CSP img-src sudah mengizinkan data:.
'use client';

import { useEffect, useState } from 'react';
import { formatRupiah } from '@/lib/tipe';
import TombolSalin from './TombolSalin';
import { tautanWa } from './KonfirmasiBayar';

// Bentuk data `bayar` dari API (lihat infoBayarPublik di src/lib/qrisPesanan.ts).
export interface BayarDinamis {
  metode: string;
  percobaan: number;
  maksPercobaan: number;
  qr: string | null;
  url: string | null;
  qrKedaluwarsa: string | null;
}

interface Props {
  orderId: string;
  total: number;
  bayar: BayarDinamis | null;
  /** Sisa menit batas pesanan (1 jam), bukan batas QR. */
  sisaMenit: number | null;
  membuatQr: boolean;
  galat: string;
  onQrBaru: () => void;
}

function mmss(detik: number): string {
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function KartuQrisDinamis({ orderId, total, bayar, sisaMenit, membuatQr, galat, onQrBaru }: Props) {
  const [gambar, setGambar] = useState('');
  const [gambarGagal, setGambarGagal] = useState(false);
  const [sisaDetik, setSisaDetik] = useState<number | null>(null);

  const qr = bayar?.qr ?? null;
  const habisIso = bayar?.qrKedaluwarsa ?? null;
  const tautan = bayar?.url && /^https:\/\//i.test(bayar.url) ? bayar.url : null;

  // Gambar QR dibuat ulang tiap isi QR berganti (QR baru).
  useEffect(() => {
    let batal = false;
    setGambar('');
    setGambarGagal(false);
    if (!qr) return;
    (async () => {
      try {
        const QRCode = (await import('qrcode')).default;
        const url = await QRCode.toDataURL(qr, { errorCorrectionLevel: 'M', margin: 2, width: 512 });
        if (!batal) setGambar(url);
      } catch {
        if (!batal) setGambarGagal(true);
      }
    })();
    return () => {
      batal = true;
    };
  }, [qr]);

  // Hitung mundur per detik untuk QR yang sedang tampil.
  useEffect(() => {
    if (!habisIso) {
      setSisaDetik(null);
      return;
    }
    const batas = new Date(habisIso).getTime();
    const hitung = () => setSisaDetik(Number.isFinite(batas) ? Math.max(0, Math.ceil((batas - Date.now()) / 1000)) : 0);
    hitung();
    const t = setInterval(hitung, 1000);
    return () => clearInterval(t);
  }, [habisIso]);

  const habis = sisaDetik !== null && sisaDetik <= 0;
  const perluQrBaru = !bayar || (!qr && !tautan) || habis;
  const batasQr = !!bayar && bayar.percobaan >= bayar.maksPercobaan;
  const wa = tautanWa(orderId, total);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 text-center">
      <p className="text-xs uppercase tracking-wide text-slate-500">Nomor referensi — simpan nomor ini</p>
      <p className="mt-1 break-all font-mono text-lg font-semibold">{orderId}</p>
      <TombolSalin teks={orderId} label="nomor referensi" className="mt-2" />

      <p className="mt-4 text-sm text-slate-600">Scan QRIS ini dengan e-wallet atau m-banking apa pun. Nominal sudah terkunci, tidak perlu mengetik.</p>
      <p className="mt-1 text-lg font-bold text-navy-900">{formatRupiah(total)}</p>

      {qr && (
        <div className="relative mx-auto mt-3 w-64 max-w-full">
          {gambar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={gambar}
              alt="QR pembayaran QRIS"
              className={`w-full rounded-lg border border-slate-200 bg-white ${habis ? 'opacity-20' : ''}`}
            />
          ) : gambarGagal ? (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              QR gagal ditampilkan. Muat ulang halaman ini.
            </p>
          ) : (
            <div className="aspect-square w-full animate-pulse rounded-lg bg-slate-100" aria-label="Menyiapkan QR" />
          )}
          {habis && gambar && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow">QR sudah kedaluwarsa</span>
            </div>
          )}
        </div>
      )}

      {sisaDetik !== null && !habis && (
        <p className="mt-2 text-sm text-slate-600">
          QR berlaku <span className="font-mono font-semibold text-navy-900">{mmss(sisaDetik)}</span> lagi
        </p>
      )}

      {gambar && !habis && (
        <>
          <a
            href={gambar}
            download="qris-cvsatset.png"
            className="mt-2 inline-block min-h-[44px] text-sm font-semibold text-brand underline"
          >
            Simpan gambar QR ke HP
          </a>
          <p className="mt-1 text-xs text-slate-500">
            Bayar dari HP yang sama? Simpan gambar QR, lalu di e-wallet atau m-banking pilih scan QR dari galeri.
          </p>
        </>
      )}

      {tautan && !habis && (
        <a
          href={tautan}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block min-h-[44px] rounded-lg border border-brand px-4 py-2.5 text-sm font-semibold text-brand hover:bg-brand-soft"
        >
          Buka halaman pembayaran
        </a>
      )}

      {perluQrBaru && !batasQr && (
        <button
          type="button"
          onClick={onQrBaru}
          disabled={membuatQr}
          className="mt-3 min-h-[48px] w-full rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {membuatQr ? 'Membuat QR…' : 'Buat QR baru'}
        </button>
      )}
      {batasQr && perluQrBaru && (
        <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Batas pembuatan QR untuk pesanan ini tercapai. Jika sudah terlanjur membayar, hubungi pemilik situs dengan nomor referensi di atas.
        </p>
      )}
      {galat && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {galat}
        </p>
      )}

      {sisaMenit !== null && (
        <p className="mt-3 text-xs text-slate-500">
          Batas pesanan: {sisaMenit >= 60 ? `${Math.floor(sisaMenit / 60)} jam ${sisaMenit % 60} menit lagi` : `${sisaMenit} menit lagi`}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500">
        Setelah membayar, tidak perlu menekan apa pun: halaman ini lanjut sendiri begitu pembayaran terkonfirmasi. Kamu juga bisa menutupnya dan kembali nanti.
      </p>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block min-h-[44px] rounded-lg border border-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          Belum aktif? Kirim bukti lewat WhatsApp
        </a>
      )}
    </div>
  );
}
