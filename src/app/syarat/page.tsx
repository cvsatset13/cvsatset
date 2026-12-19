import type { Metadata } from 'next';
import Link from 'next/link';
import HalamanLegal, { Bagian, TautanKontak } from '@/components/HalamanLegal';
import { PAKET, formatRupiah } from '@/lib/tipe';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan | CVSatSet',
  description: 'Syarat dan ketentuan penggunaan layanan CVSatSet.',
};

export default function SyaratPage() {
  return (
    <HalamanLegal judul="Syarat & Ketentuan" diperbarui="19 Desember 2026">
      <Bagian judul="1. Tentang layanan">
        <p>
          CVSatSet adalah situs untuk menyusun CV dan dokumen lamaran kerja. Pengguna mengisi data, memilih desain, melihat preview, lalu mengunduh hasilnya dalam format PDF atau gambar.
          Dengan memakai situs ini, kamu menyetujui syarat dan ketentuan di halaman ini.
        </p>
      </Bagian>

      <Bagian judul="2. Penggunaan layanan">
        <ul className="list-disc space-y-1 pl-5">
          <li>Tidak perlu membuat akun. Isi CV tersimpan di browser perangkatmu.</li>
          <li>Kamu bertanggung jawab atas kebenaran dan kelayakan isi CV yang kamu tulis. Jangan mencantumkan pengalaman, gelar, atau data yang bukan milikmu.</li>
          <li>Dilarang memakai layanan untuk tujuan melanggar hukum, mengganggu kinerja situs, atau mencoba mengakses sistem tanpa izin.</li>
          <li>Dilarang menyalin atau menjual ulang desain template dan isi situs ini.</li>
        </ul>
      </Bagian>

      <Bagian judul="3. Harga dan pembayaran">
        <ul className="list-disc space-y-1 pl-5">
          <li>Isi CV dan preview seluruh template gratis. ATS Minimal dapat diunduh tanpa watermark secara gratis.</li>
          <li>
            Produk berbayar: {PAKET.express.nama} ({formatRupiah(PAKET.express.harga)})
            {PAKET.siap_melamar.aktif && (
              <>
                {' '}
                dan {PAKET.siap_melamar.nama} ({formatRupiah(PAKET.siap_melamar.harga)})
              </>
            )}
            . Harga yang berlaku adalah yang tertera di halaman{' '}
            <Link href="/paket" className="font-semibold text-brand-dark underline">
              Daftar harga
            </Link>{' '}
            saat pesanan dibuat. Pembayaran sekali bayar, tanpa langganan.
          </li>
          <li>Pembayaran memakai QRIS dan diproses oleh penyedia pembayaran iPaymu. Nominal yang harus dibayar sama dengan harga paket yang tampil di layar.</li>
          <li>Kode QR dinamis hanya berlaku sekitar 5 menit. Bila habis, kamu dapat membuat QR baru dari pesanan yang sama. Pesanan berlaku 1 jam.</li>
          <li>Kami tidak menyimpan data kartu, rekening, atau akun e-wallet milikmu.</li>
        </ul>
      </Bagian>

      <Bagian judul="4. Akses dan unduhan">
        <p>
          Setelah pembayaran terverifikasi, kamu mendapat akses untuk merevisi dan mengunduh ulang tanpa biaya tambahan selama 7 hari. Akses terikat pada nomor referensi pesanan,
          jadi simpan nomor itu. Setelah masa akses berakhir, unduhan tanpa watermark memerlukan pesanan baru.
        </p>
      </Bagian>

      <Bagian judul="5. Refund">
        <p>
          Ketentuan pengembalian dana ada di{' '}
          <Link href="/refund" className="font-semibold text-brand-dark underline">
            Kebijakan Refund
          </Link>
          , yang menjadi bagian dari syarat dan ketentuan ini.
        </p>
      </Bagian>

      <Bagian judul="6. Hak atas konten">
        <p>
          Isi CV tetap milikmu. Desain template, tampilan, dan teks panduan di situs ini adalah milik CVSatSet. Contoh CV di situs bersifat fiktif. Kamu boleh memakai hasil unduhan untuk
          keperluan lamaran kerjamu sendiri.
        </p>
      </Bagian>

      <Bagian judul="7. Batasan tanggung jawab">
        <ul className="list-disc space-y-1 pl-5">
          <li>CVSatSet membantu menyusun CV yang rapi, tetapi tidak menjamin kamu dipanggil wawancara atau diterima bekerja.</li>
          <li>Layanan disediakan sebagaimana adanya. Kami berusaha menjaganya tetap berjalan, namun tidak menjamin tanpa gangguan, misalnya saat pemeliharaan atau gangguan penyedia pihak ketiga.</li>
          <li>Karena data CV tersimpan di browser, hilangnya data akibat membersihkan data browser atau berganti perangkat berada di luar tanggung jawab kami. Gunakan fitur cadangan di editor.</li>
          <li>Tanggung jawab kami atas suatu pesanan dibatasi sebesar nominal yang kamu bayarkan untuk pesanan itu.</li>
        </ul>
      </Bagian>

      <Bagian judul="8. Perubahan">
        <p>Kami dapat memperbarui syarat ini sewaktu-waktu. Tanggal pembaruan tertera di bagian atas halaman. Yang berlaku untuk pesananmu adalah versi pada saat pesanan dibuat.</p>
      </Bagian>

      <Bagian judul="9. Hukum yang berlaku dan kontak">
        <p>
          Syarat ini tunduk pada hukum Republik Indonesia. Pertanyaan tentang syarat ini dapat disampaikan lewat halaman{' '}
          <Link href="/kontak" className="font-semibold text-brand-dark underline">
            Kontak
          </Link>{' '}
          atau email <TautanKontak />. Data pribadi dijelaskan di{' '}
          <Link href="/privasi" className="font-semibold text-brand-dark underline">
            Kebijakan Privasi
          </Link>
          .
        </p>
      </Bagian>
    </HalamanLegal>
  );
}
