import type { Metadata } from 'next';
import Link from 'next/link';
import HalamanLegal, { Bagian, TautanKontak } from '@/components/HalamanLegal';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi | CVSatSet',
  description: 'Data apa yang disimpan CVSatSet, untuk apa, dan bagaimana kamu mengendalikannya.',
};

export default function PrivasiPage() {
  return (
    <HalamanLegal judul="Kebijakan Privasi" diperbarui="29 Desember 2026">
      <Bagian judul="Ringkasan">
        <p>CVSatSet tidak memakai akun. Isi CV-mu tersimpan di browser perangkatmu, bukan di server kami.</p>
      </Bagian>

      <Bagian judul="Data yang kami proses">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <span className="font-semibold">Isi CV</span> (nama, kontak, pengalaman, dan sebagainya): disimpan di browser. Saat preview atau unduhan dibuat, isinya dikirim ke server kami hanya
            untuk dijadikan PDF atau gambar, lalu tidak disimpan.
          </li>
          <li>
            <span className="font-semibold">Data pesanan</span>: nomor referensi pesanan, paket, nominal, status pembayaran, waktu, dan (untuk pembayaran manual) catatan nama pengirim yang kamu isi sendiri.
            Isi CV tidak termasuk.
          </li>
          <li>
            <span className="font-semibold">Analitik anonim</span>: nama peristiwa, misalnya &quot;membuka halaman&quot;, dan label sumber kunjungan dari tautan yang kamu buka (misalnya
            &quot;tiktok&quot;). Label itu disimpan di browsermu dan dipakai paling lama 7 hari. Tanpa isi CV dan tanpa data pribadi.
          </li>
          <li>
            <span className="font-semibold">Data teknis</span> seperti alamat IP dicatat sementara oleh server untuk keamanan dan pembatasan penyalahgunaan.
          </li>
        </ul>
        <p>Kami tidak meminta nama, email, atau nomor telepon kamu untuk membayar, dan tidak menyimpan data kartu, rekening, atau akun e-wallet.</p>
      </Bagian>

      <Bagian judul="Pihak ketiga">
        <ul className="list-disc space-y-1 pl-5">
          <li>iPaymu memproses pembayaran QRIS dan mengirim kami status transaksi. Penanganan data pembayaran tunduk pada kebijakan iPaymu.</li>
          <li>Penyedia basis data menyimpan data pesanan kami.</li>
          <li>Penyedia hosting menjalankan situs ini.</li>
        </ul>
        <p>Kami tidak menjual data pribadi.</p>
      </Bagian>

      <Bagian judul="Pilihan dan hakmu">
        <ul className="list-disc space-y-1 pl-5">
          <li>Hapus isi CV kapan saja dengan membersihkan data situs ini di browser.</li>
          <li>Gunakan &quot;Simpan cadangan&quot; di editor bila ingin memindahkan CV ke perangkat lain.</li>
          <li>
            Ingin data pesananmu diperiksa atau dihapus? Hubungi kami dengan nomor referensi pesanan. Data transaksi yang wajib kami simpan untuk pembukuan atau penyelesaian sengketa dapat tetap
            disimpan sesuai kebutuhan itu.
          </li>
        </ul>
      </Bagian>

      <Bagian judul="Kontak dan perubahan">
        <p>
          Pertanyaan soal privasi: <TautanKontak /> atau halaman{' '}
          <Link href="/kontak" className="font-semibold text-brand-dark underline">
            Kontak
          </Link>
          . Kebijakan ini dapat diperbarui, dan tanggal pembaruan tertera di bagian atas halaman.
        </p>
      </Bagian>
    </HalamanLegal>
  );
}
