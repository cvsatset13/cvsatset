// Tipe data inti CVSatSet.

export type TemplateId =
  // Id lama 'modern' dan 'ats-editorial' sudah diganti; data lama dipetakan lewat ALIAS_TEMPLATE_LAMA (templates.ts).
  | 'ats'
  | 'ats-signature'
  | 'office-admin'
  | 'office-pro'
  | 'finance-accounting'
  | 'it-digital'
  | 'government-bumn'
  | 'creative-portfolio'
  | 'creative'
  | 'elegan'
  | 'fresh-start'
  | 'service-studio'
  | 'creative-folio'
  | 'sales-impact'
  | 'industrial-operator'
  | 'logistics-transport'
  | 'engineering-technical'
  | 'education-professional'
  | 'healthcare-professional';
export type PaketId = 'express' | 'siap_melamar' | 'profesional';

export interface RiwayatItem {
  id: string;
  posisi: string; // jabatan / peran
  tempat: string; // perusahaan / organisasi / proyek
  periode: string;
  butir: string[]; // poin deskripsi
}

export interface PendidikanItem {
  id: string;
  jenjang: string;
  institusi: string;
  tahun: string;
  detail: string;
}

export interface SertifikasiItem {
  id: string;
  nama: string;
  penerbit: string;
  tahun: string;
}

export interface BahasaItem {
  id: string;
  nama: string;
  level: string;
}

export interface Identitas {
  nama: string;
  posisi: string;
  telepon: string;
  email: string;
  kota: string;
  foto?: string; // dataURL (opsional)
  tampilFoto?: boolean; // false = foto tetap tersimpan di perangkat tetapi tidak dicetak di CV
}

export type BagianKunci =
  | 'ringkasan'
  | 'pengalaman'
  | 'magang'
  | 'organisasi'
  | 'proyek'
  | 'pendidikan'
  | 'keterampilan'
  | 'sertifikasi'
  | 'bahasa';

export interface CvData {
  identitas: Identitas;
  ringkasan: string;
  pengalaman: RiwayatItem[];
  magang: RiwayatItem[];
  organisasi: RiwayatItem[];
  proyek: RiwayatItem[];
  pendidikan: PendidikanItem[];
  keterampilan: string[];
  sertifikasi: SertifikasiItem[];
  bahasa: BahasaItem[];
  sembunyikan: BagianKunci[];
  template: TemplateId;
  // true selama isi CV masih berasal dari preset contoh (belum diganti pengguna).
  contoh?: boolean;
  // Mode "Saya belum punya pengalaman kerja".
  tanpaPengalaman?: boolean;
  // Profil profesi terpilih (id dari profesi.ts). Menentukan urutan bagian dan saran isi; bukan desain.
  profesiId?: string | null;
  // Urutan bagian utama pilihan pengguna. Kosong/tidak ada = ikuti rekomendasi profil.
  urutanBagian?: string[];
}

export interface InfoPaket {
  id: PaketId;
  nama: string;
  harga: number;
  aktif: boolean;
  rekomendasi?: boolean;
  fitur: string[];
}

export const PAKET: Record<PaketId, InfoPaket> = {
  express: {
    id: 'express',
    nama: 'CV Express',
    harga: 5000,
    aktif: true,
    fitur: [
      'Satu CV profesional',
      'Semua template Standard',
      'Ekspor PDF (teks dapat diseleksi)',
      'Ekspor JPEG HD',
      'Revisi & unduh ulang tanpa biaya tambahan',
      'Tanpa registrasi, tanpa langganan',
    ],
  },
  siap_melamar: {
    id: 'siap_melamar',
    nama: 'Siap Melamar',
    harga: 9900,
    aktif: false, // belum ditawarkan; aktifkan lagi bila paket surat lamaran sudah siap dijual
    fitur: [
      'Seluruh fasilitas CV Express',
      'Surat lamaran sesuai posisi yang dituju',
      'Isi email lamaran siap pakai',
      'Contoh kalimat lamaran profesional (dapat diedit)',
      'Ekspor seluruh dokumen paket',
    ],
  },
  profesional: {
    id: 'profesional',
    nama: 'Profesional',
    harga: 19900,
    aktif: false,
    fitur: [
      'Seluruh fasilitas Siap Melamar',
      'Beberapa versi CV untuk posisi berbeda',
      'Penyesuaian ringkasan profil per posisi',
      'Pemeriksaan relevansi kata kunci lowongan',
      'Rekomendasi perbaikan CV',
    ],
  },
};

export const UID = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function formatRupiah(n: number): string {
  return 'Rp' + n.toLocaleString('id-ID');
}

export function cvKosong(): CvData {
  return {
    identitas: { nama: '', posisi: '', telepon: '', email: '', kota: '' },
    ringkasan: '',
    pengalaman: [],
    magang: [],
    organisasi: [],
    proyek: [],
    pendidikan: [],
    keterampilan: [],
    sertifikasi: [],
    bahasa: [],
    sembunyikan: [],
    template: 'ats',
  };
}

// Bagian daftar yang memakai struktur RiwayatItem.
export const BAGIAN_RIWAYAT: { kunci: 'pengalaman' | 'magang' | 'organisasi' | 'proyek'; label: string; labelTempat: string }[] = [
  { kunci: 'pengalaman', label: 'Pengalaman Kerja', labelTempat: 'Nama perusahaan' },
  { kunci: 'magang', label: 'Magang / Praktik Kerja', labelTempat: 'Nama perusahaan / instansi' },
  { kunci: 'organisasi', label: 'Organisasi & Kepanitiaan', labelTempat: 'Nama organisasi' },
  { kunci: 'proyek', label: 'Proyek', labelTempat: 'Nama proyek / tugas akhir' },
];
