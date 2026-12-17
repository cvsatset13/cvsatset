// Konfirmasi "sudah bayar" untuk pembayaran manual + jalur cadangan lewat WhatsApp bila verifikasi lama.
// Nomor WhatsApp admin dibaca dari NEXT_PUBLIC_WA_ADMIN (format internasional tanpa +, mis. 6281234567890).
// Bila tidak diisi, tombol WhatsApp tidak ditampilkan.
'use client';

import { formatRupiah } from '@/lib/tipe';

interface Props {
  orderId: string;
  total: number;
  catatan: string;
  terkirim: boolean;
  onUbah: (v: string) => void;
  onKirim: () => void;
}

export function tautanWa(orderId: string, total: number): string | null {
  const nomor = (process.env.NEXT_PUBLIC_WA_ADMIN || '').replace(/\D/g, '');
  if (nomor.length < 8) return null;
  const teks = `Halo admin CVSatSet, saya sudah membayar. Nomor referensi: ${orderId}. Nominal: ${formatRupiah(total)}. Mohon diverifikasi.`;
  return `https://wa.me/${nomor}?text=${encodeURIComponent(teks)}`;
}

export default function KonfirmasiBayar({ orderId, total, catatan, terkirim, onUbah, onKirim }: Props) {
  const wa = tautanWa(orderId, total);
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-left">
      <label className="block text-xs font-medium text-slate-600">
        Sudah membayar? Tulis nama pengirim / nama e-wallet (agar admin mudah mencocokkan)
        <input
          value={catatan}
          onChange={(e) => onUbah(e.target.value)}
          maxLength={120}
          placeholder="mis. Rina K. / DANA 0812…89"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 sm:text-sm"
        />
      </label>
      <button
        onClick={onKirim}
        disabled={!catatan.trim() || terkirim}
        className="mt-2 min-h-[44px] w-full rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white disabled:opacity-50"
      >
        {terkirim ? 'Catatan terkirim ✓' : 'Saya sudah bayar'}
      </button>
      <p className="mt-2 text-xs text-slate-500">
        Pembayaran baru aktif setelah admin memverifikasi mutasi. Halaman ini memeriksa status otomatis — kamu juga bisa menutupnya dan kembali nanti;
        pesanan ini akan dilanjutkan.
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
