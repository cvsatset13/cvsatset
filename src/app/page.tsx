// Landing page. Statis (server component); hanya contoh hasil dan pelacak kunjungan yang berjalan di browser.
// Angka (harga, jumlah desain, jumlah profesi) diambil dari kode sumbernya supaya tidak pernah berselisih dengan aplikasi.
import Link from 'next/link';
import ContohHasil from '@/components/ContohHasil';
import IlustrasiMerek from '@/components/IlustrasiMerek';
import Logo from '@/components/Logo';
import { BarMulaiMobile, LacakKunjungan, TautanMulai } from '@/components/LacakLanding';
import { PAKET, formatRupiah } from '@/lib/tipe';
import { KATEGORI_HARGA_TEMPLATE, TEMPLATE_AKTIF, type KategoriHargaTemplate } from '@/lib/templates';
import { PROFIL } from '@/lib/profesi';

const LUANG = 'mx-auto w-full max-w-5xl px-4 sm:px-6';
const tombolUtama =
  'inline-flex min-h-[52px] items-center justify-center rounded-xl bg-brand px-7 text-base font-semibold text-white shadow-sm transition hover:bg-brand-dark hover:shadow-md focus-visible:outline-none';
const tombolSekunder =
  'inline-flex min-h-[52px] items-center justify-center rounded-xl border border-slate-200 bg-white px-7 text-base font-semibold text-navy-900 shadow-sm transition hover:border-brand-300 hover:bg-brand-soft hover:shadow-md focus-visible:outline-none';
// Di HP, "Lihat hasil CV-nya" cukup berupa tautan teks supaya tidak bersaing dengan tombol utama.
const tautanLihat =
  'inline-flex min-h-[44px] items-center justify-center text-sm font-semibold text-brand-dark underline underline-offset-4 sm:min-h-[52px] sm:rounded-xl sm:border sm:border-slate-200 sm:bg-white sm:px-7 sm:text-base sm:text-navy-900 sm:no-underline sm:shadow-sm sm:transition sm:hover:border-brand-300 sm:hover:bg-brand-soft sm:hover:shadow-md focus-visible:outline-none';
const kartu = 'rounded-2xl border border-slate-200/90 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.05)]';
const labelBagian = 'text-xs font-bold uppercase tracking-[0.16em] text-brand-dark';
// Tingkat tanpa template (mis. premium/studio saat ini) tidak ditampilkan; muncul otomatis begitu ada isinya.
const URUTAN_HARGA = (['free', 'standard', 'premium', 'studio'] as KategoriHargaTemplate[]).filter((id) =>
  TEMPLATE_AKTIF.some((t) => t.kategoriHarga === id)
);

const LANGKAH = [
  { judul: 'Pilih posisi yang kamu lamar', isi: 'Admin, kasir, barista, teknisi, guru, dan lainnya. Pilihanmu menentukan saran isi dan desain yang cocok.' },
  { judul: 'Isi data dengan panduan', isi: 'Setiap bagian ada petunjuk menulis dan kerangka kalimat. Kamu cukup mengganti tanda [ ] dengan hal yang memang kamu alami.' },
  { judul: 'Lihat hasilnya langsung', isi: 'Preview berupa dokumen A4 asli, bukan gambar ilustrasi. Ganti desain kapan saja tanpa mengetik ulang.' },
  { judul: 'Pilih template dan unduh', isi: 'Lihat preview seluruh template terlebih dahulu. ATS Minimal dapat digunakan dan diunduh gratis tanpa watermark.' },
];

const KEUNGGULAN = [
  { judul: 'Tahu harus menulis apa', isi: `Ada saran ringkasan, keterampilan, dan contoh poin untuk ${PROFIL.length} jenis posisi. Belum punya pengalaman kerja? Ada jalur khusus yang menonjolkan sekolah, organisasi, dan proyek.` },
  { judul: 'Tidak mengarang pengalaman', isi: 'Semua saran berupa kerangka yang harus kamu isi sendiri. Data contoh selalu ditandai dan tidak ikut terunduh.' },
  { judul: `${TEMPLATE_AKTIF.length} pilihan desain`, isi: 'Dari satu kolom polos yang aman untuk portal rekrutmen, sampai desain dua kolom yang lebih berkarakter. Tiap desain diberi label jujur, termasuk mana yang ramah ATS.' },
  { judul: 'Nyaman dikerjakan dari HP', isi: 'Isian besar, langkah per langkah, simpan otomatis di perangkatmu, dan ketuk teks di preview untuk langsung mengeditnya.' },
];

const FAQ = [
  {
    t: 'Apa yang gratis dan apa yang berbayar?',
    j: 'Mengisi CV, memilih desain, dan melihat preview seluruh template selalu tersedia. ATS Minimal berlabel FREE (Rp0) dapat digunakan dan diunduh tanpa watermark. Harga template lain terlihat jelas di katalog.',
  },
  {
    t: 'Bisa melihat hasil sebelum memilih template?',
    j: 'Bisa. Semua template memiliki preview penuh menggunakan data contoh. Saat mengisi CV, desain dapat diganti tanpa mengetik ulang data.',
  },
  { t: 'Perlu membuat akun?', j: 'Tidak. Tidak ada akun dan tidak ada langganan.' },
  {
    t: 'Bagaimana data CV saya diperlakukan?',
    j: 'Isi CV tersimpan di browser perangkatmu, bukan di akun. Saat preview atau unduhan dibuat, isi CV dikirim ke server kami hanya untuk dijadikan PDF, lalu tidak disimpan. Analitik kami anonim: hanya mencatat nama peristiwa (misalnya "membuka halaman"), tanpa isi CV. Untuk pembayaran, kami menyimpan nomor referensi pesanan dan catatan nama pengirim yang kamu isi sendiri. Isi CV tidak termasuk.',
  },
  {
    t: 'Data tidak pindah ke HP lain?',
    j: 'Benar, karena data hanya di browser ini. Gunakan "Simpan cadangan" di editor untuk memindahkan CV ke perangkat lain.',
  },
  {
    t: 'Desain mana yang aman untuk portal lowongan (ATS)?',
    j: 'Pilih desain berlabel "Ramah ATS": satu kolom, tanpa foto dan hiasan yang mengganggu. Desain dua kolom lebih cocok dikirim lewat WhatsApp atau email.',
  },
  {
    t: 'Apakah CV dari sini menjamin saya diterima kerja?',
    j: 'Tidak. CVSatSet membantu menyusun CV yang rapi dan jelas. Keputusan tetap ada pada perekrut.',
  },
];

export default function Beranda() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#dbeafe_0,_transparent_27%),linear-gradient(180deg,_#f8fbff_0%,_#f6f9fe_42%,_#edf4ff_100%)]">
      <LacakKunjungan />

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_0_rgba(15,23,42,0.03)] backdrop-blur">
        <div className={`${LUANG} flex items-center justify-between gap-3 py-3`}>
          <Logo className="h-8 sm:h-9" />
          <div className="flex items-center gap-2 sm:gap-4">
            <a href="#paket" className="hidden rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-soft hover:text-brand-dark sm:inline">
              Harga
            </a>
            <TautanMulai href="/buat" className="hidden min-h-[44px] items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark hover:shadow-md md:inline-flex">
              Buat CV gratis
            </TautanMulai>
          </div>
        </div>
      </header>

      <main className="pb-20 md:pb-0">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[linear-gradient(180deg,_rgba(255,255,255,0.78),_rgba(234,242,255,0.3))]" />
          <div className={`${LUANG} relative grid items-center gap-7 py-9 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12`}>
            <div>
              <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide text-brand-dark shadow-sm ring-1 ring-brand-100">
                CV untuk lamaran kerja, langsung dari HP
              </p>
              <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-5xl">
                Bikin CV yang jelas dan rapi, <span className="text-brand">tanpa bingung menulisnya.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Pilih posisi yang kamu lamar, pakai panduan sesuai kebutuhanmu, lalu lihat hasil A4-nya saat itu juga. Isi dan preview gratis; ATS Minimal juga dapat diunduh tanpa watermark.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <TautanMulai href="/buat" className={tombolUtama} utama>
                  Buat CV gratis sekarang
                </TautanMulai>
                <a href="#contoh" className={tautanLihat}>
                  Lihat hasil CV-nya
                </a>
              </div>
              <ul className="mt-6 grid gap-2 text-sm text-slate-700 sm:flex sm:flex-wrap sm:gap-2">
                <li className="flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 shadow-sm"><span className="font-bold text-brand">✓</span> Tanpa akun</li>
                <li className="flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 shadow-sm"><span className="font-bold text-brand">✓</span> Isi & preview gratis</li>
                <li className="flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 shadow-sm"><span className="font-bold text-brand">✓</span> ATS Minimal gratis</li>
              </ul>
            </div>
            <IlustrasiMerek />
          </div>
        </section>

        {/* CARA KERJA */}
        <section className={`${LUANG} py-12 sm:py-16`} aria-labelledby="judul-cara">
          <p className={labelBagian}>Mulai tanpa ragu</p>
          <h2 id="judul-cara" className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Cara kerjanya
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Tidak perlu memulai dari halaman kosong. Kami memandu isi CV, sementara kamu tetap memegang kendali atas ceritamu.</p>
          <ol className="mt-7 grid gap-3 sm:grid-cols-2 sm:gap-4">
            {LANGKAH.map((l, i) => (
              <li key={l.judul} className={`${kartu} flex gap-4 p-4 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_12px_30px_rgba(10,102,245,0.1)] sm:p-5`}>
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-navy-900">{l.judul}</h3>
                  <p className="mt-1 text-sm text-slate-600">{l.isi}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* CONTOH HASIL */}
        <section id="contoh" className="scroll-mt-20 border-y border-brand-100 bg-white/75 py-14 sm:py-20" aria-labelledby="judul-contoh">
          <div className={LUANG}>
            <div className="mx-auto max-w-2xl text-center">
              <p className={labelBagian}>Lihat hasilnya</p>
              <h2 id="judul-contoh" className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                Pilih template CV yang sudah teruji.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">Geser untuk membandingkan gaya, lalu pilih desain yang paling terasa tepat untuk lamaranmu.</p>
            </div>
            <div className="mt-7">
              <ContohHasil />
            </div>
          </div>
        </section>

        {/* KEUNGGULAN */}
        <section className={`${LUANG} py-12 sm:py-16`} aria-labelledby="judul-unggul">
          <p className={labelBagian}>Dibuat untukmu</p>
          <h2 id="judul-unggul" className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Dibuat untuk pelamar yang baru mulai
          </h2>
          <dl className="mt-7 grid gap-4 sm:grid-cols-2 sm:gap-5">
            {KEUNGGULAN.map((k) => (
              <div key={k.judul} className={`${kartu} p-5 transition hover:border-brand-200 hover:shadow-[0_12px_30px_rgba(10,102,245,0.08)]`}>
                <dt className="flex items-center gap-3 font-semibold text-navy-900"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark">✓</span>{k.judul}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-600">{k.isi}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* HARGA TEMPLATE: informasi saja. Pilihan desain dilakukan satu kali di editor atau dari galeri contoh. */}
        <section id="paket" className="scroll-mt-20 border-y border-brand-100 bg-white/75 py-12 sm:py-16" aria-labelledby="judul-paket">
          <div className={LUANG}>
            <p className={labelBagian}>Sederhana dan transparan</p>
            <h2 id="judul-paket" className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Harga template
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Isi CV dan preview selalu gratis. ATS Minimal gratis tanpa watermark; template Standard dipreview dengan watermark, lalu dibuka dengan sekali bayar lewat QRIS (aktif setelah diverifikasi admin).</p>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {URUTAN_HARGA.map((id) => {
                const kategori = KATEGORI_HARGA_TEMPLATE[id];
                return (
                <article
                  key={id}
                  className={`relative flex flex-col overflow-hidden rounded-2xl border p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 ${id === 'free' ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-white'}`}
                >
                  <span className="w-fit rounded-full bg-navy-900 px-2.5 py-1 text-xs font-bold tracking-wide text-white">{kategori.label}</span>
                  <h3 className="mt-3 font-semibold text-navy-900">{kategori.nama}</h3>
                  <p className="mt-2 text-2xl font-extrabold text-navy-900">{formatRupiah(kategori.harga)}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{kategori.keterangan}</p>
                </article>
                );
              })}
              {PAKET.siap_melamar.aktif && (
                <article className="relative flex flex-col overflow-hidden rounded-2xl border border-brand-300 bg-brand-soft p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5">
                  <span className="w-fit rounded-full bg-brand px-2.5 py-1 text-xs font-bold tracking-wide text-white">PAKET LENGKAP</span>
                  <h3 className="mt-3 font-semibold text-navy-900">{PAKET.siap_melamar.nama}</h3>
                  <p className="mt-2 text-2xl font-extrabold text-navy-900">{formatRupiah(PAKET.siap_melamar.harga)}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">CV plus surat lamaran, isi email lamaran, dan contoh kalimat. Semuanya disusun dari data CV-mu.</p>
                </article>
              )}
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <TautanMulai href="/buat" className={tombolUtama} utama>
                Coba gratis dulu
              </TautanMulai>
              <Link href="/paket" className={tombolSekunder}>
                Lihat harga &amp; beli
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className={`${LUANG} py-12 sm:py-16`} aria-labelledby="judul-faq">
          <p className={labelBagian}>Biar makin yakin</p>
          <h2 id="judul-faq" className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Pertanyaan yang sering muncul
          </h2>
          <div className={`mt-7 divide-y divide-slate-200 ${kartu} overflow-hidden`}>
            {FAQ.map((f) => (
              <details key={f.t} className="group">
                <summary className="flex min-h-[58px] cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left font-medium text-navy-900 marker:content-none transition hover:bg-brand-soft/60">
                  {f.t}
                  <span aria-hidden="true" className="text-slate-500 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-4 pb-4 text-sm text-slate-600">{f.j}</p>
              </details>
            ))}
          </div>
        </section>

        {/* PENUTUP */}
        <section className="pb-4 pt-2 sm:pb-6">
          <div className={`${LUANG} overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-dark py-12 text-center shadow-[0_16px_40px_rgba(1,27,83,0.25)] sm:py-16`}>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-100">Mulai kapan saja</p>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Siap menyusun CV-mu?</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-200">Mulai gratis dan pilih template yang paling sesuai dengan lamaranmu.</p>
            <TautanMulai href="/buat" className={`${tombolUtama} mt-6`} utama>
              Mulai buat CV gratis
            </TautanMulai>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 pb-24 pt-10 md:pb-8">
        <div className={`${LUANG} grid gap-8 md:grid-cols-[1.35fr_0.65fr_0.8fr]`}>
          <div>
            <Logo className="h-8" />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Bantu kamu menyusun CV yang jelas, rapi, dan siap dikirim—tanpa perlu membuat akun.
            </p>
            <p className="mt-3 max-w-sm rounded-lg bg-brand-soft px-3 py-2 text-xs leading-relaxed text-brand-dark">
              Isi CV tersimpan di browser perangkatmu. Data dikirim hanya saat preview atau unduhan dibuat.
            </p>
          </div>

          <nav aria-label="Navigasi footer">
            <h2 className="text-sm font-bold text-navy-900">Jelajahi</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/buat" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Buat CV gratis</Link></li>
              <li><Link href="/#contoh" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Lihat contoh CV</Link></li>
              <li><Link href="/paket" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Daftar harga template</Link></li>
              <li><Link href="/faq" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">FAQ</Link></li>
              <li><Link href="/refund" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Kebijakan refund</Link></li>
              <li><Link href="/syarat" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Syarat &amp; ketentuan</Link></li>
              <li><Link href="/privasi" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Kebijakan privasi</Link></li>
              <li><Link href="/kontak" className="rounded text-slate-600 transition hover:text-brand-dark hover:underline">Kontak</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-bold text-navy-900">Yang perlu diketahui</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
              <li>Isi dan preview seluruh template dapat digunakan gratis.</li>
              <li>ATS Minimal dapat diunduh tanpa watermark.</li>
              <li>Contoh di situs ini bersifat fiktif.</li>
            </ul>
          </div>
        </div>
        <div className={`${LUANG} mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500`}>
          <p>© {new Date().getFullYear()} CVSatSet. Dibuat untuk membantu proses lamaran kerja.</p>
        </div>
      </footer>

      <BarMulaiMobile />
    </div>
  );
}
