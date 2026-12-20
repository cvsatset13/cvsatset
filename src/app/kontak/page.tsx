import type { Metadata } from 'next';
import Link from 'next/link';
import HalamanLegal, { Bagian, TautanKontak } from '@/components/HalamanLegal';
import { KONTAK_WA } from '@/lib/kontak';

export const metadata: Metadata = {
  title: 'Kontak | CVSatSet',
  description: 'Hubungi CVSatSet untuk pertanyaan, kendala pembayaran, atau pengajuan refund.',
};

// Nomor WhatsApp dari src/lib/kontak.ts (env NEXT_PUBLIC_WA_ADMIN bila diisi, bila tidak memakai nomor bawaan).
const WA = KONTAK_WA;

export default function KontakPage() {
  return (
    <HalamanLegal judul="Kontak" diperbarui="19 Desember 2026">
      <Bagian judul="Hubungi kami">
        <p>Ada pertanyaan, kendala pembayaran, atau ingin mengajukan refund? Hubungi kami lewat salah satu jalur berikut.</p>
        <ul className="space-y-2">
          <li>
            <span className="font-semibold text-navy-900">Email: </span>
            <TautanKontak />
          </li>
          {WA && (
            <li>
              <span className="font-semibold text-navy-900">WhatsApp: </span>
              <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-dark underline">
                +{WA}
              </a>
            </li>
          )}
        </ul>
        <p>Kami membalas pada hari kerja, biasanya dalam 1×24 jam.</p>
      </Bagian>

      <Bagian judul="Agar cepat ditangani, sertakan">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Nomor referensi pesanan (format <span className="font-mono">CVS-XXXXX-XXXXX-XXXXX-XXXXX</span>) yang tampil di halaman pembayaran.
          </li>
          <li>Tangkapan layar bukti pembayaran, bila pertanyaanmu soal pembayaran.</li>
          <li>Penjelasan singkat kendalamu dan perangkat yang dipakai (HP atau komputer, serta browsernya).</li>
        </ul>
        <p>Jangan mengirim kata sandi atau kode OTP dari aplikasi bank atau e-wallet. Kami tidak pernah memintanya.</p>
      </Bagian>

      <Bagian judul="Sebelum menghubungi">
        <p>
          Jawaban untuk pertanyaan yang paling sering muncul ada di{' '}
          <Link href="/faq" className="font-semibold text-brand-dark underline">
            halaman FAQ
          </Link>
          . Ketentuan pengembalian dana ada di{' '}
          <Link href="/refund" className="font-semibold text-brand-dark underline">
            Kebijakan Refund
          </Link>
          .
        </p>
      </Bagian>
    </HalamanLegal>
  );
}
