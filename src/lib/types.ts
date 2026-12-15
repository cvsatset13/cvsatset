/**
 * Skema data CV resmi CV SatSet.
 * Kontrak ini diambil dari template "Elegan Profesional" (nama kolom berbahasa Indonesia)
 * dan dipakai oleh seluruh template, formulir, penyimpanan lokal, dan ekspor.
 */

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
export type PresetId = 'admin' | 'kasir' | 'barista' | 'fresh';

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

export type IkonNama = 'orang' | 'kerja' | 'pendidikan' | 'tim' | 'folder' | 'sertifikat';

/** Pengalaman kerja, magang, organisasi, proyek. */
export interface Riwayat {
  id: string;
  posisi: string;
  tempat: string;
  periode: string;
  butir: string[];
}

export interface Pendidikan {
  id: string;
  jenjang: string;
  institusi: string;
  tahun: string;
  detail: string;
}

export interface Sertifikasi {
  id: string;
  nama: string;
  penerbit: string;
  tahun: string;
}

export interface Bahasa {
  id: string;
  nama: string;
  level: string;
}

export interface Keterampilan {
  id: string;
  nama: string;
}

export interface Identitas {
  nama: string;
  posisi: string;
  telepon: string;
  email: string;
  kota: string;
  /** Data URL JPEG/PNG. Kosong = tanpa foto (template menampilkan inisial bila perlu). */
  foto: string;
  tampilFoto: boolean;
}

export interface CvData {
  versi: 1;
  /** ID acak 12 karakter; mengikat hak akses pembayaran ke CV ini. */
  id: string;
  template: TemplateId;
  /** Preset asal data contoh; null bila CV dimulai dari kosong. */
  presetId: PresetId | null;
  /** Mode "Saya belum punya pengalaman kerja". */
  tanpaPengalaman: boolean;
  /** Profil profesi terpilih (menentukan urutan bagian dan saran isi). Null = belum memilih. */
  profesiId?: string | null;
  /** Urutan bagian utama pilihan pengguna. Kosong = ikuti rekomendasi profil. */
  urutanBagian?: string[];
  identitas: Identitas;
  ringkasan: string;
  pengalaman: Riwayat[];
  magang: Riwayat[];
  organisasi: Riwayat[];
  proyek: Riwayat[];
  pendidikan: Pendidikan[];
  keterampilan: Keterampilan[];
  bahasa: Bahasa[];
  sertifikasi: Sertifikasi[];
  /** Bagian yang disembunyikan dari hasil CV. */
  sembunyikan: BagianKunci[];
  diperbarui: number;
}
