// Panduan menulis konten CV: saran dan contoh kontekstual.
// Semua saran hanya contoh yang dapat diedit pengguna — tidak mengarang pengalaman.

import { sisaContoh } from './sisaContoh';
import { galatEmail, galatTelepon } from './validasiKontak';

export interface BantuanBagian {
  judul: string;
  tips: string[];
  contoh?: string;
}

export function bantuanRingkasan(posisi: string): BantuanBagian {
  const p = posisi || 'posisi yang dituju';
  return {
    judul: 'Ringkasan Profil',
    tips: [
      'Tulis 2-3 kalimat: siapa kamu, pengalaman/latar belakang utama, dan kelebihan yang relevan.',
      'Sebutkan posisi yang dituju agar relevan dengan lamaran.',
      'Jangan mengklaim kemampuan atau pengalaman yang belum kamu miliki.',
    ],
    contoh: `Contoh: "Lulusan baru ${p} yang terbiasa bekerja dalam tim dan teliti dalam mengerjakan tugas. Siap belajar dan berkontribusi dari hari pertama." — ganti dengan gambaran dirimu sendiri.`,
  };
}

// Kerangka ringkasan dengan tanda [ ] yang HARUS diisi pengguna. Tidak mengarang pengalaman atau angka.
export function kerangkaRingkasan(posisi: string, tanpaPengalaman: boolean): string {
  const p = posisi.trim() || '[posisi yang dituju]';
  if (tanpaPengalaman) {
    return `Lulusan [jenjang/jurusan] yang tertarik bekerja sebagai ${p}. Pernah terlibat dalam [organisasi, proyek, atau kegiatan yang benar-benar kamu ikuti] dan terbiasa [sikap kerja yang sesuai dirimu]. Siap belajar dan berkontribusi.`;
  }
  return `${p} dengan pengalaman di [bidang atau tempat kerja]. Terbiasa [tugas utama yang benar-benar kamu kerjakan] dan [sikap kerja yang sesuai dirimu]. Mencari kesempatan untuk berkontribusi sebagai ${p}.`;
}

export const BANTUAN_UMUM: Record<string, BantuanBagian> = {
  pengalaman: {
    judul: 'Pengalaman Kerja',
    tips: [
      'Gunakan format: jabatan - perusahaan - periode.',
      'Tulis tugas harian sebagai poin singkat, mulai dengan kata kerja (misal: "Melayani", "Mengelola").',
      'Sertakan tanggung jawab yang benar-benar kamu kerjakan. Jangan menambah angka pencapaian yang tidak nyata.',
    ],
    contoh: 'Contoh poin: "Melayani transaksi pelanggan dan memastikan kas sesuai di akhir shift."',
  },
  magang: {
    judul: 'Magang / Praktik Kerja',
    tips: ['Magang tetap dihitung sebagai pengalaman. Tulis seperti pengalaman kerja biasa.', 'Sebutkan nama instansi dan durasi magang.'],
  },
  organisasi: {
    judul: 'Organisasi & Kepanitiaan',
    tips: ['Cocok bagi yang belum bekerja: organisasi sekolah/kampus, kepanitiaan, komunitas.', 'Tulis peran kamu dan apa yang kamu kerjakan di dalamnya.'],
    contoh: 'Contoh: "Anggota Divisi Acara - OSIS. Membantu menyiapkan acara sekolah dan mengoordinasi panitia."',
  },
  proyek: {
    judul: 'Proyek',
    tips: ['Tulis proyek sekolah/kampus, tugas akhir, atau usaha pribadi.', 'Jelaskan apa yang kamu buat dan hasilnya.'],
  },
  pendidikan: {
    judul: 'Pendidikan',
    tips: ['Tulis dari pendidikan terakhir. Sebutkan jenjang, nama sekolah/kampus, dan tahun.', 'Tambahkan nilai/jurusan bila relevan dan membanggakan.'],
  },
  keterampilan: {
    judul: 'Keterampilan',
    tips: ['Tulis keterampilan yang benar-benar kamu kuasai, pisahkan dengan koma.', 'Sesuaikan dengan posisi yang dituju. Jangan asal menambah banyak.'],
  },
  sertifikasi: {
    judul: 'Sertifikasi & Pelatihan',
    tips: ['Tulis pelatihan/sertifikat yang pernah kamu ikuti, termasuk pelatihan online.', 'Kosongkan/sembunyikan bagian ini jika belum ada.'],
  },
  bahasa: {
    judul: 'Bahasa',
    tips: ['Sebutkan bahasa dan tingkat kemampuanmu secara jujur (aktif, pasif, konversasi).'],
  },
};

export interface PaketKeterampilan {
  posisi: string;
  kata: string[];
}

// Kandidat keterampilan umum per jenis posisi — hanya saran, pengguna memilih yang benar-benar dikuasai.
export const KETERAMPILAN_SARAN: PaketKeterampilan[] = [
  {
    posisi: 'admin',
    kata: ['Microsoft Excel', 'Microsoft Word', 'Input data', 'Pengarsipan dokumen', 'Google Workspace', 'Surat-menyurat', 'Penjadwalan'],
  },
  {
    posisi: 'kasir',
    kata: ['Mesin kasir (POS)', 'Perhitungan uang', 'Pelayanan pelanggan', 'Menghitung stok', 'Microsoft Excel dasar'],
  },
  {
    posisi: 'barista',
    kata: ['Espresso', 'Latte art dasar', 'Manual brew', 'Kebersihan area bar', 'Pelayanan pelanggan', 'Kerja cepat'],
  },
  {
    posisi: 'fresh',
    kata: ['Kerja tim', 'Komunikasi', 'Disiplin waktu', 'Cepat belajar', 'Microsoft Excel dasar'],
  },
];

export function saranKeterampilan(posisi: string): string[] {
  const p = posisi.toLowerCase();
  if (p.includes('admin')) return KETERAMPILAN_SARAN[0].kata;
  if (p.includes('kasir')) return KETERAMPILAN_SARAN[1].kata;
  if (p.includes('barista')) return KETERAMPILAN_SARAN[2].kata;
  return KETERAMPILAN_SARAN[3].kata;
}

// Jalur "Saya Belum Punya Pengalaman Kerja".
export const PENGALAMAN_ALTERNATIF = [
  { bagian: 'organisasi', label: 'Organisasi / kepanitiaan sekolah atau kampus' },
  { bagian: 'proyek', label: 'Proyek sekolah / kampus / tugas akhir' },
  { bagian: 'magang', label: 'Magang atau praktik kerja lapangan (PKL)' },
  { bagian: 'sertifikasi', label: 'Pelatihan dan sertifikasi' },
  { bagian: 'keterampilan', label: 'Keterampilan dari freelance / usaha pribadi' },
] as const;

// Pemeriksaan kelengkapan CV sederhana (bukan alasan mengunci preview).
// `rinci` memuat tujuan perbaikan: `langkah` = kartu/bagian di editor yang dibuka, `field` = isian yang difokuskan.
// `saran` (teks saja) dipertahankan untuk pemanggil lama.
export interface RincianPeriksa {
  teks: string;
  langkah?: string;
  field?: string;
}

export interface HasilPeriksa {
  lengkap: boolean;
  saran: string[];
  rinci: RincianPeriksa[];
}

interface RiwayatLonggar {
  posisi?: unknown;
  tempat?: unknown;
  periode?: unknown;
  butir?: unknown;
}

const teksAda = (v: unknown): boolean => typeof v === 'string' && v.trim() !== '';

export function periksaCv(cv: CvDataLike): HasilPeriksa {
  const rinci: RincianPeriksa[] = [];
  const tambah = (teks: string, langkah?: string, field?: string) => rinci.push({ teks, langkah, field });
  const id = cv.identitas;
  const IDENTITAS = 'Identitas & kontak';
  const RINGKASAN = 'Ringkasan profil';

  if (!id.nama.trim()) tambah('Isi nama lengkap.', IDENTITAS, 'nama');
  if (!id.posisi.trim()) tambah('Isi posisi yang dituju.', IDENTITAS, 'posisi');
  if (!id.telepon.trim()) tambah('Isi nomor telepon agar perekrut bisa menghubungimu.', IDENTITAS, 'telepon');
  else {
    const g = galatTelepon(id.telepon);
    if (g) tambah(`Nomor telepon: ${g}`, IDENTITAS, 'telepon');
  }
  if (!id.email.trim()) tambah('Isi email aktif.', IDENTITAS, 'email');
  else {
    const g = galatEmail(id.email);
    if (g) tambah(`Email: ${g}`, IDENTITAS, 'email');
  }
  if (!id.kota.trim()) tambah('Isi kota domisili.', IDENTITAS, 'kota');
  if (id.tampilFoto === true && !id.foto) tambah('Kamu memilih memakai foto, tetapi belum memilih fotonya. Pilih foto, atau ubah ke "Tanpa foto".', IDENTITAS);

  const ringkasan = cv.ringkasan.trim();
  if (!ringkasan) tambah('Tulis ringkasan profil 2-3 kalimat.', RINGKASAN, 'ringkasan');
  else if (ringkasan.length < 80) tambah(`Ringkasan baru ${ringkasan.length} karakter. Tulis sekitar 2-3 kalimat (kira-kira 150 sampai 400 karakter).`, RINGKASAN, 'ringkasan');
  else if (ringkasan.length > 600) tambah(`Ringkasan ${ringkasan.length} karakter, terlalu panjang. Ringkas menjadi 2-4 kalimat (di bawah kira-kira 500 karakter).`, RINGKASAN, 'ringkasan');

  const adaPengalaman = cv.pengalaman.length + cv.magang.length + cv.organisasi.length + cv.proyek.length > 0;
  if (!adaPengalaman) tambah('Tambahkan minimal satu pengalaman, organisasi, magang, atau proyek.', 'Pengalaman');

  // Kelengkapan tiap entri riwayat: poin tugas, panjang poin, dan periode. Entri yang benar-benar kosong diabaikan.
  const riwayat = (kunci: 'pengalaman' | 'magang' | 'organisasi' | 'proyek', label: string) => {
    const daftar = (cv[kunci] as RiwayatLonggar[]).filter((it) => it && typeof it === 'object' && (teksAda(it.posisi) || teksAda(it.tempat)));
    let tanpaPoin = 0;
    let poinSingkat = 0;
    let tanpaPeriode = 0;
    for (const it of daftar) {
      const butir = (Array.isArray(it.butir) ? it.butir : []).filter(teksAda) as string[];
      if (butir.length === 0) tanpaPoin++;
      else if (butir.some((b) => b.trim().split(/\s+/).length < 3)) poinSingkat++;
      if (!teksAda(it.periode)) tanpaPeriode++;
    }
    const langkah = `bagian-${kunci}`;
    if (tanpaPoin > 0) tambah(`${label}: ${tanpaPoin} entri belum punya poin tugas. Tulis 2 sampai 4 poin per entri.`, langkah);
    if (poinSingkat > 0) tambah(`${label}: ada poin yang terlalu singkat (kurang dari 3 kata). Jelaskan apa yang kamu kerjakan.`, langkah);
    if (tanpaPeriode > 0) tambah(`${label}: ${tanpaPeriode} entri belum ada periodenya (contoh: Jan 2023 - Sekarang).`, langkah);
  };
  riwayat('pengalaman', 'Pengalaman kerja');
  riwayat('magang', 'Magang');
  riwayat('organisasi', 'Organisasi');
  riwayat('proyek', 'Proyek');

  if (cv.pendidikan.length === 0) tambah('Tambahkan riwayat pendidikan.', 'bagian-pendidikan');
  if (cv.keterampilan.length === 0) tambah('Tulis beberapa keterampilan utama.', 'bagian-keterampilan');

  // Berdasarkan kecocokan isi dengan preset, bukan penanda `contoh` (penanda itu bisa mati saat nama diganti).
  const sisa = sisaContoh(cv);
  if (sisa.length > 0) {
    tambah(`Masih ada isian CONTOH (data fiktif) di: ${sisa.map((s) => s.label).join(', ')}. Ganti dengan datamu sendiri atau hapus sebelum mengunduh.`, sisa[0].langkah);
  }
  if (/\[[^\]]*\]/.test(cv.ringkasan)) {
    tambah('Ringkasan masih berisi tanda [ ] dari kerangka. Isi dengan datamu sendiri.', RINGKASAN, 'ringkasan');
  }
  if (adaKurung([cv.pengalaman, cv.magang, cv.organisasi, cv.proyek, cv.keterampilan])) {
    tambah('Masih ada tanda [ ] pada pengalaman atau keterampilan dari saran. Isi dengan faktamu sendiri atau hapus poinnya.', 'Pengalaman');
  }
  return { lengkap: rinci.length === 0, saran: rinci.map((r) => r.teks), rinci };
}

// Mencari tanda kurung siku [ ] di nilai teks mana pun (kerangka saran yang belum diisi).
function adaKurung(v: unknown): boolean {
  if (typeof v === 'string') return /\[[^\]]+\]/.test(v);
  if (Array.isArray(v)) return v.some(adaKurung);
  if (v && typeof v === 'object') return Object.values(v as Record<string, unknown>).some(adaKurung);
  return false;
}

// Tipe minimal agar bisa dipakai lintas modul tanpa import siklik.
export interface CvDataLike {
  contoh?: boolean;
  identitas: { nama: string; posisi: string; telepon: string; email: string; kota: string; foto?: string; tampilFoto?: boolean };
  ringkasan: string;
  pengalaman: unknown[];
  magang: unknown[];
  organisasi: unknown[];
  proyek: unknown[];
  pendidikan: unknown[];
  keterampilan: string[];
}
