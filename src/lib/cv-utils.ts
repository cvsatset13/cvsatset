import type {
  Bahasa,
  BagianKunci,
  CvData,
  IkonNama,
  Keterampilan,
  Pendidikan,
  PresetId,
  Riwayat,
  Sertifikasi,
  TemplateId,
} from './types';
import { ID_TEMPLATE_AKTIF, normalisasiIdTemplate } from './templates';
import { ambilProfil, urutanBagianUtama, ID_PROFIL } from './profesi';

/* ------------------------------------------------------------------ */
/* Dasar                                                               */
/* ------------------------------------------------------------------ */

const ABC = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function buatId(panjang = 8): string {
  let hasil = '';
  const g = (globalThis as { crypto?: Crypto }).crypto;
  if (g && typeof g.getRandomValues === 'function') {
    const a = new Uint8Array(panjang);
    g.getRandomValues(a);
    for (let i = 0; i < a.length; i++) hasil += ABC[a[i] % ABC.length];
  } else {
    for (let i = 0; i < panjang; i++) hasil += ABC[Math.floor(Math.random() * ABC.length)];
  }
  return hasil;
}

export const SEMUA_TEMPLATE: TemplateId[] = ID_TEMPLATE_AKTIF;
export const SEMUA_PRESET: PresetId[] = ['admin', 'kasir', 'barista', 'fresh'];
export const SEMUA_BAGIAN: BagianKunci[] = [
  'ringkasan',
  'pengalaman',
  'magang',
  'organisasi',
  'proyek',
  'pendidikan',
  'keterampilan',
  'sertifikasi',
  'bahasa',
];

export function cvKosong(template: TemplateId = 'ats'): CvData {
  return {
    versi: 1,
    id: buatId(12),
    template,
    presetId: null,
    profesiId: null,
    urutanBagian: [],
    tanpaPengalaman: false,
    identitas: { nama: '', posisi: '', telepon: '', email: '', kota: '', foto: '', tampilFoto: true },
    ringkasan: '',
    pengalaman: [],
    magang: [],
    organisasi: [],
    proyek: [],
    pendidikan: [],
    keterampilan: [],
    bahasa: [],
    sertifikasi: [],
    sembunyikan: [],
    diperbarui: Date.now(),
  };
}

/* ------------------------------------------------------------------ */
/* Pembantu teks (lokal Indonesia)                                      */
/* ------------------------------------------------------------------ */

/** 0812-... → +62812... (hanya untuk tautan tel:, tampilan tetap sesuai ketikan pengguna). */
export function telHref(no = ''): string {
  const d = String(no).replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d;
  if (d.startsWith('0')) return '+62' + d.slice(1);
  if (d.startsWith('62')) return '+' + d;
  return d;
}

/** "Jan 2023 - Present" → "Jan 2023 – Sekarang"; "2018-2021" → "2018 – 2021". */
export function rapikanPeriode(t = ''): string {
  return String(t)
    .trim()
    .replace(/\s+[-–—]\s+/g, ' – ')
    .replace(/(\d{4})\s*[-–—]\s*(\d{4})/g, '$1 – $2')
    .replace(/\b(present|current|now|saat ini|sekarang)\b/gi, 'Sekarang');
}

export function bersihButir(b: string[] = []): string[] {
  return b.map((x) => String(x).replace(/^\s*[-\u2022*]\s*/, '').trim()).filter(Boolean);
}

export function besarkan(s: string): string {
  return s.toLocaleUpperCase('id-ID');
}

export function pecahNama(nama: string): { depan: string; belakang: string } {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  return { depan: kata[0] || '', belakang: kata.slice(1).join(' ') };
}

export function inisial(nama: string): string {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  if (!kata.length) return '?';
  return (kata[0].charAt(0) + (kata[1] ? kata[1].charAt(0) : '')).toLocaleUpperCase('id-ID');
}

/**
 * Perkiraan ukuran huruf agar satu baris pendek (mis. email) muat dalam lebar kolom.
 * Rata-rata lebar karakter Helvetica ≈ 0,52 em.
 */
export function ukuranMuat(teks: string, lebar: number, maks: number): number {
  if (!teks) return maks;
  return Math.max(6.5, Math.min(maks, lebar / (teks.length * 0.52)));
}

/* ------------------------------------------------------------------ */
/* Normalisasi untuk template                                           */
/* ------------------------------------------------------------------ */

export interface Entri {
  judul: string;
  sub: string;
  waktu: string;
  butir: string[];
  catatan: string;
}

export interface BagianUtama {
  kunci: BagianKunci;
  judul: string;
  ikon: IkonNama;
  entri: Entri[];
}

const adaIsi = (...v: string[]) => v.some((x) => x.trim() !== '');

type KunciRiwayat = 'pengalaman' | 'magang' | 'organisasi' | 'proyek';

function dariRiwayat(cv: CvData, kunci: KunciRiwayat, judul: string, ikon: IkonNama): BagianUtama {
  const tampil = !cv.sembunyikan.includes(kunci);
  const entri: Entri[] = tampil
    ? cv[kunci]
        .filter((r) => adaIsi(r.posisi, r.tempat, r.periode, ...r.butir))
        .map((r) => ({
          judul: r.posisi.trim(),
          sub: r.tempat.trim(),
          waktu: rapikanPeriode(r.periode),
          butir: bersihButir(r.butir),
          catatan: '',
        }))
    : [];
  return { kunci, judul, ikon, entri };
}

/**
 * Bagian kolom utama dalam urutan tampil. Bagian kosong/disembunyikan tidak disertakan.
 * Jika tidak ada pengalaman kerja, pendidikan dinaikkan ke posisi pertama.
 */
export function susunBagian(cv: CvData): BagianUtama[] {
  const pengalaman = dariRiwayat(cv, 'pengalaman', 'Pengalaman Kerja', 'kerja');
  const magang = dariRiwayat(cv, 'magang', 'Magang / Praktik Kerja', 'kerja');
  const organisasi = dariRiwayat(cv, 'organisasi', 'Organisasi & Kepanitiaan', 'tim');
  const proyek = dariRiwayat(cv, 'proyek', 'Proyek', 'folder');

  const pendidikan: BagianUtama = {
    kunci: 'pendidikan',
    judul: 'Pendidikan',
    ikon: 'pendidikan',
    entri: cv.sembunyikan.includes('pendidikan')
      ? []
      : cv.pendidikan
          .filter((p) => adaIsi(p.jenjang, p.institusi, p.tahun, p.detail))
          .map((p) => ({
            judul: p.jenjang.trim(),
            sub: p.institusi.trim(),
            waktu: rapikanPeriode(p.tahun),
            butir: [],
            catatan: p.detail.trim(),
          })),
  };

  const sertifikasi: BagianUtama = {
    kunci: 'sertifikasi',
    judul: 'Sertifikasi & Pelatihan',
    ikon: 'sertifikat',
    entri: cv.sembunyikan.includes('sertifikasi')
      ? []
      : cv.sertifikasi
          .filter((c) => adaIsi(c.nama, c.penerbit, c.tahun))
          .map((c) => ({
            judul: c.nama.trim(),
            sub: c.penerbit.trim(),
            waktu: rapikanPeriode(c.tahun),
            butir: [],
            catatan: '',
          })),
  };

  const peta: Record<string, BagianUtama> = { pengalaman, magang, organisasi, proyek, pendidikan, sertifikasi };
  const kustom = !!cv.urutanBagian && cv.urutanBagian.length > 0;
  let urutan: string[];
  if (kustom || ambilProfil(cv.profesiId)) {
    // Urutan pilihan pengguna, atau rekomendasi profil profesi. Tanpa pengalaman kerja, pendidikan dinaikkan
    // ke depan kecuali pengguna sendiri yang mengatur urutannya.
    urutan = urutanBagianUtama(cv.profesiId, cv.urutanBagian);
    if (!kustom && pengalaman.entri.length === 0) urutan = ['pendidikan', ...urutan.filter((k) => k !== 'pendidikan')];
  } else {
    urutan =
      pengalaman.entri.length > 0
        ? ['pengalaman', 'magang', 'organisasi', 'proyek', 'pendidikan', 'sertifikasi']
        : ['pendidikan', 'magang', 'organisasi', 'proyek', 'sertifikasi'];
  }

  return urutan.map((k) => peta[k]).filter((b): b is BagianUtama => !!b && b.entri.length > 0);
}

export function ringkasanTeks(cv: CvData): string {
  return cv.sembunyikan.includes('ringkasan') ? '' : cv.ringkasan.trim();
}

export function daftarKeterampilan(cv: CvData): string[] {
  if (cv.sembunyikan.includes('keterampilan')) return [];
  return cv.keterampilan.map((s) => s.nama.trim()).filter(Boolean);
}

export function daftarBahasa(cv: CvData): { nama: string; level: string }[] {
  if (cv.sembunyikan.includes('bahasa')) return [];
  return cv.bahasa
    .filter((b) => b.nama.trim())
    .map((b) => ({ nama: b.nama.trim(), level: b.level.trim() }));
}

export interface BarisKontak {
  jenis: 'tel' | 'email' | 'teks';
  teks: string;
  href?: string;
}

export function kontakBaris(cv: CvData): BarisKontak[] {
  const { telepon, email, kota } = cv.identitas;
  const hasil: BarisKontak[] = [];
  if (telepon.trim()) hasil.push({ jenis: 'tel', teks: telepon.trim(), href: 'tel:' + telHref(telepon) });
  if (email.trim()) hasil.push({ jenis: 'email', teks: email.trim(), href: 'mailto:' + email.trim() });
  if (kota.trim()) hasil.push({ jenis: 'teks', teks: kota.trim() });
  return hasil;
}

export function punyaFoto(cv: CvData): boolean {
  return cv.identitas.tampilFoto !== false && cv.identitas.foto.length > 0;
}

/* ------------------------------------------------------------------ */
/* Adaptive layout                                                      */
/* ------------------------------------------------------------------ */

export interface Skala {
  /** Pengali ukuran huruf (1 - 1,3). */
  f: number;
  /** Pengali jarak vertikal (1 - 1,42); mengikuti huruf, bukan peregangan. */
  j: number;
  mode: 'minimal' | 'ringan' | 'normal' | 'padat';
  /** Perkiraan jumlah baris isi (halaman penuh sekitar 70). */
  baris: number;
  /** Jumlah entri pada bagian utama. */
  entri: number;
}

/**
 * Mengukur banyak isi CV dan memberi pengali ukuran huruf dan jarak. Isi sedikit = jarak dan ukuran sedikit
 * dilonggarkan supaya halaman terisi proporsional. Isi banyak = pengali 1 (tidak pernah diperkecil; konten mengalir
 * ke halaman berikutnya). Pengali hanya penyesuaian halus; penyusunan ulang bagian dilakukan oleh tiap template.
 */
export function skalaKonten(cv: CvData): Skala {
  const bagian = susunBagian(cv);
  let baris = 0;
  let entri = 0;
  const r = ringkasanTeks(cv);
  if (r) baris += 2 + Math.ceil(r.length / 95);
  for (const b of bagian) {
    baris += 2;
    for (const e of b.entri) {
      entri++;
      baris += 2;
      for (const x of e.butir) baris += Math.max(1, Math.ceil(x.length / 85));
      if (e.catatan) baris += 1;
    }
  }
  const sk = daftarKeterampilan(cv);
  if (sk.length) baris += 2 + Math.ceil(sk.length / 3);
  const bh = daftarBahasa(cv);
  if (bh.length) baris += 2 + bh.length;
  const { f, j } = faktorSkala(baris);
  return {
    f,
    j,
    mode: baris < 16 ? 'minimal' : baris < 30 ? 'ringan' : baris <= 62 ? 'normal' : 'padat',
    baris,
    entri,
  };
}

/** Ukuran huruf terskala. Tidak pernah di bawah ukuran dasar (menjaga lantai teks isi). */
export const uk = (n: number, sk: Skala): number => Math.round(n * Math.max(1, sk.f) * 10) / 10;
/** Jarak vertikal terskala. */
export const jr = (n: number, sk: Skala): number => Math.round(n * sk.j * 10) / 10;

/**
 * Pengali "pas halaman" dari perkiraan jumlah baris isi. Isi sedikit = HURUF dan atribut dibesarkan (sampai 1,3x)
 * agar A4 tetap terisi; jarak vertikal hanya ikut naik secukupnya (bukan diregangkan). Target isi sekitar 52 baris
 * (halaman penuh sekitar 60), sisanya jadi cadangan karena perkiraan baris tidak presisi. Tinggi isi naik kira-kira
 * sebanding f pangkat 1,4 (baris lebih panjang membungkus lebih sering), maka f dicari dari rasio target terhadap isi.
 * Isi sudah mencapai target = pengali 1 (tidak pernah diperkecil). Hasil kontinu, tanpa lompatan.
 */
export function faktorSkala(baris: number): { f: number; j: number; t: number } {
  const TARGET = 52;
  const t = Math.max(0, Math.min(1, (50 - baris) / 36));
  if (baris >= TARGET) return { f: 1, j: 1, t };
  const f = Math.min(1.3, Math.max(1, Math.pow(TARGET / Math.max(baris, 12), 1 / 1.4)));
  const j = 1 + 1.4 * (f - 1);
  return { f: Math.round(f * 100) / 100, j: Math.round(j * 100) / 100, t };
}

export interface Sorotan {
  angka: string;
  teks: string;
}

/**
 * Mengambil kalimat dari tulisan PENGGUNA SENDIRI yang memuat angka (Rp, %, jumlah) untuk disorot.
 * Tidak membuat angka baru. Kosong bila pengguna tidak menulis angka apa pun.
 */
export function sorotanAngka(cv: CvData, maks = 3): Sorotan[] {
  const hasil: Sorotan[] = [];
  const pola = /(Rp\s?[\d.,]+(?:\s?(?:juta|jt|miliar|ribu|rb))?|\d[\d.,]*\s?%|\d[\d.,]*(?:\s?[A-Za-z]{2,12})?)/;
  const kunci: ('pengalaman' | 'magang' | 'proyek' | 'organisasi')[] = ['pengalaman', 'proyek', 'magang', 'organisasi'];
  for (const k of kunci) {
    if (cv.sembunyikan.includes(k)) continue;
    for (const r of cv[k]) {
      for (const b of bersihButir(r.butir)) {
        const m = pola.exec(b);
        if (!m) continue;
        const angka = m[1].trim();
        // Lewati tahun (2019) dan angka sendirian yang tidak bermakna.
        if (/^(19|20)\d{2}$/.test(angka) || angka.length > 16) continue;
        if (!/[%]|Rp|\d\s?[A-Za-z]/.test(angka) && angka.length < 2) continue;
        const teks = b.length > 96 ? b.slice(0, 93).trimEnd() + '…' : b;
        hasil.push({ angka, teks });
        if (hasil.length >= maks) return hasil;
        break;
      }
    }
  }
  return hasil;
}

/** Teks posisi dipakai untuk nama berkas dan judul lanjutan. */
export function judulLanjutan(cv: CvData): string {
  const n = cv.identitas.nama.trim() || 'Nama Anda';
  const p = cv.identitas.posisi.trim();
  return p ? `${n}  |  ${p}` : n;
}

/* ------------------------------------------------------------------ */
/* Pembersihan data masuk (impor cadangan & API server)                 */
/* ------------------------------------------------------------------ */

const MAKS_ITEM = 30;
// Batas butir dan keterampilan harus sama dengan validasi.ts agar tidak ada isi yang hilang diam-diam.
const MAKS_BUTIR = 30;
const MAKS_KETERAMPILAN = 40;
const MAKS_TEKS = 600;
const MAKS_PANJANG = 4000;
const MAKS_FOTO = 900_000;
const POLA_FOTO = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/;

const t = (v: unknown, maks = MAKS_TEKS): string => (typeof v === 'string' ? v.slice(0, maks) : '');
const dafar = (v: unknown): unknown[] => (Array.isArray(v) ? v.slice(0, MAKS_ITEM) : []);
const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
const idDari = (v: unknown): string => t(v, 24).replace(/[^a-zA-Z0-9_-]/g, '') || buatId();

function riwayat(v: unknown): Riwayat[] {
  return dafar(v).map((o) => {
    const x = obj(o);
    const butir = Array.isArray(x.butir) ? x.butir.slice(0, MAKS_BUTIR).map((b) => t(b, 400)) : [];
    return { id: idDari(x.id), posisi: t(x.posisi), tempat: t(x.tempat), periode: t(x.periode, 60), butir };
  });
}

/** Mengembalikan CvData yang aman dari objek apa pun, atau null jika bukan objek. */
export function bersihkanCv(raw: unknown): CvData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = obj(raw);
  const id = obj(r.identitas);

  // Id template lama (modern, ats-editorial) dipetakan ke desain penggantinya, bukan diam-diam menjadi ATS.
  const idMasuk = normalisasiIdTemplate(r.template);
  const template = SEMUA_TEMPLATE.includes(idMasuk as TemplateId) ? (idMasuk as TemplateId) : 'ats';
  const presetId = SEMUA_PRESET.includes(r.presetId as PresetId) ? (r.presetId as PresetId) : null;
  const foto = typeof id.foto === 'string' && id.foto.length <= MAKS_FOTO && POLA_FOTO.test(id.foto) ? id.foto : '';

  const pendidikan: Pendidikan[] = dafar(r.pendidikan).map((o) => {
    const x = obj(o);
    return {
      id: idDari(x.id),
      jenjang: t(x.jenjang),
      institusi: t(x.institusi),
      tahun: t(x.tahun, 60),
      detail: t(x.detail),
    };
  });
  const keterampilan: Keterampilan[] = (Array.isArray(r.keterampilan) ? r.keterampilan.slice(0, MAKS_KETERAMPILAN) : []).map((o: unknown) => {
    if (typeof o === 'string') return { id: buatId(), nama: t(o, 80) };
    const x = obj(o);
    return { id: idDari(x.id), nama: t(x.nama, 80) };
  });
  const bahasa: Bahasa[] = dafar(r.bahasa).map((o) => {
    const x = obj(o);
    return { id: idDari(x.id), nama: t(x.nama, 80), level: t(x.level, 80) };
  });
  const sertifikasi: Sertifikasi[] = dafar(r.sertifikasi).map((o) => {
    const x = obj(o);
    return { id: idDari(x.id), nama: t(x.nama), penerbit: t(x.penerbit), tahun: t(x.tahun, 60) };
  });

  const sembunyikan = (Array.isArray(r.sembunyikan) ? r.sembunyikan : []).filter(
    (k): k is BagianKunci => SEMUA_BAGIAN.includes(k as BagianKunci),
  );

  return {
    versi: 1,
    id: idDari(r.id),
    template,
    presetId,
    profesiId: typeof r.profesiId === 'string' && (ID_PROFIL as string[]).includes(r.profesiId) ? r.profesiId : null,
    urutanBagian: (Array.isArray(r.urutanBagian) ? r.urutanBagian : [])
      .filter((k): k is string => typeof k === 'string' && ['pengalaman', 'magang', 'organisasi', 'proyek', 'pendidikan', 'sertifikasi'].includes(k))
      .slice(0, 6),
    tanpaPengalaman: r.tanpaPengalaman === true,
    identitas: {
      nama: t(id.nama, 120),
      posisi: t(id.posisi, 120),
      telepon: t(id.telepon, 40),
      email: t(id.email, 120),
      kota: t(id.kota, 120),
      foto,
      tampilFoto: id.tampilFoto !== false,
    },
    ringkasan: t(r.ringkasan, MAKS_PANJANG),
    pengalaman: riwayat(r.pengalaman),
    magang: riwayat(r.magang),
    organisasi: riwayat(r.organisasi),
    proyek: riwayat(r.proyek),
    pendidikan,
    keterampilan,
    bahasa,
    sertifikasi,
    sembunyikan,
    diperbarui: typeof r.diperbarui === 'number' ? r.diperbarui : Date.now(),
  };
}
