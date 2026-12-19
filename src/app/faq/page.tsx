import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import HalamanLegal, { Bagian, TautanKontak } from '@/components/HalamanLegal';
import { PAKET, formatRupiah } from '@/lib/tipe';

export const metadata: Metadata = {
  title: 'FAQ | CVSatSet',
  description: 'Jawaban atas pertanyaan yang sering muncul tentang CVSatSet: harga, pembayaran, akses, dan data.',
};

interface Butir {
  t: string;
  j: ReactNode;
}

const UMUM: Butir[] = [
  {
    t: 'Apa yang gratis dan apa yang berbayar?',
    j: 'Mengisi CV, memilih desain, dan melihat preview seluruh template gratis. ATS Minimal dapat digunakan dan diunduh tanpa watermark. Template Standard dipreview dengan watermark, lalu dibuka dengan sekali bayar.',
  },
  { t: 'Perlu membuat akun?', j: 'Tidak. Tidak ada akun dan tidak ada langganan.' },
  {
    t: 'Desain mana yang aman untuk portal lowongan (ATS)?',
    j: 'Pilih desain berlabel "Ramah ATS": satu kolom, tanpa foto dan hiasan yang mengganggu. Desain dua kolom lebih cocok dikirim lewat WhatsApp atau email.',
  },
  {
    t: 'Apakah CV dari sini menjamin saya diterima kerja?',
    j: 'Tidak. CVSatSet membantu menyusun CV yang rapi dan jelas. Keputusan tetap ada pada perekrut.',
  },
];

const PEMBAYARAN: Butir[] = [
  {
    t: 'Berapa harganya?',
    j: (
      <>
        {PAKET.express.nama} {formatRupiah(PAKET.express.harga)}
        {PAKET.siap_melamar.aktif && (
          <>
            , {PAKET.siap_melamar.nama} {formatRupiah(PAKET.siap_melamar.harga)}
          </>
        )}
        . Sekali bayar, tanpa langganan, dan tanpa biaya tambahan dari kami. Daftar lengkapnya ada di{' '}
        <Link href="/paket" className="font-semibold text-brand-dark underline">
          halaman harga
        </Link>
        .
      </>
    ),
  },
  {
    t: 'Bayar lewat apa?',
    j: 'Lewat QRIS. Scan kode QR dengan aplikasi bank atau e-wallet apa pun yang mendukung QRIS. Pembayaran diproses oleh iPaymu.',
  },
  {
    t: 'Berapa lama kode QR berlaku?',
    j: 'Sekitar 5 menit. Bila habis, tekan "Buat QR baru" di halaman pembayaran tanpa perlu mengulang pesanan. Pesanan sendiri berlaku 1 jam.',
  },
  {
    t: 'Saya sudah bayar tetapi belum aktif. Bagaimana?',
    j: (
      <>
        Tunggu satu sampai dua menit lalu muat ulang halaman pembayaran. Bila masih belum aktif, hubungi kami lewat{' '}
        <Link href="/kontak" className="font-semibold text-brand-dark underline">
          halaman Kontak
        </Link>{' '}
        dengan nomor referensi pesanan dan bukti pembayaran. Kami akan memeriksa dan mengaktifkannya secara manual.
      </>
    ),
  },
  {
    t: 'Bisakah pembayaran dikembalikan?',
    j: (
      <>
        Bisa untuk kasus tertentu, misalnya pembayaran ganda atau akses yang tidak aktif. Rinciannya di{' '}
        <Link href="/refund" className="font-semibold text-brand-dark underline">
          Kebijakan Refund
        </Link>
        .
      </>
    ),
  },
];

const AKSES: Butir[] = [
  {
    t: 'Berapa lama akses setelah membayar?',
    j: 'Selama 7 hari sejak pembayaran terverifikasi, kamu dapat merevisi CV dan mengunduh ulang tanpa biaya tambahan.',
  },
  {
    t: 'Nomor referensi pesanan hilang, bagaimana?',
    j: 'Nomor referensi (format CVS-XXXXX-XXXXX-XXXXX-XXXXX) berfungsi sebagai bukti pembelian, jadi simpan baik-baik. Masukkan nomor itu di halaman unduh untuk memulihkan akses. Bila nomornya hilang, hubungi kami dengan bukti pembayaran.',
  },
  {
    t: 'Data tidak pindah ke HP lain?',
    j: 'Benar, karena data hanya tersimpan di browser ini. Gunakan "Simpan cadangan" di editor untuk memindahkan CV ke perangkat lain.',
  },
];

const DATA: Butir[] = [
  {
    t: 'Bagaimana data CV saya diperlakukan?',
    j: (
      <>
        Isi CV tersimpan di browser perangkatmu. Saat preview atau unduhan dibuat, isinya dikirim ke server kami hanya untuk dijadikan PDF, lalu tidak disimpan. Selengkapnya di{' '}
        <Link href="/privasi" className="font-semibold text-brand-dark underline">
          Kebijakan Privasi
        </Link>
        .
      </>
    ),
  },
  {
    t: 'Apakah kalian menyimpan data kartu atau e-wallet saya?',
    j: 'Tidak. Pembayaran diproses oleh iPaymu, dan kami hanya menerima status transaksinya.',
  },
];

function Daftar({ butir }: { butir: Butir[] }) {
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {butir.map((b) => (
        <details key={b.t} className="group">
          <summary className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left font-medium text-navy-900 marker:content-none hover:bg-brand-soft/60">
            {b.t}
            <span aria-hidden="true" className="text-slate-500 group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="px-4 pb-4 text-sm leading-relaxed text-slate-600">{b.j}</p>
        </details>
      ))}
    </div>
  );
}

export default function FaqPage() {
  return (
    <HalamanLegal judul="Pertanyaan yang Sering Diajukan" diperbarui="19 Desember 2026">
      <Bagian judul="Umum">
        <Daftar butir={UMUM} />
      </Bagian>
      <Bagian judul="Harga dan pembayaran">
        <Daftar butir={PEMBAYARAN} />
      </Bagian>
      <Bagian judul="Akses dan unduhan">
        <Daftar butir={AKSES} />
      </Bagian>
      <Bagian judul="Data dan privasi">
        <Daftar butir={DATA} />
      </Bagian>
      <Bagian judul="Pertanyaanmu belum terjawab?">
        <p>
          Hubungi kami lewat{' '}
          <Link href="/kontak" className="font-semibold text-brand-dark underline">
            halaman Kontak
          </Link>{' '}
          atau email <TautanKontak />.
        </p>
      </Bagian>
    </HalamanLegal>
  );
}
