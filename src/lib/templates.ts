import type { TemplateId } from './types';
import type { PaketId } from './tipe';
import { PROFIL, type ProfilId } from './profesi';

/**
 * Katalog template. Template = pilihan DESAIN visual; profil profesi (profesi.ts) = jenis isi.
 * Untuk menambah template baru: (1) tambahkan id di types.ts dan tipe.ts, (2) buat komponen di src/lib/pdf,
 * (3) daftarkan di dokumen.tsx, (4) tambahkan satu entri di DAFTAR di bawah, (5) tambahkan dataset contoh di
 * PETA (katalog-contoh.ts). Katalog, editor, validasi, dan preview mengikuti otomatis. Entri dengan status 'segera'
 * TIDAK ditampilkan sebagai fitur aktif.
 *
 * Nama tampilan, keterangan, dan bidang sasaran menggunakan bahasa Indonesia agar mudah dipilih pelamar lokal.
 * Id internal dipertahankan demi kompatibilitas CV yang pernah disimpan. Template ber-id ats* selalu berawalan "ATS".
 *
 * SARAN TEMPLATE: satu-satunya sumber adalah `template` di PROFIL (profesi.ts). Field `profil` di bawah TIDAK ditulis
 * tangan, tetapi diturunkan dari sana, sehingga dua daftar tidak bisa lagi berselisih.
 */

export type KategoriTemplate = 'ats' | 'office' | 'industri' | 'bisnis' | 'kesehatan-pendidikan' | 'pemula' | 'it-digital' | 'kreatif' | 'pemerintah';
export type KategoriHargaTemplate = 'free' | 'standard' | 'premium' | 'studio';

/**
 * Satu sumber harga katalog template.
 *
 * Untuk mengubah harga sebuah kategori, cukup ubah `harga` di bawah. Template
 * baru cukup diberi `kategoriHarga`; nilai harganya akan mengikuti otomatis.
 */
export const KATEGORI_HARGA_TEMPLATE: Record<
  KategoriHargaTemplate,
  { label: 'FREE' | 'STANDARD' | 'PREMIUM' | 'STUDIO'; nama: string; harga: number; keterangan: string }
> = {
  free: { label: 'FREE', nama: 'ATS Minimal', harga: 0, keterangan: 'ATS Minimal — gratis, tanpa watermark.' },
  standard: { label: 'STANDARD', nama: 'Profesional umum', harga: 5000, keterangan: 'Sekali bayar, membuka semua template Standard.' },
  premium: { label: 'PREMIUM', nama: 'Eksklusif', harga: 9900, keterangan: 'Template eksklusif, termasuk dalam paket Siap Melamar.' },
  studio: { label: 'STUDIO', nama: 'Kreatif & portofolio', harga: 14900, keterangan: 'Template kreatif dan portofolio.' },
};

export const KATEGORI: { id: 'semua' | KategoriTemplate; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'ats', label: 'Ramah ATS' },
  { id: 'office', label: 'Kantor & Profesional' },
  { id: 'industri', label: 'Industri & Teknis' },
  { id: 'bisnis', label: 'Bisnis & Layanan' },
  { id: 'kesehatan-pendidikan', label: 'Kesehatan & Pendidikan' },
  { id: 'pemula', label: 'Pemula' },
  { id: 'it-digital', label: 'IT & Digital' },
  { id: 'kreatif', label: 'Kreatif' },
  { id: 'pemerintah', label: 'Pemerintahan' },
];

export interface InfoTemplate {
  id: TemplateId;
  nama: string;
  /** Kelas produk dan sumber harga template. */
  kategoriHarga: KategoriHargaTemplate;
  /** Harga diturunkan dari KATEGORI_HARGA_TEMPLATE, tidak diisi berulang pada tiap template. */
  harga: number;
  /** Label ringkas gaya. */
  kategori: string;
  /** Satu kolom & tanpa elemen visual yang mengganggu = lebih disarankan untuk portal rekrutmen (ATS). */
  ramahAts: boolean;
  deskripsi: string;
  cocokUntuk: string;
  foto: 'tidak' | 'opsional';
  kolom: 1 | 2;
  kelompok: KategoriTemplate[];
  /** Profil profesi yang menyarankan desain ini. DITURUNKAN dari PROFIL[].template (profesi.ts); jangan diisi manual. */
  profil: ProfilId[];
  /** 'utama' = template di katalog; 'lama' = hanya untuk kompatibilitas CV tersimpan; 'segera' = belum aktif. */
  status: 'utama' | 'lama' | 'segera';
  /** Warna aksen untuk penanda di daftar. */
  warna: string;
}

const DAFTAR: Omit<InfoTemplate, 'profil' | 'harga'>[] = [
  {
    id: 'ats',
    nama: 'ATS Minimal',
    kategoriHarga: 'free',
    kategori: 'Satu kolom, monokrom',
    ramahAts: true,
    deskripsi: 'Monokrom, satu kolom, tipografi bersih. Paling aman untuk portal rekrutmen.',
    cocokUntuk: 'Lamaran lewat portal rekrutmen; semua profesi',
    foto: 'tidak',
    kolom: 1,
    kelompok: ['ats'],
    status: 'utama',
    warna: '#111111',
  },
  {
    id: 'ats-signature',
    nama: 'ATS Formal',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, nama serif besar',
    ramahAts: true,
    deskripsi: 'Satu kolom dengan nama serif besar, garis tegas, dan entri bernomor. Formal dan profesional.',
    cocokUntuk: 'Admin, keuangan, pendidikan, dan posisi formal',
    foto: 'tidak',
    kolom: 1,
    kelompok: ['ats'],
    status: 'utama',
    warna: '#a35d3d',
  },
  {
    id: 'it-digital',
    nama: 'IT & Digital',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, gaya pengembang',
    ramahAts: true,
    deskripsi:
      'Tampilan teks yang rapi untuk sistem ATS, dengan foto opsional yang dapat dimatikan sendiri. Jabatan, teknologi, pengalaman, dan proyek tersusun dalam satu alur profesional.',
    cocokUntuk: 'IT support, developer, data, jaringan, dan posisi teknologi',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['it-digital', 'ats'],
    status: 'utama',
    warna: '#4f46e5',
  },
  {
    id: 'office-admin',
    nama: 'Administrasi Kantor',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, kop surat kantor',
    ramahAts: false,
    deskripsi:
      'Kepala pita terang dengan garis aksen, entri bergaris samping, dan panel informasi di kanan untuk pendidikan, keterampilan, sertifikasi, dan bahasa. Menjadi satu kolom bila isi sedikit.',
    cocokUntuk: 'Admin, HR, customer service, dan pekerjaan kantor',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['office'],
    status: 'utama',
    warna: '#2b6a99',
  },
  {
    id: 'office-pro',
    nama: 'Eksekutif Profesional',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, sidebar navy',
    ramahAts: false,
    deskripsi: 'Sidebar navy dengan aksen emas dan foto bulat. Tampilan eksklusif dan elegan.',
    cocokUntuk: 'Supervisor, manajer, dan posisi senior kantor',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['office'],
    status: 'utama',
    warna: '#142b40',
  },
  {
    id: 'finance-accounting',
    nama: 'Keuangan & Akuntansi',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, gaya laporan keuangan',
    ramahAts: false,
    deskripsi:
      'Nama serif dengan garis ganda seperti kop laporan keuangan. Entri tampil sebagai baris buku besar dengan jabatan di kiri, periode di kanan, dan garis titik-titik di antaranya.',
    cocokUntuk: 'Akuntansi, keuangan, pajak, audit, dan administrasi keuangan',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['office'],
    status: 'utama',
    warna: '#1f4d3a',
  },
  {
    id: 'sales-impact',
    nama: 'Penjualan Berbasis Target',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, header dinamis',
    ramahAts: false,
    deskripsi: 'Header diagonal berani dan sorotan angka dari tulisanmu sendiri. Menonjolkan pencapaian dan pengalaman penjualan.',
    cocokUntuk: 'Sales, marketing, account executive',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['bisnis'],
    status: 'utama',
    warna: '#e4572e',
  },
  {
    id: 'service-studio',
    nama: 'Layanan & Hospitality',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, terakota dan krem',
    ramahAts: false,
    deskripsi: 'Terakota dan krem yang hangat dengan kartu proyek. Ramah dan mengundang.',
    cocokUntuk: 'Kasir, barista, retail, crew store, dan hospitality',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['bisnis'],
    status: 'utama',
    warna: '#a94f35',
  },
  {
    id: 'industrial-operator',
    nama: 'Operator Industri',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, tabel tegas',
    ramahAts: false,
    deskripsi: 'Tegas dan fungsional: panel kompetensi dan sertifikasi di atas, pengalaman dalam baris bertabel.',
    cocokUntuk: 'Operator produksi, QC, K3, dan teknisi pabrik',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['industri'],
    status: 'utama',
    warna: '#f2b705',
  },
  {
    id: 'logistics-transport',
    nama: 'Logistik & Transportasi',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, jalur linimasa',
    ramahAts: false,
    deskripsi: 'Lisensi dan sertifikasi tampil sebagai lencana, pengalaman dalam linimasa rute. Kolom samping di kanan.',
    cocokUntuk: 'Gudang, distribusi, driver, kurir, dan operasional',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['industri'],
    status: 'utama',
    warna: '#0f766e',
  },
  {
    id: 'engineering-technical',
    nama: 'Teknik & Engineering',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, gaya lembar spesifikasi',
    ramahAts: false,
    deskripsi: 'Label bagian di kolom kiri seperti lembar data teknis; proyek, peralatan, dan sertifikasi mendapat ruang utama.',
    cocokUntuk: 'Teknisi, engineer, dan maintenance',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['industri'],
    status: 'utama',
    warna: '#0e7490',
  },
  {
    id: 'education-professional',
    nama: 'Pendidik Profesional',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, masthead serif',
    ramahAts: false,
    deskripsi: 'Masthead serif di tengah, mata pelajaran dan metode mengajar tampil jelas, pendidikan dan sertifikasi berdampingan.',
    cocokUntuk: 'Guru, dosen, tutor, dan instruktur',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['kesehatan-pendidikan'],
    status: 'utama',
    warna: '#7a2e3a',
  },
  {
    id: 'healthcare-professional',
    nama: 'Tenaga Kesehatan',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, kartu teal',
    ramahAts: false,
    deskripsi: 'Bersih dan menenangkan. Pengalaman klinis di kiri, kompetensi dan sertifikasi profesi dalam kartu di kanan.',
    cocokUntuk: 'Perawat, bidan, apoteker, dan tenaga kesehatan',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['kesehatan-pendidikan'],
    status: 'utama',
    warna: '#0d9488',
  },
  {
    id: 'fresh-start',
    nama: 'Lulusan Baru',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, hijau krem',
    ramahAts: false,
    deskripsi: 'Menonjolkan pendidikan, organisasi, magang, dan proyek. Foto opsional.',
    cocokUntuk: 'Fresh graduate, magang, dan pelamar tanpa pengalaman formal',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['pemula'],
    status: 'utama',
    warna: '#244d40',
  },
  {
    id: 'government-bumn',
    nama: 'Pemerintahan & BUMN',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, formulir resmi',
    ramahAts: false,
    deskripsi:
      'Gaya daftar riwayat hidup resmi: pas foto 3x4, data pribadi dalam tabel berlabel, bagian bernomor Romawi, dan riwayat dalam tabel bergaris berkolom tahun, jabatan, dan uraian.',
    cocokUntuk: 'Lamaran CPNS, BUMN, instansi pemerintah, dan lembaga yang meminta format resmi',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['pemerintah'],
    status: 'utama',
    warna: '#b91c1c',
  },
  {
    id: 'creative-portfolio',
    nama: 'Portofolio Kreatif',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, gaya majalah',
    ramahAts: false,
    deskripsi:
      'Kertas krem dengan nama besar dua warna dan kartu proyek bernomor dalam grid. Pengalaman memakai tahun bertumpuk di atas jabatan, keahlian dalam pil bergaris.',
    cocokUntuk: 'Desainer, content creator, fotografer, videografer, dan pekerja kreatif dengan portofolio',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['kreatif'],
    status: 'utama',
    warna: '#be185d',
  },

  /* Id lama dipakai ulang sebagai desain bidang yang berbeda; kompatibilitas CV tersimpan tetap terjaga. */
  {
    id: 'creative',
    nama: 'Retail & Operasional Toko',
    kategoriHarga: 'standard',
    kategori: 'Satu kolom, hijau hangat',
    ramahAts: false,
    deskripsi: 'Header hijau hangat dengan ringkasan jelas, cocok untuk menampilkan transaksi, stok, shift, dan layanan pelanggan tanpa terasa seperti CV kreatif.',
    cocokUntuk: 'Kasir, pramuniaga, crew store, penjaga toko, dan operasional retail',
    foto: 'opsional',
    kolom: 1,
    kelompok: ['bisnis'],
    status: 'utama',
    warna: '#065f46',
  },
  {
    id: 'elegan',
    nama: 'HR & Rekrutmen',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, linimasa profesional',
    ramahAts: false,
    deskripsi: 'Dua kolom dengan linimasa pengalaman yang rapi; memberi ruang pada keahlian administrasi SDM, rekrutmen, payroll, dan pelatihan.',
    cocokUntuk: 'HR, rekrutmen, personalia, payroll, dan talent acquisition',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['office'],
    status: 'utama',
    warna: '#6d28d9',
  },
  {
    id: 'creative-folio',
    nama: 'Digital Marketing & Konten',
    kategoriHarga: 'standard',
    kategori: 'Dua kolom, portofolio kampanye',
    ramahAts: false,
    deskripsi: 'Header gelap kontras dan kartu proyek untuk menonjolkan kampanye, kanal, konten, dan hasil kerja yang dapat dibuktikan.',
    cocokUntuk: 'Digital marketer, social media specialist, content creator, dan copywriter',
    foto: 'opsional',
    kolom: 2,
    kelompok: ['kreatif', 'bisnis'],
    status: 'utama',
    warna: '#f97316',
  },
];

/** Katalog lengkap. `profil` diturunkan dari saran di profesi.ts (satu sumber kebenaran). */
export const TEMPLATES: InfoTemplate[] = DAFTAR.map((t) => ({
  ...t,
  harga: KATEGORI_HARGA_TEMPLATE[t.kategoriHarga].harga,
  profil: PROFIL.filter((p) => p.template.includes(t.id)).map((p) => p.id),
}));

/** Template yang boleh dipilih/dirender. Entri berstatus 'segera' tidak termasuk. */
export const TEMPLATE_AKTIF: InfoTemplate[] = TEMPLATES.filter((t) => t.status !== 'segera');
export const TEMPLATE_UTAMA: InfoTemplate[] = TEMPLATES.filter((t) => t.status === 'utama');
export const TEMPLATE_LAMA: InfoTemplate[] = TEMPLATES.filter((t) => t.status === 'lama');
export const ID_TEMPLATE_AKTIF: TemplateId[] = TEMPLATE_AKTIF.map((t) => t.id);

/**
 * Id template lama yang desainnya sudah diganti. CV tersimpan, cadangan, dan data lama yang masih memakai id ini
 * dipetakan ke desain penggantinya, bukan diam-diam berubah menjadi ATS.
 *   modern        (Corporate Blue)  -> office-admin (Office & Administration)
 *   ats-editorial (ATS Editorial)   -> it-digital   (IT & Digital Professional)
 */
export const ALIAS_TEMPLATE_LAMA: Record<string, TemplateId> = {
  modern: 'office-admin',
  'ats-editorial': 'it-digital',
};

/** Ganti id lama dengan penggantinya; nilai lain dikembalikan apa adanya (validasi dilakukan pemanggil). */
export function normalisasiIdTemplate(v: unknown): unknown {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(ALIAS_TEMPLATE_LAMA, v) ? ALIAS_TEMPLATE_LAMA[v] : v;
}

export function templateSah(v: unknown): v is TemplateId {
  return typeof v === 'string' && (ID_TEMPLATE_AKTIF as string[]).includes(v);
}

export function infoTemplate(id: TemplateId): InfoTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

/** Label karakteristik untuk kartu katalog: jumlah kolom, dukungan foto, ATS. */
export function labelTemplate(t: InfoTemplate): string[] {
  return [t.kolom === 1 ? '1 kolom' : '2 kolom', t.foto === 'opsional' ? 'Foto opsional' : 'Tanpa foto', ...(t.ramahAts ? ['Ramah ATS'] : [])];
}

/** Apakah template dapat dipakai dan diunduh tanpa pembelian. */
export function templateGratis(t: Pick<InfoTemplate, 'harga'>): boolean {
  return t.harga === 0;
}

/**
 * Apakah paket yang dimiliki (kosong = belum membeli) membuka template ini tanpa watermark.
 * FREE selalu terbuka, STANDARD terbuka dengan paket apa pun, selebihnya butuh paket Siap Melamar ke atas.
 */
export function bolehPakaiTemplate(t: Pick<InfoTemplate, 'harga' | 'kategoriHarga'>, paket: PaketId | string | null | undefined): boolean {
  if (templateGratis(t)) return true;
  if (!paket) return false;
  if (t.kategoriHarga === 'standard') return true;
  return paket === 'siap_melamar' || paket === 'profesional';
}

/** Template yang direkomendasikan untuk satu profil profesi (urut prioritas). Pengguna tetap bebas memilih yang lain. */
export function rekomendasiTemplate(profil: ProfilId | string | null | undefined): TemplateId[] {
  const p = PROFIL.find((x) => x.id === profil);
  if (!p) return [];
  return p.template.filter((id) => TEMPLATE_AKTIF.some((t) => t.id === id));
}
