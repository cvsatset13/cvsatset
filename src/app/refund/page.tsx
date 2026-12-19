import type { Metadata } from 'next';
import Link from 'next/link';
import HalamanLegal, { Bagian, TautanKontak } from '@/components/HalamanLegal';

export const metadata: Metadata = {
  title: 'Kebijakan Refund | CVSatSet',
  description: 'Kapan dan bagaimana pembayaran di CVSatSet dapat dikembalikan.',
};

export default function RefundPage() {
  return (
    <HalamanLegal judul="Kebijakan Refund" diperbarui="19 Desember 2026">
      <Bagian judul="Ringkasan">
        <p>
          CVSatSet menjual produk digital (akses template, unduhan CV, dan dokumen lamaran) yang bisa dipakai begitu pembayaran terverifikasi. Karena itu, pembayaran tidak
          dapat dikembalikan hanya karena berubah pikiran. Namun kamu berhak atas pengembalian dana bila ada masalah dari sisi kami atau sistem pembayaran, seperti dijelaskan di bawah.
        </p>
        <p>Sebelum membayar, kamu bisa melihat preview semua template secara gratis (dengan watermark) dan memakai ATS Minimal tanpa bayar, supaya pilihanmu sudah mantap.</p>
      </Bagian>

      <Bagian judul="Pembayaran yang dapat dikembalikan">
        <ul className="list-disc space-y-1 pl-5">
          <li>Pembayaran berhasil (dana terdebit), tetapi akses tidak aktif dan tidak dapat kami perbaiki.</li>
          <li>Pembayaran ganda untuk pesanan yang sama. Kelebihannya dikembalikan.</li>
          <li>Dana terdebit tetapi pesanan berstatus gagal atau kedaluwarsa, dan pembayaran itu tidak dapat kami cocokkan ke pesanan.</li>
          <li>Kendala teknis dari sistem kami yang membuat CV tidak dapat diunduh, dan tidak dapat kami selesaikan setelah kamu melapor.</li>
        </ul>
        <p>Pada kasus di atas, nominal yang kamu bayarkan dikembalikan penuh.</p>
      </Bagian>

      <Bagian judul="Pembayaran yang tidak dapat dikembalikan">
        <ul className="list-disc space-y-1 pl-5">
          <li>CV atau dokumen sudah berhasil diunduh dan dapat dibuka dengan baik.</li>
          <li>Berubah pikiran, atau salah memilih template. Preview dan ATS Minimal tersedia gratis sebelum membayar.</li>
          <li>Kesalahan pada data yang kamu isi sendiri. Data dapat diperbaiki dan diunduh ulang tanpa biaya selama masa akses (7 hari).</li>
          <li>Masa akses 7 hari sudah berakhir.</li>
          <li>Lamaran tidak berbuah panggilan atau penerimaan kerja. CVSatSet membantu menyusun CV, bukan menjamin hasil seleksi.</li>
        </ul>
      </Bagian>

      <Bagian judul="Cara mengajukan">
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            Hubungi kami lewat halaman{' '}
            <Link href="/kontak" className="font-semibold text-brand-dark underline">
              Kontak
            </Link>{' '}
            (atau email <TautanKontak />) dalam 7 hari sejak tanggal pembayaran.
          </li>
          <li>
            Sertakan nomor referensi pesanan (<span className="font-mono">CVS-XXXXX-XXXXX-XXXXX-XXXXX</span>), tangkapan layar bukti pembayaran, dan alasan pengajuan.
          </li>
          <li>Kami memeriksa pesanan dan membalas dalam 3 hari kerja. Kami mungkin meminta informasi tambahan.</li>
        </ol>
      </Bagian>

      <Bagian judul="Proses pengembalian dana">
        <p>
          Bila pengajuan disetujui, dana dikembalikan dalam 7 hari kerja ke rekening atau e-wallet yang kamu tunjukkan pada bukti pembayaran. Lama sampainya dana dapat berbeda
          tergantung bank atau penyedia e-wallet. Kami memberi kabar setelah dana dikirim.
        </p>
      </Bagian>

      <Bagian judul="Perubahan kebijakan">
        <p>Kebijakan ini dapat diperbarui sewaktu-waktu. Yang berlaku adalah versi pada saat pesanan dibuat. Pertanyaan lain? Lihat <Link href="/faq" className="font-semibold text-brand-dark underline">FAQ</Link>.</p>
      </Bagian>
    </HalamanLegal>
  );
}
