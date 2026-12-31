// Data contoh FIKTIF dan lengkap untuk preview katalog template.
// Hanya dipakai di katalog (tidak pernah masuk ke CV pengguna). Nama, kontak, dan institusi tidak nyata.
// Tiap template memakai dataset profesi yang sesuai agar potensi desainnya terlihat penuh dan realistis.
import { CvData, RiwayatItem, TemplateId, cvKosong } from './tipe';
import { infoTemplate } from './templates';

// Satu dataset untuk tiap profil profesi (profesi.ts), jadi preview katalog bisa mengikuti profesi pengguna.
type Kunci =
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
  | 'kreatif'
  | 'digital';

let n = 0;
const id = () => `k${++n}`;
const r = (posisi: string, tempat: string, periode: string, butir: string[]): RiwayatItem => ({ id: id(), posisi, tempat, periode, butir });
const pend = (jenjang: string, institusi: string, tahun: string, detail = '') => ({ id: id(), jenjang, institusi, tahun, detail });
const sert = (nama: string, penerbit: string, tahun: string) => ({ id: id(), nama, penerbit, tahun });
const bhs = (nama: string, level: string) => ({ id: id(), nama, level });

type Isi = Omit<CvData, 'template' | 'sembunyikan'>;

function dasar(p: Partial<Isi> & Pick<Isi, 'identitas' | 'ringkasan'>): Isi {
  const k = cvKosong();
  return { ...k, ...p, contoh: true } as Isi;
}

const DATA: Record<Kunci, () => Isi> = {
  admin: () =>
    dasar({
      identitas: { nama: 'Rina Kartika Sari', posisi: 'Admin & General Affairs', telepon: '0812-3456-7801', email: 'rina.kartika@contoh.email', kota: 'Jakarta Timur' },
      ringkasan:
        'Staf administrasi dengan pengalaman lebih dari empat tahun di perusahaan distribusi. Terbiasa mengelola dokumen, data penjualan, dan korespondensi kantor dengan teliti serta menyiapkan laporan rutin tepat waktu.',
      pengalaman: [
        r('Admin & General Affairs', 'PT Sinar Niaga Utama', 'Mar 2022 - Sekarang', [
          'Mengelola surat masuk dan keluar serta mengarsipkan dokumen perusahaan secara tertib.',
          'Menginput data penjualan harian ke sistem dan merekap laporan mingguan dengan Excel.',
          'Mengatur jadwal rapat, perjalanan dinas, dan kebutuhan perlengkapan kantor.',
        ]),
        r('Staf Administrasi', 'CV Mitra Abadi', 'Jan 2020 - Feb 2022', [
          'Mencatat kehadiran dan lembur karyawan untuk keperluan penggajian.',
          'Menyiapkan dokumen penawaran dan surat jalan untuk pelanggan.',
        ]),
        r('Administrasi (Magang)', 'Koperasi Karya Mandiri', 'Jul 2019 - Des 2019', ['Membantu input data anggota dan pengarsipan berkas simpanan.']),
      ],
      pendidikan: [pend('D3 Administrasi Perkantoran', 'Politeknik Negeri Contoh', '2016 - 2019', 'IPK 3,52 dari 4,00'), pend('SMK Administrasi Perkantoran', 'SMK Negeri 13 Contoh', '2013 - 2016')],
      keterampilan: ['Microsoft Excel', 'Microsoft Word', 'Input data', 'Pengarsipan dokumen', 'Surat-menyurat', 'Google Workspace', 'Penjadwalan'],
      sertifikasi: [sert('Operator Komputer Perkantoran', 'Balai Latihan Kerja Contoh', '2019'), sert('Pelatihan Microsoft Excel Lanjutan', 'Akademi Digital Contoh', '2022')],
      organisasi: [r('Sekretaris', 'Himpunan Mahasiswa Administrasi', '2017 - 2018', ['Mencatat notulen rapat dan mengelola arsip kegiatan himpunan.'])],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Pasif')],
    }),
  hr: () =>
    dasar({
      identitas: { nama: 'Maya Anggraini', posisi: 'HR & Recruitment Staff', telepon: '0813-2200-4412', email: 'maya.anggraini@contoh.email', kota: 'Bandung' },
      ringkasan:
        'Staf HR dengan pengalaman di rekrutmen dan administrasi kepegawaian pada perusahaan manufaktur. Terbiasa menyaring kandidat, menjadwalkan wawancara, dan menjaga data karyawan tetap rapi dan mutakhir.',
      pengalaman: [
        r('HR & Recruitment Staff', 'PT Karya Manufaktur Prima', 'Feb 2022 - Sekarang', [
          'Menyaring CV dan menjadwalkan wawancara untuk posisi operasional dan staf kantor.',
          'Mengelola data dan berkas karyawan serta merekap absensi, cuti, dan lembur setiap bulan.',
          'Menyiapkan dokumen onboarding dan membantu administrasi BPJS karyawan baru.',
        ]),
        r('Staf Administrasi HR', 'CV Cipta Jasa Tenaga', 'Jan 2020 - Jan 2022', [
          'Menyusun kontrak kerja dan surat keterangan karyawan.',
          'Membantu proses pendataan peserta pelatihan internal.',
        ]),
        r('HR Intern', 'PT Bumi Sentosa', 'Jul 2019 - Des 2019', ['Membantu penyaringan awal CV dan pengarsipan dokumen rekrutmen.']),
      ],
      pendidikan: [pend('S1 Psikologi', 'Universitas Contoh Nusantara', '2015 - 2019', 'IPK 3,60 dari 4,00')],
      keterampilan: ['Penyaringan CV', 'Wawancara awal', 'Administrasi kepegawaian', 'Pengelolaan absensi', 'Penyusunan kontrak kerja', 'Microsoft Excel', 'Komunikasi'],
      sertifikasi: [sert('Pelatihan Dasar Rekrutmen', 'Lembaga Pelatihan SDM Contoh', '2021'), sert('Dasar Hukum Ketenagakerjaan', 'Asosiasi HR Contoh', '2022')],
      organisasi: [r('Koordinator Acara', 'Himpunan Mahasiswa Psikologi', '2017 - 2018', ['Memimpin panitia seminar karier yang dihadiri sekitar 200 peserta.'])],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
  cs: () =>
    dasar({
      identitas: { nama: 'Putri Maharani', posisi: 'Customer Service', telepon: '0857-1122-3344', email: 'putri.maharani@contoh.email', kota: 'Surabaya' },
      ringkasan:
        'Customer service dengan pengalaman melayani pelanggan melalui telepon, chat, dan tatap muka. Sabar, komunikatif, dan terbiasa menyelesaikan keluhan sampai tuntas dengan catatan yang rapi.',
      pengalaman: [
        r('Customer Service', 'PT Telekom Layanan Contoh', 'Apr 2022 - Sekarang', [
          'Melayani pelanggan melalui telepon dan chat serta mencatat setiap permintaan di sistem tiket.',
          'Menindaklanjuti keluhan layanan bersama tim teknis sampai selesai.',
          'Menjelaskan paket dan promo dengan bahasa yang mudah dipahami pelanggan.',
        ]),
        r('Front Office', 'Klinik Sehat Sentosa', 'Jan 2021 - Mar 2022', [
          'Menyambut pasien, mengelola pendaftaran, dan mengatur antrean.',
          'Menjawab pertanyaan jadwal dokter dan biaya layanan.',
        ]),
        r('Customer Service (Magang)', 'Bank Daerah Contoh', 'Jul 2020 - Des 2020', ['Membantu nasabah mengisi formulir dan mengarahkan ke layanan yang sesuai.']),
      ],
      pendidikan: [pend('D3 Perhotelan', 'Politeknik Pariwisata Contoh', '2017 - 2020', 'IPK 3,48 dari 4,00')],
      keterampilan: ['Komunikasi', 'Penanganan keluhan', 'Layanan via chat dan telepon', 'Pencatatan tiket', 'Pengetahuan produk', 'Microsoft Excel dasar', 'Empati'],
      sertifikasi: [sert('Pelatihan Service Excellence', 'Lembaga Pelatihan Contoh', '2021')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah'), bhs('Bahasa Jawa', 'Aktif')],
    }),
  akuntansi: () =>
    dasar({
      identitas: { nama: 'Hendra Wijaya', posisi: 'Staff Accounting', telepon: '0821-5566-7788', email: 'hendra.wijaya@contoh.email', kota: 'Tangerang' },
      ringkasan:
        'Staf akuntansi dengan pengalaman lima tahun mencatat transaksi, rekonsiliasi bank, dan menyusun laporan keuangan bulanan. Teliti, disiplin tenggat, dan terbiasa bekerja dengan software akuntansi.',
      pengalaman: [
        r('Staff Accounting', 'PT Maju Bersama Logistik', 'Mei 2021 - Sekarang', [
          'Mencatat transaksi harian dan memeriksa kelengkapan bukti pendukung.',
          'Menyusun rekonsiliasi bank bulanan dan menindaklanjuti selisih yang ditemukan.',
          'Membantu penyiapan laporan keuangan dan data pajak masa.',
        ]),
        r('Akuntansi Junior', 'CV Berkah Tani', 'Agu 2019 - Apr 2021', [
          'Mengelola pencatatan hutang dan piutang usaha.',
          'Menyusun laporan kas dan penjualan mingguan untuk pemilik usaha.',
        ]),
        r('Akuntansi (Magang)', 'KAP Santoso & Rekan', 'Jan 2019 - Jun 2019', ['Membantu pemeriksaan dokumen dan penyusunan kertas kerja audit.']),
      ],
      pendidikan: [pend('S1 Akuntansi', 'Universitas Contoh Mandiri', '2015 - 2019', 'IPK 3,55 dari 4,00')],
      keterampilan: ['Pencatatan jurnal', 'Rekonsiliasi bank', 'Laporan keuangan', 'Microsoft Excel', 'Perpajakan dasar', 'Akuntansi hutang dan piutang', 'Software akuntansi'],
      sertifikasi: [sert('Brevet Pajak A dan B', 'Lembaga Pendidikan Pajak Contoh', '2020'), sert('Pelatihan Software Akuntansi', 'Akademi Akuntansi Contoh', '2021')],
      organisasi: [r('Bendahara', 'Himpunan Mahasiswa Akuntansi', '2017 - 2018', ['Mengelola kas himpunan dan menyusun laporan pertanggungjawaban kegiatan.'])],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
  sales: () =>
    dasar({
      identitas: { nama: 'Fajar Nugroho', posisi: 'Sales Executive', telepon: '0856-7788-9900', email: 'fajar.nugroho@contoh.email', kota: 'Semarang' },
      ringkasan:
        'Sales executive dengan pengalaman empat tahun menjual produk makanan dan minuman kepada toko, minimarket, dan restoran. Terbiasa menjangkau pelanggan baru, menyusun penawaran, dan menjaga hubungan jangka panjang.',
      pengalaman: [
        r('Sales Executive', 'PT Pangan Nusantara Contoh', 'Jan 2022 - Sekarang', [
          'Mencapai penjualan 112% dari target tahunan 2023 pada wilayah Semarang dan sekitarnya.',
          'Menambah 38 pelanggan toko dan restoran baru dalam satu tahun.',
          'Menjaga hubungan dengan 60 pelanggan tetap melalui kunjungan dan follow-up rutin.',
        ]),
        r('Sales Canvassing', 'CV Segar Jaya', 'Mar 2020 - Des 2021', [
          'Menawarkan produk langsung ke toko dan mencatat prospek harian.',
          'Meningkatkan penjualan wilayah sebesar 18% dalam delapan bulan.',
        ]),
        r('Sales Promotion (Magang)', 'PT Minuman Segar Contoh', 'Jul 2019 - Feb 2020', ['Menjalankan promosi di titik penjualan dan mencatat respons pelanggan.']),
      ],
      proyek: [r('Kampanye Peluncuran Produk Baru', 'PT Pangan Nusantara Contoh', '2023', ['Menjalankan peluncuran ke 45 toko target dengan 31 di antaranya melakukan pemesanan awal.'])],
      pendidikan: [pend('S1 Manajemen', 'Universitas Contoh Pelita', '2015 - 2019', 'IPK 3,40 dari 4,00')],
      keterampilan: ['Penjualan langsung', 'Negosiasi', 'Presentasi produk', 'Follow-up pelanggan', 'Pencatatan CRM', 'Pengetahuan produk', 'Komunikasi'],
      sertifikasi: [sert('Pelatihan Teknik Penjualan Profesional', 'Lembaga Pelatihan Penjualan Contoh', '2021')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
  kasir: () =>
    dasar({
      identitas: { nama: 'Dewi Lestari', posisi: 'Kasir & Pramuniaga', telepon: '0813-2211-9090', email: 'dewi.lestari@contoh.email', kota: 'Yogyakarta' },
      ringkasan:
        'Kasir dengan pengalaman di minimarket dan toko roti. Teliti menghitung uang, cepat saat jam sibuk, dan terbiasa menyambut pelanggan dengan ramah serta menjaga kerapian area toko.',
      pengalaman: [
        r('Kasir', 'Minimarket Sejahtera Contoh', 'Jan 2022 - Sekarang', [
          'Melayani transaksi pelanggan di kasir pada shift pagi dan sore.',
          'Mencocokkan kas awal dan akhir shift dengan catatan penjualan.',
          'Membantu menata produk dan mengecek stok di rak.',
        ]),
        r('Kasir & Pramuniaga', 'Toko Roti Hangat Contoh', 'Jul 2020 - Des 2021', [
          'Melayani pembayaran tunai dan non-tunai serta menyiapkan pesanan pelanggan.',
          'Menata etalase dan memeriksa tanggal kedaluwarsa produk setiap pagi.',
        ]),
        r('Crew Store (Paruh Waktu)', 'Swalayan Cahaya Contoh', 'Jan 2020 - Jun 2020', ['Membantu pelanggan di area penjualan dan merapikan rak.']),
      ],
      proyek: [r('Persiapan Pembukaan Cabang Baru', 'Minimarket Sejahtera Contoh', '2022', ['Membantu menata rak, memasang label harga, dan menguji mesin kasir sebelum cabang dibuka.'])],
      pendidikan: [pend('SMK Akuntansi', 'SMK Negeri 2 Contoh', '2017 - 2020')],
      keterampilan: ['Mesin kasir (POS)', 'Pembayaran tunai dan non-tunai', 'Perhitungan uang', 'Pelayanan pelanggan', 'Kerja cepat saat ramai', 'Pengecekan stok', 'Penataan etalase'],
      sertifikasi: [sert('Pelatihan Layanan Prima', 'Lembaga Pelatihan Contoh', '2021')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Percakapan sederhana')],
    }),
  produksi: () =>
    dasar({
      identitas: { nama: 'Agus Setiawan', posisi: 'Operator Produksi & QC', telepon: '0812-8899-1020', email: 'agus.setiawan@contoh.email', kota: 'Bekasi' },
      ringkasan:
        'Operator produksi dengan pengalaman lima tahun di pabrik komponen otomotif. Terbiasa mengoperasikan mesin press dan injection, memeriksa kualitas hasil, dan mematuhi aturan K3 serta 5R di area kerja.',
      pengalaman: [
        r('Operator Mesin Press', 'PT Komponen Presisi Contoh', 'Feb 2021 - Sekarang', [
          'Mengoperasikan mesin press sesuai instruksi kerja dan target produksi per shift.',
          'Memeriksa dimensi dan tampilan produk lalu memisahkan produk reject.',
          'Mencatat hasil produksi dan menerapkan 5R serta K3 di area kerja.',
        ]),
        r('Operator Injection Molding', 'PT Plastik Mandiri Contoh', 'Mar 2019 - Jan 2021', [
          'Menyiapkan dan menyetel mesin injection untuk beberapa jenis produk.',
          'Melakukan pemeriksaan kualitas awal setiap pergantian cetakan.',
        ]),
        r('Operator Produksi (Magang)', 'PT Logam Utama Contoh', 'Jan 2018 - Jun 2018', ['Membantu proses assembly dan pengemasan di lini produksi.']),
      ],
      pendidikan: [pend('SMK Teknik Pemesinan', 'SMK Negeri 1 Contoh', '2015 - 2018')],
      keterampilan: ['Mesin press', 'Injection molding', 'Pemeriksaan kualitas (QC)', 'Membaca instruksi kerja', 'Alat ukur jangka sorong', '5R / 5S', 'Kerja shift'],
      sertifikasi: [sert('Ahli K3 Umum Dasar', 'Lembaga Pelatihan K3 Contoh', '2021'), sert('Pelatihan Quality Control Dasar', 'Balai Latihan Kerja Contoh', '2020'), sert('Pelatihan 5R Industri', 'Asosiasi Industri Contoh', '2022')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif')],
    }),
  gudang: () =>
    dasar({
      identitas: { nama: 'Budi Hartono', posisi: 'Staff Gudang', telepon: '0821-3344-5566', email: 'budi.hartono@contoh.email', kota: 'Cikarang' },
      ringkasan:
        'Staf gudang dengan pengalaman enam tahun di distribusi barang konsumen. Terbiasa menerima, menyimpan, dan menyiapkan barang dengan pencatatan rapi, serta mampu mengoperasikan forklift dan menjaga keselamatan kerja.',
      pengalaman: [
        r('Staff Gudang', 'PT Distribusi Cepat Contoh', 'Mar 2021 - Sekarang', [
          'Menerima dan memeriksa barang masuk sesuai dokumen pengiriman.',
          'Menyiapkan pesanan (picking dan packing) dan mencatat stok keluar di sistem.',
          'Ikut stock opname bulanan dan melaporkan selisih stok.',
        ]),
        r('Checker Barang', 'CV Ekspedisi Andalan', 'Jan 2018 - Feb 2021', [
          'Memeriksa jumlah dan kondisi barang saat bongkar muat sesuai surat jalan.',
          'Mencatat barang keluar masuk dan melaporkan selisih kepada supervisor.',
        ]),
        r('Helper Gudang', 'PT Sumber Pangan Contoh', 'Jun 2016 - Des 2017', ['Membantu bongkar muat dan penataan barang di rak.']),
      ],
      pendidikan: [pend('SMK Teknik Otomotif', 'SMK Negeri 3 Contoh', '2013 - 2016')],
      keterampilan: ['Penerimaan barang', 'Picking dan packing', 'Stock opname', 'Forklift', 'Surat jalan', 'Penataan rak (FIFO)', 'Microsoft Excel dasar'],
      sertifikasi: [sert('Operator Forklift', 'Lembaga Pelatihan Alat Berat Contoh', '2021'), sert('Pelatihan K3 Dasar Gudang', 'Lembaga Pelatihan K3 Contoh', '2022')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif')],
    }),
  teknisi: () =>
    dasar({
      identitas: { nama: 'Rizky Ramadhan', posisi: 'Teknisi Maintenance', telepon: '0852-9988-7766', email: 'rizky.ramadhan@contoh.email', kota: 'Karawang' },
      ringkasan:
        'Teknisi maintenance dengan pengalaman perawatan dan perbaikan mesin produksi serta sistem kelistrikan industri. Terbiasa membaca gambar teknik, melakukan troubleshooting, dan bekerja sesuai prosedur keselamatan.',
      pengalaman: [
        r('Teknisi Maintenance', 'PT Industri Logam Contoh', 'Apr 2021 - Sekarang', [
          'Melakukan perawatan preventif mesin produksi sesuai jadwal dan mencatat hasilnya.',
          'Mendiagnosis kerusakan pada panel kelistrikan dan motor lalu memperbaikinya.',
          'Menerapkan prosedur K3 dan lockout-tagout pada setiap pekerjaan.',
        ]),
        r('Teknisi Listrik', 'CV Teknik Mandiri', 'Feb 2019 - Mar 2021', [
          'Memasang instalasi listrik dan panel kontrol untuk proyek gedung.',
          'Menguji instalasi sebelum serah terima kepada pemilik proyek.',
        ]),
        r('Teknisi (Magang)', 'PT Energi Nusantara Contoh', 'Jul 2018 - Des 2018', ['Membantu pemeliharaan genset dan panel distribusi.']),
      ],
      proyek: [
        r('Perbaikan Sistem Konveyor Lini 2', 'PT Industri Logam Contoh', '2023', [
          'Mengganti motor dan inverter yang rusak sehingga lini kembali beroperasi.',
          'Menyusun laporan perbaikan dan daftar suku cadang cadangan.',
        ]),
      ],
      pendidikan: [pend('D3 Teknik Elektro', 'Politeknik Negeri Contoh', '2015 - 2018', 'IPK 3,38 dari 4,00')],
      keterampilan: ['Perawatan preventif', 'Troubleshooting mesin', 'Kelistrikan industri', 'PLC dasar', 'Membaca gambar teknik', 'Alat ukur multimeter dan clamp meter', 'Kepatuhan K3'],
      sertifikasi: [sert('Teknisi Listrik Industri', 'LSP Kelistrikan Contoh', '2021'), sert('Ahli K3 Listrik', 'Lembaga Pelatihan K3 Contoh', '2022')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Pasif teknis')],
    }),
  fresh: () =>
    dasar({
      identitas: { nama: 'Nadia Putri Ayu', posisi: 'Staff Administrasi (Fresh Graduate)', telepon: '0815-6677-8899', email: 'nadia.putri@contoh.email', kota: 'Malang' },
      tanpaPengalaman: true,
      ringkasan:
        'Lulusan baru Manajemen yang aktif berorganisasi dan terbiasa bekerja dalam tim. Pernah magang di bagian administrasi dan menyelesaikan proyek riset pasar. Siap belajar cepat dan berkontribusi dari hari pertama.',
      magang: [
        r('Magang Administrasi', 'PT Sarana Niaga Contoh', 'Jul 2023 - Des 2023', [
          'Membantu input data pelanggan dan pengarsipan dokumen penjualan.',
          'Menyusun rekap laporan mingguan untuk supervisor.',
        ]),
      ],
      organisasi: [
        r('Ketua Divisi Acara', 'Himpunan Mahasiswa Manajemen', '2021 - 2022', [
          'Memimpin 12 anggota panitia seminar kewirausahaan dan menyusun jadwal kegiatan.',
          'Berkoordinasi dengan pembicara, sponsor, dan pihak kampus.',
        ]),
        r('Anggota Divisi Humas', 'Unit Kegiatan Mahasiswa Fotografi', '2020 - 2021', ['Mengelola media sosial dan menyusun siaran pers kegiatan.']),
      ],
      proyek: [
        r('Riset Pasar Produk Minuman Lokal', 'Tugas Akhir Program Studi Manajemen', '2023', [
          'Menyebarkan kuesioner kepada 150 responden dan mengolah datanya dengan Excel.',
          'Menyusun laporan dan mempresentasikan hasilnya di depan dosen penguji.',
        ]),
      ],
      pendidikan: [pend('S1 Manajemen', 'Universitas Contoh Brawijaya', '2019 - 2023', 'IPK 3,62 dari 4,00'), pend('SMA Negeri 5 Contoh', 'Jurusan IPS', '2016 - 2019')],
      keterampilan: ['Microsoft Excel', 'Microsoft Word', 'Presentasi', 'Kerja tim', 'Komunikasi', 'Disiplin waktu', 'Cepat belajar'],
      sertifikasi: [sert('Pelatihan Microsoft Office Specialist', 'Pusat Pelatihan Contoh', '2022'), sert('Seminar Kewirausahaan Muda', 'Kementerian (contoh)', '2021')],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
  guru: () =>
    dasar({
      identitas: { nama: 'Siti Nurhaliza', posisi: 'Guru Matematika SMP', telepon: '0812-4455-6677', email: 'siti.nurhaliza@contoh.email', kota: 'Bogor' },
      ringkasan:
        'Pendidik dengan pengalaman enam tahun mengajar Matematika untuk jenjang SMP. Terbiasa menyusun modul ajar, memakai pembelajaran berbasis proyek, dan membimbing siswa mengikuti lomba sains.',
      pengalaman: [
        r('Guru Matematika', 'SMP Negeri 7 Contoh', 'Jul 2020 - Sekarang', [
          'Mengajar Matematika kelas VII sampai IX dengan metode berbasis proyek dan diskusi kelompok.',
          'Menyusun modul ajar dan asesmen untuk enam kelas.',
          'Membimbing tim olimpiade sains sekolah di tingkat kabupaten.',
        ]),
        r('Guru Matematika', 'SMP Islam Terpadu Contoh', 'Jul 2017 - Jun 2020', [
          'Mengajar Matematika kelas VII dan VIII serta menjadi wali kelas.',
          'Mengadakan kelas pendalaman materi bagi siswa yang membutuhkan.',
        ]),
        r('Guru Pendamping (PPL)', 'SMP Negeri 3 Contoh', 'Agu 2016 - Des 2016', ['Mengajar terbimbing dan menyusun rencana pembelajaran bersama guru pamong.']),
      ],
      pendidikan: [pend('S1 Pendidikan Matematika', 'Universitas Pendidikan Contoh', '2013 - 2017', 'IPK 3,70 dari 4,00')],
      keterampilan: ['Modul ajar', 'Pengelolaan kelas', 'Penilaian siswa', 'Pembelajaran berbasis proyek', 'Media digital', 'Komunikasi dengan orang tua', 'Bimbingan olimpiade'],
      sertifikasi: [sert('Sertifikat Pendidik', 'Kementerian Pendidikan (contoh)', '2021'), sert('Pelatihan Kurikulum Merdeka', 'Dinas Pendidikan Contoh', '2022')],
      organisasi: [r('Koordinator MGMP Matematika', 'Musyawarah Guru Mata Pelajaran Kabupaten', '2021 - Sekarang', ['Mengkoordinasikan pertemuan berkala dan berbagi praktik mengajar antar sekolah.'])],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
  kesehatan: () =>
    dasar({
      identitas: { nama: 'Ratna Dewanti', posisi: 'Perawat', telepon: '0813-9900-1122', email: 'ratna.dewanti@contoh.email', kota: 'Depok' },
      ringkasan:
        'Perawat dengan pengalaman lima tahun di rawat inap dan IGD rumah sakit tipe C. Terbiasa memantau kondisi pasien, melaksanakan tindakan sesuai standar prosedur, dan memberi edukasi kepada pasien dan keluarga.',
      pengalaman: [
        r('Perawat Pelaksana IGD', 'RS Harapan Sehat Contoh', 'Jan 2022 - Sekarang', [
          'Melakukan triase, pemeriksaan tanda vital, dan pemantauan pasien gawat darurat.',
          'Membantu tindakan resusitasi, pemasangan infus, dan perawatan luka sesuai prosedur.',
          'Mencatat tindakan pada rekam medis dan menerapkan pencegahan infeksi.',
        ]),
        r('Perawat Rawat Inap', 'RSU Bhakti Contoh', 'Jul 2019 - Des 2021', [
          'Merawat pasien bedah dan penyakit dalam serta memberi obat sesuai instruksi dokter.',
          'Memberi edukasi pulang kepada pasien dan keluarga.',
        ]),
        r('Praktik Klinik Keperawatan', 'RSUD Contoh Kota', 'Jan 2019 - Jun 2019', ['Praktik klinik di unit bedah dan anak di bawah bimbingan perawat senior.']),
      ],
      pendidikan: [pend('D3 Keperawatan', 'Akademi Keperawatan Contoh', '2016 - 2019', 'IPK 3,58 dari 4,00'), pend('Ners (Profesi)', 'Universitas Kesehatan Contoh', '2019 - 2020')],
      keterampilan: ['Pemeriksaan tanda vital', 'Triase', 'Perawatan luka', 'Pemasangan infus', 'Pencegahan infeksi', 'Rekam medis', 'Edukasi pasien'],
      sertifikasi: [sert('Surat Tanda Registrasi (STR) Perawat', 'Majelis Tenaga Kesehatan Contoh', 'Berlaku 2028'), sert('BTCLS', 'Perhimpunan Gawat Darurat Contoh', '2022'), sert('Pelatihan PPI Dasar', 'Komite PPI Contoh', '2021')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Pasif')],
    }),
  barista: () =>
    dasar({
      identitas: { nama: 'Aulia Rahma', posisi: 'Barista', telepon: '0857-3322-1144', email: 'aulia.rahma@contoh.email', kota: 'Malang' },
      ringkasan:
        'Barista dengan pengalaman tiga tahun di coffee shop lokal. Terbiasa menyiapkan menu espresso dan manual brew sesuai standar racikan, menjaga kebersihan area bar, dan melayani tamu dengan ramah saat jam sibuk.',
      pengalaman: [
        r('Barista', 'Kopi Kina Contoh', 'Jun 2022 - Sekarang', [
          'Menyiapkan menu espresso, manual brew, dan minuman non-kopi sesuai standar racikan.',
          'Menjaga kebersihan mesin espresso, grinder, dan area bar setiap shift.',
          'Melayani tamu dan membantu merekomendasikan menu sesuai selera.',
        ]),
        r('Barista', 'Kedai Senja Contoh', 'Mar 2021 - Mei 2022', [
          'Menyiapkan pesanan dan menjaga kecepatan penyajian saat akhir pekan yang ramai.',
          'Mengecek stok biji kopi, susu, dan sirup lalu mencatat kebutuhan pembelian.',
        ]),
        r('Crew Kedai (Paruh Waktu)', 'Kedai Teh Nusantara Contoh', 'Jul 2020 - Feb 2021', ['Membantu penyajian minuman dan membersihkan area pelanggan.']),
      ],
      proyek: [r('Pengembangan Menu Musiman', 'Kopi Kina Contoh', '2023', ['Ikut menguji resep minuman musiman dan menyusun panduan penyajian untuk tim bar.'])],
      pendidikan: [pend('SMA Jurusan IPS', 'SMA Negeri 2 Contoh', '2017 - 2020')],
      keterampilan: ['Ekstraksi espresso', 'Latte art dasar', 'Manual brew', 'Pelayanan pelanggan', 'Kebersihan area bar', 'Kerja cepat saat ramai', 'Pengecekan stok'],
      sertifikasi: [sert('Pelatihan Dasar Barista', 'Akademi Kopi Contoh', '2022'), sert('Pelatihan Layanan Prima', 'Lembaga Pelatihan Contoh', '2021')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Percakapan sederhana')],
    }),
  driver: () =>
    dasar({
      identitas: { nama: 'Slamet Riyadi', posisi: 'Driver & Kurir', telepon: '0821-7788-2200', email: 'slamet.riyadi@contoh.email', kota: 'Bekasi' },
      ringkasan:
        'Driver dengan pengalaman enam tahun mengantar barang untuk distribusi dan ekspedisi. Terbiasa merencanakan rute, merawat kendaraan, dan memastikan barang sampai tepat waktu dengan bukti serah terima yang rapi. Memiliki SIM A dan SIM B1.',
      pengalaman: [
        r('Driver Pengiriman', 'PT Distribusi Cepat Contoh', 'Mar 2021 - Sekarang', [
          'Mengemudikan truk engkel untuk pengiriman ke wilayah Jabodetabek sesuai jadwal rute.',
          'Memeriksa kondisi kendaraan sebelum berangkat dan melaporkan kerusakan ke bengkel.',
          'Mencatat bukti serah terima dan menyetor dokumen pengiriman setiap hari.',
        ]),
        r('Kurir Antar Paket', 'CV Ekspedisi Andalan', 'Jan 2018 - Feb 2021', [
          'Mengantar paket ke alamat tujuan di area yang ditentukan dan memastikan penerimanya sesuai.',
          'Menjaga catatan antaran harian dan menyelesaikan paket yang gagal kirim pada hari berikutnya.',
        ]),
        r('Helper Pengiriman', 'PT Sumber Pangan Contoh', 'Jun 2016 - Des 2017', ['Membantu bongkar muat barang dan menata muatan di kendaraan.']),
      ],
      pendidikan: [pend('SMK Teknik Otomotif', 'SMK Negeri 3 Contoh', '2013 - 2016')],
      keterampilan: ['Mengemudi truk engkel', 'Perencanaan rute', 'Perawatan kendaraan dasar', 'Pengetahuan rute Jabodetabek', 'Serah terima barang', 'Pencatatan pengiriman', 'Disiplin waktu'],
      sertifikasi: [sert('SIM A', 'Satlantas Contoh', 'Berlaku 2027'), sert('SIM B1', 'Satlantas Contoh', 'Berlaku 2027'), sert('Pelatihan Mengemudi Defensif', 'Lembaga Keselamatan Berkendara Contoh', '2022')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif')],
    }),
  it: () =>
    dasar({
      identitas: { nama: 'Fikri Maulana', posisi: 'IT Support & Web Developer', telepon: '0813-5544-3322', email: 'fikri.maulana@contoh.email', kota: 'Bandung' },
      ringkasan:
        'IT support dan pengembang web junior dengan pengalaman menangani perangkat kantor, jaringan lokal, dan membangun situs untuk usaha kecil. Terbiasa mencari akar masalah, mendokumentasikan solusi, dan belajar teknologi baru dengan cepat.',
      pengalaman: [
        r('IT Support', 'PT Solusi Niaga Contoh', 'Feb 2022 - Sekarang', [
          'Menangani permintaan dukungan untuk komputer, printer, email, dan jaringan lokal kantor.',
          'Memasang dan memperbarui perangkat lunak serta melakukan pencadangan data rutin.',
          'Mendokumentasikan solusi masalah yang sering terjadi agar bisa dipakai tim.',
        ]),
        r('Junior Web Developer', 'Studio Digital Contoh', 'Jan 2020 - Jan 2022', [
          'Membangun halaman situs perusahaan dan toko online sederhana untuk klien UMKM.',
          'Memperbaiki bug tampilan dan menyesuaikan situs agar nyaman dibuka di ponsel.',
        ]),
        r('IT Intern', 'Dinas Komunikasi Contoh', 'Jul 2019 - Des 2019', ['Membantu pemeliharaan komputer dan jaringan serta pendataan aset perangkat.']),
      ],
      proyek: [
        r('Situs Toko Online Kerajinan', 'Proyek Klien', '2023', ['Membangun katalog produk dan halaman pemesanan memakai HTML, CSS, dan JavaScript.']),
        r('Aplikasi Pencatat Inventaris Kantor', 'Proyek Pribadi', '2022', ['Membuat aplikasi web sederhana untuk mencatat barang masuk dan keluar dengan basis data SQL.']),
        r('Otomasi Laporan Mingguan', 'PT Solusi Niaga Contoh', '2023', ['Membuat skrip untuk merekap data tiket dukungan menjadi laporan mingguan.']),
      ],
      pendidikan: [pend('D3 Teknik Informatika', 'Politeknik Negeri Contoh', '2016 - 2019', 'IPK 3,45 dari 4,00')],
      keterampilan: ['Troubleshooting perangkat', 'Jaringan LAN', 'Windows dan Linux dasar', 'HTML dan CSS', 'JavaScript dasar', 'SQL dasar', 'Git'],
      sertifikasi: [sert('Dasar Jaringan Komputer', 'Akademi Jaringan Contoh', '2020'), sert('Dasar Pengembangan Web', 'Platform Belajar Contoh', '2021')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Membaca dokumentasi teknis')],
    }),
  digital: () =>
    dasar({
      identitas: { nama: 'Nadia Putri Lestari', posisi: 'Digital Marketing & Content Creator', telepon: '0812-3456-7816', email: 'nadia.lestari@contoh.email', kota: 'Bandung' },
      ringkasan:
        'Digital marketer dengan pengalaman mengelola media sosial dan iklan digital untuk usaha ritel dan kuliner. Terbiasa menyusun kalender konten, menulis copy, dan mengevaluasi hasil kampanye.',
      pengalaman: [
        r('Digital Marketing Specialist', 'PT Ruang Niaga Digital', 'Mar 2022 - Sekarang', [
          'Menyusun kalender konten Instagram dan TikTok setiap bulan.',
          'Menjalankan iklan Meta Ads dan memantau biaya serta hasilnya.',
          'Membuat laporan performa konten dan kampanye mingguan.',
        ]),
        r('Social Media Admin', 'CV Rasa Kita', 'Jan 2020 - Feb 2022', [
          'Menulis caption, membalas pesan, dan menjadwalkan unggahan.',
          'Mengambil foto dan video pendek produk untuk promosi.',
        ]),
      ],
      proyek: [
        r('Kampanye Peluncuran Menu Baru', 'CV Rasa Kita', '2021', ['Menyiapkan konsep konten, copy, dan jadwal tayang selama tiga minggu.']),
        r('Konten Video Pendek Toko Daring', 'Proyek Lepas', '2023', ['Membuat naskah dan menyunting video produk untuk TikTok dan Reels.']),
      ],
      pendidikan: [pend('S1 Ilmu Komunikasi', 'Universitas Contoh Nusantara', '2015 - 2019', 'IPK 3,48 dari 4,00')],
      keterampilan: ['Meta Ads', 'Google Analytics', 'Copywriting', 'Perencanaan konten', 'Canva', 'CapCut', 'SEO dasar'],
      sertifikasi: [sert('Pelatihan Pemasaran Digital', 'Akademi Digital Contoh', '2022')],
      organisasi: [],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
  kreatif: () =>
    dasar({
      identitas: { nama: 'Dimas Arya Pratama', posisi: 'Desainer Grafis & Konten', telepon: '0812-3456-7890', email: 'dimas.pratama@contoh.email', kota: 'Bandung' },
      ringkasan:
        'Desainer grafis dan kreator konten dengan pengalaman membuat identitas visual, materi promosi, dan video pendek untuk usaha kecil dan menengah. Terbiasa bekerja sesuai tenggat dan berdiskusi langsung dengan klien.',
      pengalaman: [
        r('Desainer Grafis & Konten', 'Studio Kreasi Nusantara', 'Mar 2022 - Sekarang', [
          'Merancang identitas visual, poster, dan materi media sosial untuk klien UMKM.',
          'Menyunting video pendek untuk kampanye produk.',
          'Menyiapkan file akhir siap cetak dan siap unggah.',
        ]),
        r('Desainer Grafis', 'CV Warna Kota', 'Jan 2020 - Feb 2022', [
          'Membuat spanduk, brosur, dan kemasan produk sesuai arahan klien.',
          'Menyelesaikan revisi desain dalam waktu yang disepakati.',
        ]),
        r('Magang Desain', 'Percetakan Cahaya Contoh', 'Jul 2019 - Des 2019', ['Membantu menyiapkan file cetak dan memeriksa kesesuaian warna.']),
      ],
      proyek: [
        r('Rebranding Kedai Kopi Lokal', 'Proyek Klien', '2023', ['Merancang logo, palet warna, dan kemasan gelas untuk tiga cabang kedai.']),
        r('Kampanye Media Sosial Festival Kuliner', 'Proyek Klien', '2023', ['Membuat 30 materi visual dan video pendek untuk empat minggu kampanye.']),
        r('Desain Katalog Produk Kerajinan', 'Proyek Klien', '2022', ['Menata 48 halaman katalog cetak dan versi digital.']),
      ],
      pendidikan: [pend('S1 Desain Komunikasi Visual', 'Universitas Contoh Nusantara', '2016 - 2020', 'IPK 3,62 dari 4,00')],
      keterampilan: ['Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'Penyuntingan video', 'Fotografi dasar', 'Penulisan konten', 'Canva'],
      sertifikasi: [sert('Dasar UI/UX Design', 'Akademi Desain Contoh', '2023')],
      organisasi: [r('Ketua Divisi Publikasi', 'Himpunan Mahasiswa DKV', '2018 - 2019', ['Mengkoordinasikan poster dan konten media sosial untuk seluruh kegiatan himpunan.'])],
      bahasa: [bhs('Bahasa Indonesia', 'Aktif'), bhs('Bahasa Inggris', 'Menengah')],
    }),
};

const PETA: Record<TemplateId, Kunci> = {
  ats: 'admin',
  'ats-signature': 'hr',
  'office-admin': 'admin',
  'office-pro': 'akuntansi',
  'finance-accounting': 'akuntansi',
  'it-digital': 'it',
  'government-bumn': 'admin',
  'creative-portfolio': 'kreatif',
  'sales-impact': 'sales',
  'service-studio': 'kasir',
  'industrial-operator': 'produksi',
  'logistics-transport': 'driver',
  'engineering-technical': 'teknisi',
  'fresh-start': 'fresh',
  'education-professional': 'guru',
  'healthcare-professional': 'kesehatan',
  creative: 'kasir',
  elegan: 'hr',
  'creative-folio': 'digital',
};

// Desain umum: contohnya mengikuti profesi pengguna. Desain bidang khusus hanya mengikuti profesi yang memang
// menyarankannya; di luar itu dipakai contoh bidang desainnya (mis. Digital Marketing tidak diisi data akuntansi).
const TEMPLATE_UMUM: TemplateId[] = ['ats', 'ats-signature', 'office-admin', 'office-pro', 'fresh-start', 'government-bumn'];

// Profil profesi -> dataset contoh. Semua 16 profil punya dataset sendiri.
const DATA_PROFIL: Record<string, Kunci> = {
  admin: 'admin',
  akuntansi: 'akuntansi',
  hr: 'hr',
  sales: 'sales',
  cs: 'cs',
  kasir: 'kasir',
  barista: 'barista',
  produksi: 'produksi',
  gudang: 'gudang',
  driver: 'driver',
  teknisi: 'teknisi',
  fresh: 'fresh',
  guru: 'guru',
  kesehatan: 'kesehatan',
  it: 'it',
  kreatif: 'kreatif',
};

/**
 * CV contoh lengkap untuk preview katalog satu template. Selalu penuh, tidak bergantung pada data pengguna.
 * Bila profil profesi diberikan, isinya memakai contoh profesi itu supaya relevan dengan pengguna; bila tidak,
 * dipakai contoh bawaan yang paling cocok dengan desainnya. Data ini tidak pernah masuk ke CV pengguna.
 */
export function contohKatalog(template: TemplateId, profilId?: string | null): CvData {
  n = 0;
  const info = infoTemplate(template);
  // Digital Marketing selalu memakai contohnya sendiri, meski disarankan juga untuk profesi Sales dan Kreatif.
  const ikutProfil = !!profilId && template !== 'creative-folio' && (TEMPLATE_UMUM.includes(template) || (info.profil as string[]).includes(profilId));
  const kunci: Kunci = (ikutProfil ? DATA_PROFIL[profilId!] : undefined) ?? PETA[template] ?? 'admin';
  const isi = DATA[kunci]();
  return {
    ...isi,
    template,
    sembunyikan: [],
    contoh: true,
    identitas: { ...isi.identitas, tampilFoto: info.foto === 'opsional' },
  } as CvData;
}
