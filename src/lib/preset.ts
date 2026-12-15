// Preset contoh CV per profesi. SELURUH data di sini adalah CONTOH fiktif
// untuk membantu pengguna memahami isi yang perlu ditulis, bukan fakta pengguna.
import { CvData, cvKosong, RiwayatItem, UID } from './tipe';

function r(posisi: string, tempat: string, periode: string, butir: string[]): RiwayatItem {
  return { id: UID(), posisi, tempat, periode, butir };
}

export interface InfoPreset {
  id: string;
  label: string;
  posisiTarget: string;
  catatan: string;
  data: () => CvData;
}

const PRESET_MENTAH: InfoPreset[] = [
  {
    id: 'admin',
    label: 'Contoh Admin',
    posisiTarget: 'Admin Staff',
    catatan: 'Contoh untuk pelamar posisi administrasi perkantoran.',
    data: () => ({
      ...cvKosong(),
      template: 'office-admin',
      identitas: {
        nama: 'Rina Kartika',
        posisi: 'Admin Staff',
        telepon: '0812-3456-7890',
        email: 'rina.kartika@contoh.email',
        kota: 'Jakarta',
      },
      ringkasan:
        'Admin staff dengan pengalaman menangani administrasi kantor, pengarsipan dokumen, dan input data. Terbiasa bekerja dengan Microsoft Excel dan teliti dalam mengelola dokumen administrasi harian.',
      pengalaman: [
        r('Admin Staff', 'PT Sinar Niaga', 'Mar 2022 - Sekarang', [
          'Mengelola surat masuk dan keluar serta mengarsipkan dokumen perusahaan.',
          'Melakukan input data penjualan harian ke dalam sistem dan laporan Excel.',
          'Membantu menyiapkan laporan bulanan untuk manajer administrasi.',
        ]),
        r('Administrasi (Magang)', 'CV Mitra Abadi', 'Jul 2021 - Des 2021', [
          'Membantu proses input data dan pengarsipan dokumen.',
          'Mendata kehadiran karyawan harian.',
        ]),
      ],
      pendidikan: [
        { id: UID(), jenjang: 'SMK Administrasi Perkantoran', institusi: 'SMK Negeri 13 Jakarta', tahun: '2018 - 2021', detail: '' },
      ],
      keterampilan: ['Microsoft Excel', 'Microsoft Word', 'Input data', 'Pengarsipan', 'Google Workspace'],
      bahasa: [
        { id: UID(), nama: 'Bahasa Indonesia', level: 'Aktif' },
        { id: UID(), nama: 'Bahasa Inggris', level: 'Pasif' },
      ],
    }),
  },
  {
    id: 'kasir',
    label: 'Contoh Kasir',
    posisiTarget: 'Kasir',
    catatan: 'Contoh untuk pelamar posisi kasir retail atau minimarket.',
    data: () => ({
      ...cvKosong(),
      template: 'creative',
      identitas: {
        nama: 'Dewi Lestari',
        posisi: 'Kasir',
        telepon: '0813-2211-9090',
        email: 'dewi.lestari@contoh.email',
        kota: 'Bandung',
      },
      ringkasan:
        'Kasir dengan pengalaman di retail modern. Teliti dalam menghitung uang dan terbiasa melayani pelanggan dengan ramah meskipun dalam kondisi antrean padat.',
      pengalaman: [
        r('Kasir', 'Toko Retail Sejahtera', 'Jan 2023 - Sekarang', [
          'Melayani transaksi pelanggan di kasir setiap shift.',
          'Memeriksa kas awal dan akhir shift agar sesuai dengan catatan penjualan.',
          'Membantu merapikan etalase dan mengecek stok produk.',
        ]),
      ],
      pendidikan: [
        { id: UID(), jenjang: 'SMK Akuntansi', institusi: 'SMK Negeri 2 Bandung', tahun: '2020 - 2022', detail: '' },
      ],
      keterampilan: ['Mengoperasikan mesin kasir (POS)', 'Perhitungan uang cepat', 'Pelayanan pelanggan', 'Microsoft Excel dasar'],
      bahasa: [{ id: UID(), nama: 'Bahasa Indonesia', level: 'Aktif' }],
    }),
  },
  {
    id: 'barista',
    label: 'Contoh Barista',
    posisiTarget: 'Barista',
    catatan: 'Contoh untuk pelamar posisi barista coffee shop.',
    data: () => ({
      ...cvKosong(),
      template: 'creative',
      identitas: {
        nama: 'Andi Prasetyo',
        posisi: 'Barista',
        telepon: '0857-8899-1020',
        email: 'andi.prasetyo@contoh.email',
        kota: 'Yogyakarta',
      },
      ringkasan:
        'Barista dengan pengalaman di coffee shop. Terbiasa menyajikan minuman berbasis espresso dan manual brew, menjaga kebersihan area bar, serta ramah kepada pelanggan.',
      pengalaman: [
        r('Barista', 'Kopi Kina', 'Jun 2023 - Sekarang', [
          'Menyiapkan menu espresso-based dan manual brew sesuai standar racikan.',
          'Menjaga kebersihan mesin espresso, grinder, dan area bar setiap shift.',
          'Melayani pelanggan dan membantu merekomendasikan menu.',
        ]),
      ],
      pendidikan: [
        { id: UID(), jenjang: 'SMA', institusi: 'SMA Negeri 3 Yogyakarta', tahun: '2019 - 2022', detail: '' },
      ],
      sertifikasi: [{ id: UID(), nama: 'Pelatihan Dasar Barista', penerbit: 'Kopi academy (contoh)', tahun: '2023' }],
      keterampilan: ['Ekstraksi espresso', 'Latte art dasar', 'Manual brew', 'Kerja tim', 'Kecepatan saat jam sibuk'],
      bahasa: [
        { id: UID(), nama: 'Bahasa Indonesia', level: 'Aktif' },
        { id: UID(), nama: 'Bahasa Inggris', level: 'Konversasi sederhana' },
      ],
    }),
  },
  {
    id: 'fresh_graduate',
    label: 'Contoh Fresh Graduate',
    posisiTarget: 'Staff Gudang / Admin',
    catatan: 'Contoh untuk lulusan baru yang belum punya pengalaman kerja formal.',
    data: () => ({
      ...cvKosong(),
      template: 'ats',
      tanpaPengalaman: true,
      identitas: {
        nama: 'Budi Santoso',
        posisi: 'Staff Gudang',
        telepon: '0812-7788-3344',
        email: 'budi.santoso@contoh.email',
        kota: 'Surabaya',
      },
      ringkasan:
        'Lulusan baru SMK Logistik yang aktif di organisasi sekolah dan terbiasa bekerja dalam tim. Memiliki ketertarikan pada pengelolaan gudang dan siap belajar hal baru dengan cepat.',
      organisasi: [
        r('Anggota Divisi Acara', 'OSIS SMK Negeri 4 Surabaya', '2021 - 2022', [
          'Membantu menyiapkan kegiatan pentas seni sekolah.',
          'Mengkoordinasikan pembagian tugas panitia saat acara berlangsung.',
        ]),
      ],
      proyek: [
        r('Proyek Praktik Manajemen Logistik', 'SMK Negeri 4 Surabaya', '2022', [
          'Membuat simulasi tata letak penyimpanan barang untuk mempercepat pengambilan barang.',
          'Mendokumentasikan hasil proyek dalam laporan praktik kejuruan.',
        ]),
      ],
      pendidikan: [
        { id: UID(), jenjang: 'SMK Logistik', institusi: 'SMK Negeri 4 Surabaya', tahun: '2020 - 2023', detail: '' },
      ],
      keterampilan: ['Microsoft Excel dasar', 'Komunikasi', 'Kerja tim', 'Disiplin waktu'],
      bahasa: [{ id: UID(), nama: 'Bahasa Indonesia', level: 'Aktif' }],
    }),
  },
];

// Semua preset otomatis ditandai sebagai CONTOH agar antarmuka dapat memperingatkan pengguna
// untuk mengganti data sebelum mengunduh.
export const PRESET: InfoPreset[] = PRESET_MENTAH.map((p) => ({
  ...p,
  data: () => ({ ...p.data(), contoh: true }),
}));

export function ambilPreset(id: string): InfoPreset | undefined {
  return PRESET.find((p) => p.id === id);
}
