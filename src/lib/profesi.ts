// Profil profesi: menentukan rekomendasi isi, urutan bagian, dan template yang cocok.
// Profil BUKAN template. Satu profil bisa memakai banyak desain, dan pengguna bebas memilih desain apa pun.
// Semua saran hanya contoh yang dapat diedit. Tanda [ ] berarti pengguna harus mengisi dengan fakta miliknya sendiri.
// File ini tidak boleh mengimpor cv-utils (menghindari impor melingkar).
import type { BagianKunci, TemplateId } from './types';

export type ProfilId =
  | 'admin'
  | 'akuntansi'
  | 'hr'
  | 'sales'
  | 'cs'
  | 'kasir'
  | 'barista'
  | 'produksi'
  | 'gudang'
  | 'driver'
  | 'teknisi'
  | 'fresh'
  | 'guru'
  | 'kesehatan'
  | 'it'
  | 'kreatif';

export type BagianUtamaKunci = 'pengalaman' | 'magang' | 'organisasi' | 'proyek' | 'pendidikan' | 'sertifikasi';

export interface ProfilProfesi {
  id: ProfilId;
  label: string;
  /** Contoh posisi target yang bisa diketik pengguna. */
  posisiContoh: string;
  /** Urutan bagian kolom utama yang disarankan untuk profesi ini. */
  urutan: BagianUtamaKunci[];
  /** Template yang paling cocok (urut prioritas). Pengguna tetap bebas memilih yang lain. */
  template: TemplateId[];
  /** Kerangka ringkasan; bagian [ ] wajib diisi pengguna. */
  ringkasan: string;
  /** Kandidat keterampilan. Pengguna hanya memilih yang benar-benar dikuasai. */
  keterampilan: string[];
  /** Contoh tanggung jawab umum, ditulis sebagai kerangka. Edit sesuai kenyataan. */
  tanggungJawab: string[];
  /** Contoh deskripsi pengalaman dengan [ ] untuk fakta yang harus diisi. */
  contohButir: string[];
  /** Kata kunci pencarian profesi (untuk menyaring daftar). */
  kata: string[];
}

const U_KERJA: BagianUtamaKunci[] = ['pengalaman', 'magang', 'pendidikan', 'sertifikasi', 'proyek', 'organisasi'];

export const PROFIL: ProfilProfesi[] = [
  {
    id: 'admin',
    label: 'Admin & General Affairs',
    posisiContoh: 'Admin Staff',
    urutan: U_KERJA,
    template: ['ats', 'office-admin', 'office-pro', 'ats-signature', 'government-bumn'],
    ringkasan:
      'Staf administrasi dengan pengalaman di [bidang atau tempat kerja]. Terbiasa mengelola dokumen, input data, dan korespondensi kantor dengan teliti. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Microsoft Excel', 'Microsoft Word', 'Input data', 'Pengarsipan dokumen', 'Surat-menyurat', 'Google Workspace', 'Penjadwalan', 'Pengelolaan inventaris kantor'],
    tanggungJawab: [
      'Mengelola surat masuk, surat keluar, dan arsip dokumen',
      'Menginput dan merapikan data ke sistem atau spreadsheet',
      'Menyiapkan laporan rutin untuk atasan',
      'Mengatur jadwal rapat dan kebutuhan perjalanan dinas',
      'Mengelola persediaan alat tulis dan kebutuhan kantor',
    ],
    contohButir: [
      'Mengelola surat masuk dan keluar serta mengarsipkan dokumen [jenis dokumen].',
      'Menginput data [jenis data] ke [sistem atau Excel] setiap [frekuensi].',
      'Menyiapkan laporan [jenis laporan] untuk [atasan atau divisi].',
    ],
    kata: ['admin', 'administrasi', 'ga', 'general affairs', 'staf', 'perkantoran', 'sekretaris'],
  },
  {
    id: 'akuntansi',
    label: 'Accounting & Finance',
    posisiContoh: 'Staff Accounting',
    urutan: U_KERJA,
    template: ['finance-accounting', 'office-pro', 'ats-signature', 'ats', 'office-admin', 'government-bumn'],
    ringkasan:
      'Staf akuntansi dengan pengalaman di [bidang atau tempat kerja]. Terbiasa mencatat transaksi, rekonsiliasi, dan menyusun laporan keuangan dengan teliti. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Pencatatan jurnal', 'Rekonsiliasi bank', 'Laporan keuangan', 'Microsoft Excel', 'Perpajakan dasar', 'Software akuntansi [nama software]', 'Akuntansi hutang dan piutang'],
    tanggungJawab: [
      'Mencatat transaksi harian ke dalam jurnal',
      'Melakukan rekonsiliasi bank',
      'Menyusun laporan keuangan periodik',
      'Memeriksa kelengkapan bukti transaksi',
      'Membantu penyiapan data pajak',
    ],
    contohButir: [
      'Mencatat transaksi [jenis transaksi] dan memeriksa kelengkapan bukti pendukung.',
      'Menyusun rekonsiliasi bank [periode] dan menindaklanjuti selisih yang ditemukan.',
      'Membantu menyiapkan laporan keuangan [periode] untuk [atasan atau divisi].',
    ],
    kata: ['akuntansi', 'accounting', 'finance', 'keuangan', 'pajak', 'kasir besar', 'bookkeeper'],
  },
  {
    id: 'hr',
    label: 'HR & Recruitment',
    posisiContoh: 'HR Staff',
    urutan: U_KERJA,
    template: ['elegan', 'office-admin', 'office-pro', 'ats', 'ats-signature'],
    ringkasan:
      'Staf HR dengan pengalaman di [bidang HR yang dikerjakan]. Terbiasa mengelola data karyawan dan berkomunikasi dengan kandidat dan karyawan. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Administrasi kepegawaian', 'Penyaringan CV', 'Wawancara awal', 'Pengelolaan absensi', 'Penyusunan kontrak kerja', 'Microsoft Excel', 'Komunikasi'],
    tanggungJawab: [
      'Menyaring CV dan menjadwalkan wawancara kandidat',
      'Mengelola data dan dokumen karyawan',
      'Merekap absensi, cuti, dan lembur',
      'Menyiapkan dokumen onboarding karyawan baru',
      'Membantu administrasi BPJS dan penggajian',
    ],
    contohButir: [
      'Menyaring CV dan menjadwalkan wawancara untuk posisi [jenis posisi].',
      'Merekap absensi dan lembur karyawan [periode] untuk keperluan penggajian.',
      'Menyiapkan dokumen onboarding dan mengelola berkas karyawan baru.',
    ],
    kata: ['hr', 'hrd', 'recruitment', 'rekrutmen', 'personalia', 'kepegawaian'],
  },
  {
    id: 'sales',
    label: 'Sales & Marketing',
    posisiContoh: 'Sales Executive',
    urutan: ['pengalaman', 'proyek', 'magang', 'sertifikasi', 'pendidikan', 'organisasi'],
    template: ['sales-impact', 'creative-folio', 'office-admin', 'ats', 'service-studio'],
    ringkasan:
      'Sales dengan pengalaman di [produk atau industri yang dijual]. Terbiasa menjangkau pelanggan, menyampaikan penawaran, dan menjaga hubungan jangka panjang. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Penjualan langsung', 'Negosiasi', 'Presentasi produk', 'Follow-up pelanggan', 'Pencatatan CRM', 'Pengetahuan produk', 'Komunikasi'],
    tanggungJawab: [
      'Menjangkau calon pelanggan dan menawarkan produk',
      'Membuat penawaran dan menindaklanjuti pelanggan',
      'Menjaga hubungan dengan pelanggan yang sudah ada',
      'Mencatat penjualan dan prospek harian',
      'Melaporkan hasil penjualan kepada atasan',
    ],
    contohButir: [
      'Menawarkan [produk atau layanan] kepada [jenis pelanggan] dan menindaklanjuti penawaran.',
      'Mencapai penjualan [angka] dalam [periode] (isi hanya jika angkanya nyata).',
      'Menjaga hubungan dengan [jumlah atau jenis] pelanggan tetap.',
    ],
    kata: ['sales', 'marketing', 'penjualan', 'pemasaran', 'bisnis', 'account executive', 'canvassing'],
  },
  {
    id: 'cs',
    label: 'Customer Service',
    posisiContoh: 'Customer Service',
    urutan: U_KERJA,
    template: ['service-studio', 'office-admin', 'ats', 'office-pro', 'elegan'],
    ringkasan:
      'Customer service dengan pengalaman melayani pelanggan melalui [telepon, chat, atau tatap muka]. Sabar, komunikatif, dan terbiasa menyelesaikan keluhan dengan baik. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Komunikasi', 'Penanganan keluhan', 'Layanan via chat dan telepon', 'Pencatatan tiket', 'Pengetahuan produk', 'Microsoft Excel dasar', 'Empati'],
    tanggungJawab: [
      'Menjawab pertanyaan pelanggan melalui [kanal layanan]',
      'Menangani dan menindaklanjuti keluhan pelanggan',
      'Mencatat kasus dan tindak lanjutnya',
      'Menyampaikan informasi produk dan promo',
      'Meneruskan masalah ke tim terkait',
    ],
    contohButir: [
      'Melayani pelanggan melalui [telepon, chat, atau email] dan mencatat setiap permintaan.',
      'Menindaklanjuti keluhan [jenis keluhan] sampai selesai bersama tim [tim terkait].',
      'Menjelaskan informasi [produk atau layanan] dengan bahasa yang mudah dipahami.',
    ],
    kata: ['customer service', 'cs', 'layanan pelanggan', 'call center', 'helpdesk', 'front office', 'resepsionis'],
  },
  {
    id: 'kasir',
    label: 'Kasir & Retail',
    posisiContoh: 'Kasir',
    urutan: U_KERJA,
    template: ['creative', 'service-studio', 'office-admin', 'ats', 'fresh-start'],
    ringkasan:
      'Kasir dengan pengalaman di [jenis toko atau retail]. Teliti dalam menghitung uang dan terbiasa melayani pelanggan dengan ramah. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Mesin kasir (POS)', 'Perhitungan uang', 'Pelayanan pelanggan', 'Penataan produk', 'Pengecekan stok', 'Penanganan retur', 'Microsoft Excel dasar'],
    tanggungJawab: [
      'Melayani transaksi pelanggan di kasir',
      'Memeriksa kas awal dan akhir shift',
      'Menata produk di rak dan etalase',
      'Membantu pengecekan stok barang',
      'Menangani retur dan pertanyaan pelanggan',
    ],
    contohButir: [
      'Melayani transaksi pelanggan di kasir pada setiap shift [jam kerja].',
      'Mencocokkan kas awal dan akhir shift dengan catatan penjualan.',
      'Membantu menata produk dan mengecek stok di [area toko].',
    ],
    kata: ['kasir', 'retail', 'toko', 'minimarket', 'crew store', 'pramuniaga', 'spg'],
  },
  {
    id: 'barista',
    label: 'Barista & Hospitality',
    posisiContoh: 'Barista',
    urutan: U_KERJA,
    template: ['service-studio', 'office-admin', 'ats', 'fresh-start'],
    ringkasan:
      'Barista dengan pengalaman di [coffee shop atau restoran]. Terbiasa menyajikan minuman sesuai standar, menjaga kebersihan area kerja, dan melayani tamu dengan ramah. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Ekstraksi espresso', 'Manual brew', 'Latte art dasar', 'Kebersihan area bar', 'Pelayanan tamu', 'Kerja cepat saat ramai', 'Pengecekan stok bahan'],
    tanggungJawab: [
      'Menyiapkan minuman sesuai standar resep',
      'Menjaga kebersihan mesin dan area bar',
      'Melayani dan merekomendasikan menu kepada tamu',
      'Membantu pengecekan stok bahan',
      'Bekerja sama dengan tim saat jam sibuk',
    ],
    contohButir: [
      'Menyiapkan menu [jenis minuman] sesuai standar racikan [nama tempat].',
      'Menjaga kebersihan mesin espresso, grinder, dan area bar setiap shift.',
      'Melayani tamu dan membantu merekomendasikan menu.',
    ],
    kata: ['barista', 'hospitality', 'waiter', 'pelayan', 'restoran', 'cafe', 'kafe', 'hotel', 'housekeeping', 'f&b'],
  },
  {
    id: 'produksi',
    label: 'Operator Produksi & QC',
    posisiContoh: 'Operator Produksi',
    urutan: ['pengalaman', 'sertifikasi', 'magang', 'pendidikan', 'proyek', 'organisasi'],
    template: ['industrial-operator', 'ats', 'office-admin', 'ats-signature'],
    ringkasan:
      'Operator produksi dengan pengalaman di [jenis pabrik atau produk]. Terbiasa mengoperasikan [jenis mesin], menjaga kualitas hasil, dan mematuhi aturan K3. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Pengoperasian mesin [jenis mesin]', 'Pemeriksaan kualitas (QC)', 'Kepatuhan K3', '5R / 5S', 'Membaca instruksi kerja', 'Pencatatan hasil produksi', 'Kerja shift'],
    tanggungJawab: [
      'Mengoperasikan mesin sesuai instruksi kerja',
      'Memeriksa kualitas hasil produksi',
      'Mencatat hasil produksi dan produk reject',
      'Menjaga kebersihan area kerja (5R)',
      'Menerapkan aturan keselamatan kerja (K3)',
    ],
    contohButir: [
      'Mengoperasikan [jenis mesin] sesuai instruksi kerja dan target [target produksi].',
      'Memeriksa kualitas [jenis produk] dan memisahkan produk yang tidak sesuai standar.',
      'Mencatat hasil produksi per shift dan menerapkan aturan K3 di area kerja.',
    ],
    kata: ['operator', 'produksi', 'pabrik', 'qc', 'quality control', 'manufaktur', 'mesin', 'k3', 'maintenance'],
  },
  {
    id: 'gudang',
    label: 'Warehouse & Logistik',
    posisiContoh: 'Staff Gudang',
    urutan: ['pengalaman', 'sertifikasi', 'magang', 'pendidikan', 'proyek', 'organisasi'],
    template: ['logistics-transport', 'industrial-operator', 'ats', 'office-admin'],
    ringkasan:
      'Staf gudang dengan pengalaman di [jenis gudang atau barang]. Terbiasa menerima, menyimpan, dan menyiapkan barang dengan pencatatan yang rapi. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Penerimaan barang', 'Pencatatan stok', 'Picking dan packing', 'Stock opname', 'Pengoperasian [forklift atau hand pallet]', 'Surat jalan', 'Microsoft Excel dasar'],
    tanggungJawab: [
      'Menerima dan memeriksa barang masuk',
      'Menyimpan barang sesuai lokasi',
      'Menyiapkan dan mengemas pesanan (picking dan packing)',
      'Mencatat stok dan ikut stock opname',
      'Menyusun dokumen surat jalan',
    ],
    contohButir: [
      'Menerima dan memeriksa barang masuk sesuai dokumen [jenis dokumen].',
      'Menyiapkan pesanan dan mencatat stok keluar di [sistem atau Excel].',
      'Ikut stock opname [periode] dan melaporkan selisih stok.',
    ],
    kata: ['gudang', 'warehouse', 'logistik', 'distribusi', 'stock', 'inventory', 'packing', 'forklift'],
  },
  {
    id: 'driver',
    label: 'Driver & Kurir',
    posisiContoh: 'Driver',
    urutan: ['pengalaman', 'sertifikasi', 'magang', 'pendidikan', 'proyek', 'organisasi'],
    template: ['logistics-transport', 'industrial-operator', 'ats', 'service-studio'],
    ringkasan:
      'Driver dengan pengalaman mengemudikan [jenis kendaraan] untuk [jenis pengiriman atau perusahaan]. Memahami rute, disiplin waktu, dan menjaga keselamatan serta kondisi barang. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Mengemudi [jenis kendaraan]', 'Pengetahuan rute [wilayah]', 'Disiplin waktu', 'Perawatan kendaraan dasar', 'Pengiriman barang', 'Pencatatan pengiriman', 'Aplikasi navigasi'],
    tanggungJawab: [
      'Mengantar barang atau penumpang sesuai jadwal',
      'Memeriksa kondisi kendaraan sebelum berangkat',
      'Memastikan barang sampai dengan aman',
      'Mencatat pengiriman dan bukti serah terima',
      'Menjaga kebersihan dan perawatan kendaraan',
    ],
    contohButir: [
      'Mengemudikan [jenis kendaraan] untuk pengiriman di wilayah [wilayah].',
      'Memeriksa kondisi kendaraan sebelum berangkat dan melaporkan kerusakan.',
      'Memastikan barang tiba sesuai jadwal dan mencatat bukti serah terima.',
    ],
    kata: ['driver', 'sopir', 'kurir', 'pengemudi', 'ekspedisi', 'delivery', 'ojek', 'pengiriman'],
  },
  {
    id: 'teknisi',
    label: 'Teknisi & Engineering',
    posisiContoh: 'Teknisi',
    urutan: ['pengalaman', 'proyek', 'sertifikasi', 'magang', 'pendidikan', 'organisasi'],
    template: ['engineering-technical', 'industrial-operator', 'ats', 'office-admin'],
    ringkasan:
      'Teknisi dengan pengalaman di bidang [bidang teknis]. Terbiasa melakukan pemasangan, perawatan, dan perbaikan [jenis peralatan] sesuai prosedur keselamatan. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Perawatan preventif', 'Troubleshooting [jenis peralatan]', 'Membaca gambar teknik', 'Pemakaian alat ukur', 'Kelistrikan dasar', 'Kepatuhan K3', 'Pencatatan laporan servis'],
    tanggungJawab: [
      'Memasang dan menguji peralatan sesuai spesifikasi',
      'Melakukan perawatan berkala',
      'Mendiagnosis dan memperbaiki kerusakan',
      'Membuat laporan pekerjaan',
      'Menerapkan prosedur keselamatan kerja',
    ],
    contohButir: [
      'Melakukan perawatan dan perbaikan [jenis peralatan] sesuai prosedur.',
      'Mendiagnosis kerusakan pada [sistem atau mesin] dan mencatat tindakan perbaikan.',
      'Menggunakan [alat ukur atau peralatan] dan menerapkan aturan K3 pada setiap pekerjaan.',
    ],
    kata: ['teknisi', 'engineer', 'engineering', 'teknik', 'mekanik', 'listrik', 'maintenance', 'elektrik', 'sipil', 'mesin'],
  },
  {
    id: 'fresh',
    label: 'Fresh Graduate & Magang',
    posisiContoh: 'Staff (Fresh Graduate)',
    urutan: ['pendidikan', 'organisasi', 'proyek', 'magang', 'sertifikasi', 'pengalaman'],
    template: ['fresh-start', 'ats', 'office-admin', 'ats-signature', 'government-bumn'],
    ringkasan:
      'Lulusan [jenjang dan jurusan] yang tertarik bekerja sebagai [posisi yang dituju]. Pernah terlibat dalam [organisasi, proyek, atau magang yang benar-benar kamu ikuti] dan terbiasa [sikap kerja yang sesuai dirimu]. Siap belajar dan berkontribusi.',
    keterampilan: ['Kerja tim', 'Komunikasi', 'Disiplin waktu', 'Cepat belajar', 'Microsoft Office', 'Microsoft Excel dasar', 'Presentasi'],
    tanggungJawab: [
      'Mengerjakan tugas akhir atau proyek kelompok',
      'Berperan aktif dalam kepanitiaan kegiatan',
      'Menjalankan tugas magang atau PKL',
      'Menyusun laporan kegiatan',
      'Berkoordinasi dengan anggota tim',
    ],
    contohButir: [
      'Berperan sebagai [peran] dalam [kegiatan atau organisasi] dan bertugas [tugas utama].',
      'Mengerjakan proyek [nama proyek] bersama [jumlah] anggota tim dan menyusun [hasil atau laporan].',
      'Menjalani [magang atau PKL] di [instansi] dengan tugas [tugas yang dikerjakan].',
    ],
    kata: ['fresh graduate', 'lulusan baru', 'magang', 'pkl', 'mahasiswa', 'siswa', 'smk', 'pemula', 'entry level'],
  },
  {
    id: 'guru',
    label: 'Guru & Pendidikan',
    posisiContoh: 'Guru',
    urutan: ['pengalaman', 'pendidikan', 'sertifikasi', 'organisasi', 'proyek', 'magang'],
    template: ['education-professional', 'ats-signature', 'ats', 'office-admin', 'government-bumn'],
    ringkasan:
      'Pendidik dengan pengalaman mengajar [mata pelajaran] untuk [jenjang atau usia siswa]. Terbiasa menyusun rencana pembelajaran dan membimbing siswa dengan [metode yang benar-benar kamu pakai]. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Penyusunan RPP / modul ajar', 'Pengelolaan kelas', 'Penilaian siswa', 'Pembelajaran berbasis proyek', 'Pemanfaatan media digital', 'Komunikasi dengan orang tua', 'Bimbingan belajar'],
    tanggungJawab: [
      'Menyusun rencana dan modul pembelajaran',
      'Mengajar dan mengelola kelas',
      'Menilai dan melaporkan perkembangan siswa',
      'Membimbing siswa dalam kegiatan di luar kelas',
      'Berkomunikasi dengan orang tua siswa',
    ],
    contohButir: [
      'Mengajar [mata pelajaran] untuk kelas [jenjang] dengan metode [metode yang kamu pakai].',
      'Menyusun modul ajar dan penilaian untuk [jumlah] kelas.',
      'Membimbing siswa pada kegiatan [ekstrakurikuler atau lomba].',
    ],
    kata: ['guru', 'pengajar', 'dosen', 'tutor', 'pendidik', 'sekolah', 'les', 'instruktur', 'paud'],
  },
  {
    id: 'kesehatan',
    label: 'Kesehatan',
    posisiContoh: 'Perawat',
    urutan: ['pengalaman', 'sertifikasi', 'pendidikan', 'magang', 'proyek', 'organisasi'],
    template: ['healthcare-professional', 'office-admin', 'ats', 'office-pro', 'government-bumn'],
    ringkasan:
      'Tenaga kesehatan dengan pengalaman di [fasilitas atau bidang layanan]. Terbiasa memberikan pelayanan sesuai standar prosedur dan menjaga keselamatan pasien. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Pemeriksaan tanda vital', 'Pencatatan rekam medis', 'Perawatan luka', 'Pemberian obat sesuai prosedur', 'Pencegahan infeksi', 'Edukasi pasien', 'Komunikasi dengan pasien dan keluarga'],
    tanggungJawab: [
      'Melakukan pemeriksaan dan pemantauan kondisi pasien',
      'Mencatat tindakan pada rekam medis',
      'Melaksanakan tindakan sesuai standar prosedur',
      'Menerapkan pencegahan infeksi',
      'Memberi edukasi kepada pasien dan keluarga',
    ],
    contohButir: [
      'Melakukan pemeriksaan dan pemantauan pasien di [unit atau fasilitas].',
      'Mencatat tindakan dan kondisi pasien pada [rekam medis] sesuai prosedur.',
      'Menerapkan prosedur pencegahan infeksi dan memberi edukasi kepada pasien dan keluarga.',
    ],
    kata: ['kesehatan', 'perawat', 'bidan', 'apoteker', 'asisten apoteker', 'dokter', 'klinik', 'rumah sakit', 'farmasi', 'medis', 'analis'],
  },
  {
    id: 'it',
    label: 'Digital & IT',
    posisiContoh: 'IT Support',
    urutan: ['pengalaman', 'proyek', 'sertifikasi', 'magang', 'pendidikan', 'organisasi'],
    template: ['it-digital', 'engineering-technical', 'ats', 'ats-signature'],
    ringkasan:
      'Praktisi di bidang [bidang IT] dengan pengalaman [pengalaman atau proyek yang nyata]. Terbiasa menggunakan [teknologi yang kamu kuasai]. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Troubleshooting perangkat', 'Jaringan dasar', 'Microsoft 365 / Google Workspace', 'HTML dan CSS', 'JavaScript', 'SQL dasar', 'Git'],
    tanggungJawab: [
      'Menangani permintaan dukungan teknis pengguna',
      'Memasang dan memelihara perangkat dan aplikasi',
      'Membangun atau memperbarui fitur aplikasi atau situs',
      'Mendokumentasikan pekerjaan dan solusi',
      'Berkoordinasi dengan tim non-teknis',
    ],
    contohButir: [
      'Menangani permintaan dukungan teknis untuk [jenis perangkat atau aplikasi].',
      'Membangun [nama proyek] menggunakan [teknologi] dan mempublikasikannya di [tautan, jika ada].',
      'Mendokumentasikan solusi masalah [jenis masalah] agar bisa dipakai tim.',
    ],
    kata: ['it', 'developer', 'programmer', 'web', 'software', 'jaringan', 'komputer', 'data', 'it support', 'teknologi'],
  },
  {
    id: 'kreatif',
    label: 'Creative & Multimedia',
    posisiContoh: 'Desainer Grafis',
    urutan: ['proyek', 'pengalaman', 'magang', 'sertifikasi', 'pendidikan', 'organisasi'],
    template: ['creative-portfolio', 'creative-folio', 'service-studio'],
    ringkasan:
      'Kreator di bidang [desain, konten, atau multimedia] dengan pengalaman mengerjakan [jenis karya]. Terbiasa bekerja dengan [alat yang kamu kuasai] dan menyesuaikan karya dengan kebutuhan klien. Mencari kesempatan sebagai [posisi yang dituju].',
    keterampilan: ['Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'Canva', 'Penyuntingan video', 'Fotografi dasar', 'Penulisan konten'],
    tanggungJawab: [
      'Merancang materi visual sesuai arahan klien',
      'Membuat dan menjadwalkan konten media sosial',
      'Menyunting video atau foto',
      'Menyiapkan file siap cetak dan siap unggah',
      'Mengerjakan revisi sesuai masukan',
    ],
    contohButir: [
      'Merancang [jenis materi, mis. poster atau logo] untuk [klien atau proyek].',
      'Membuat dan menjadwalkan konten [platform] untuk [akun atau merek].',
      'Menyiapkan file akhir [format] dan mengerjakan revisi sesuai masukan klien.',
    ],
    kata: ['kreatif', 'desain', 'desainer', 'multimedia', 'konten', 'content creator', 'video', 'editor', 'fotografer', 'ui', 'ux', 'grafis'],
  },
];

export const ID_PROFIL: ProfilId[] = PROFIL.map((p) => p.id);

export function ambilProfil(id: unknown): ProfilProfesi | undefined {
  return PROFIL.find((p) => p.id === id);
}

/** Urutan bagian utama: pilihan pengguna dulu, lalu profil, lalu bawaan. */
export function urutanBagianUtama(profilId: unknown, kustom?: readonly string[]): BagianUtamaKunci[] {
  const sah = (k: string): k is BagianUtamaKunci => ['pengalaman', 'magang', 'organisasi', 'proyek', 'pendidikan', 'sertifikasi'].includes(k);
  const dasar = ambilProfil(profilId)?.urutan ?? U_KERJA;
  const sumber = kustom && kustom.length ? kustom.filter(sah) : dasar;
  const hasil = [...new Set(sumber)];
  for (const k of dasar) if (!hasil.includes(k)) hasil.push(k);
  return hasil;
}

/** Cocokkan teks posisi bebas ke profil (untuk saran keterampilan dan rekomendasi). */
export function cariProfil(posisi: string): ProfilProfesi | undefined {
  const p = posisi.toLowerCase().trim();
  if (!p) return undefined;
  // Kata pendek (it, hr, cs) harus cocok sebagai kata utuh; yang terpanjang menang.
  const cocok = (k: string) => (k.length <= 3 ? new RegExp(`(^|[^a-z0-9])${k}([^a-z0-9]|$)`).test(p) : p.includes(k));
  let terbaik: ProfilProfesi | undefined;
  let skor = 0;
  for (const x of PROFIL) {
    for (const k of x.kata) {
      if (k.length > skor && cocok(k)) {
        skor = k.length;
        terbaik = x;
      }
    }
  }
  return terbaik;
}

/**
 * Alternatif untuk pengguna yang belum punya pengalaman kerja, khusus per profesi. Ini hanya PETUNJUK hal apa yang layak
 * ditulis jika benar-benar pernah dialami; tidak ada isi yang ditambahkan ke CV otomatis.
 */
export interface AlternatifPengalaman {
  bagian: 'sertifikasi' | 'magang' | 'organisasi' | 'proyek';
  teks: string;
}

const ALTERNATIF: Record<ProfilId, AlternatifPengalaman[]> = {
  admin: [
    { bagian: 'sertifikasi', teks: 'Kursus atau pelatihan komputer (mis. Microsoft Office)' },
    { bagian: 'magang', teks: 'Magang atau PKL di bagian administrasi' },
    { bagian: 'organisasi', teks: 'Peran sekretaris atau bendahara di organisasi atau kepanitiaan' },
    { bagian: 'proyek', teks: 'Tugas sekolah atau kuliah yang melibatkan pengolahan data atau laporan' },
  ],
  akuntansi: [
    { bagian: 'sertifikasi', teks: 'Pelatihan akuntansi atau perpajakan' },
    { bagian: 'magang', teks: 'Magang di bagian keuangan atau akuntansi' },
    { bagian: 'organisasi', teks: 'Bendahara organisasi atau kepanitiaan' },
    { bagian: 'proyek', teks: 'Tugas atau praktikum penyusunan laporan keuangan' },
  ],
  hr: [
    { bagian: 'sertifikasi', teks: 'Pelatihan HR atau komunikasi' },
    { bagian: 'magang', teks: 'Magang di bagian HR atau personalia' },
    { bagian: 'organisasi', teks: 'Panitia penerimaan anggota atau pengelola kegiatan organisasi' },
    { bagian: 'proyek', teks: 'Tugas atau riset tentang ketenagakerjaan atau manajemen SDM' },
  ],
  sales: [
    { bagian: 'sertifikasi', teks: 'Pelatihan penjualan atau komunikasi' },
    { bagian: 'magang', teks: 'Magang di bagian sales atau marketing' },
    { bagian: 'organisasi', teks: 'Kepanitiaan yang melibatkan sponsor atau penjualan tiket' },
    { bagian: 'proyek', teks: 'Berjualan online atau usaha kecil (hanya jika benar-benar kamu jalankan)' },
  ],
  cs: [
    { bagian: 'sertifikasi', teks: 'Pelatihan layanan pelanggan' },
    { bagian: 'magang', teks: 'Magang di bagian layanan pelanggan' },
    { bagian: 'organisasi', teks: 'Seksi humas, penerima tamu, atau pelayanan di kegiatan' },
    { bagian: 'proyek', teks: 'Membantu melayani pelanggan di usaha keluarga (jika benar-benar kamu lakukan)' },
  ],
  kasir: [
    { bagian: 'sertifikasi', teks: 'Pelatihan kasir atau penggunaan mesin POS' },
    { bagian: 'magang', teks: 'Magang atau PKL di toko atau retail' },
    { bagian: 'organisasi', teks: 'Bendahara kegiatan atau penjaga stan bazar' },
    { bagian: 'proyek', teks: 'Membantu usaha keluarga atau berjualan di bazar (jika benar-benar kamu lakukan)' },
  ],
  barista: [
    { bagian: 'sertifikasi', teks: 'Pelatihan atau kursus barista (dasar espresso dan manual brew)' },
    { bagian: 'magang', teks: 'Magang atau PKL di kafe atau restoran' },
    { bagian: 'organisasi', teks: 'Kepanitiaan acara yang melatih pelayanan tamu atau penyajian minuman' },
    { bagian: 'proyek', teks: 'Membantu usaha kopi atau stan minuman, termasuk kegiatan sukarela (jika benar-benar kamu lakukan)' },
  ],
  produksi: [
    { bagian: 'sertifikasi', teks: 'Pelatihan K3 atau sertifikat keselamatan kerja' },
    { bagian: 'magang', teks: 'PKL di pabrik atau bengkel (SMK)' },
    { bagian: 'organisasi', teks: 'Pengurus kegiatan sekolah yang melatih kerja tim dan kedisiplinan' },
    { bagian: 'proyek', teks: 'Proyek praktik jurusan (pemesinan, kelistrikan, dan sejenisnya)' },
  ],
  gudang: [
    { bagian: 'sertifikasi', teks: 'Pelatihan operator forklift atau K3' },
    { bagian: 'magang', teks: 'Magang atau PKL di gudang atau perusahaan distribusi' },
    { bagian: 'organisasi', teks: 'Seksi perlengkapan atau logistik di kepanitiaan' },
    { bagian: 'proyek', teks: 'Membantu pengemasan atau pengiriman di usaha keluarga atau toko online' },
  ],
  driver: [
    { bagian: 'sertifikasi', teks: 'Pelatihan keselamatan berkendara atau kursus mengemudi' },
    { bagian: 'organisasi', teks: 'Seksi transportasi atau perlengkapan di kepanitiaan' },
    { bagian: 'proyek', teks: 'Mengantar barang untuk usaha keluarga atau komunitas (jika benar-benar kamu lakukan)' },
  ],
  teknisi: [
    { bagian: 'sertifikasi', teks: 'Sertifikat pelatihan teknis atau K3' },
    { bagian: 'magang', teks: 'PKL atau magang di bengkel atau perusahaan teknik' },
    { bagian: 'proyek', teks: 'Proyek praktik, tugas akhir, atau perbaikan peralatan yang pernah kamu kerjakan' },
    { bagian: 'organisasi', teks: 'Tim teknis atau perlengkapan di kegiatan' },
  ],
  fresh: [
    { bagian: 'sertifikasi', teks: 'Pelatihan, kursus, atau webinar yang pernah kamu ikuti' },
    { bagian: 'magang', teks: 'Magang atau PKL' },
    { bagian: 'organisasi', teks: 'Organisasi, OSIS, atau kepanitiaan' },
    { bagian: 'proyek', teks: 'Tugas akhir atau proyek kelompok' },
  ],
  guru: [
    { bagian: 'magang', teks: 'Praktik mengajar (PPL) atau mengajar les' },
    { bagian: 'sertifikasi', teks: 'Pelatihan atau workshop pendidikan' },
    { bagian: 'organisasi', teks: 'Kegiatan mengajar sukarela atau pembinaan ekstrakurikuler' },
    { bagian: 'proyek', teks: 'Modul ajar atau media belajar yang pernah kamu susun' },
  ],
  kesehatan: [
    { bagian: 'magang', teks: 'Praktik klinik atau PKL di fasilitas kesehatan' },
    { bagian: 'sertifikasi', teks: 'Pelatihan atau sertifikat kesehatan yang sudah kamu miliki' },
    { bagian: 'organisasi', teks: 'Kegiatan bakti sosial atau penyuluhan kesehatan' },
    { bagian: 'proyek', teks: 'Tugas akhir atau studi kasus bidang kesehatan' },
  ],
  it: [
    { bagian: 'proyek', teks: 'Proyek pribadi, tugas kuliah, atau kontribusi open source' },
    { bagian: 'sertifikasi', teks: 'Kursus atau sertifikat online' },
    { bagian: 'magang', teks: 'Magang di bidang IT' },
    { bagian: 'organisasi', teks: 'Komunitas teknologi atau kepanitiaan acara IT' },
  ],
  kreatif: [
    { bagian: 'proyek', teks: 'Karya portofolio: desain, konten, atau video (pribadi atau tugas kuliah)' },
    { bagian: 'magang', teks: 'Magang di studio, agensi, atau tim konten' },
    { bagian: 'organisasi', teks: 'Tim dokumentasi, desain, atau media di organisasi' },
    { bagian: 'sertifikasi', teks: 'Kursus desain atau multimedia' },
  ],
};

/** Alternatif pengalaman untuk profesi terpilih; null bila belum ada profesi (pakai saran umum). */
export function alternatifTanpaPengalaman(profilId: unknown): AlternatifPengalaman[] | null {
  const p = ambilProfil(profilId);
  return p ? ALTERNATIF[p.id] : null;
}

export type { BagianKunci };
