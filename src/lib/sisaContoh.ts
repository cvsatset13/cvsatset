// Mendeteksi isi CONTOH (data fiktif dari preset) yang masih tersisa di CV pengguna, dan membersihkannya.
//
// Deteksi memakai KECOCOKAN ISI terhadap preset, bukan penanda `contoh` di CV. Penanda itu bisa mati sendiri
// (mis. begitu nama diganti) padahal pengalaman fiktif masih ada, dan inilah yang tidak boleh lolos ke unduhan.
//
// Aturan pencocokan sengaja ketat supaya pengguna sungguhan tidak salah terdeteksi:
// - riwayat (kerja, magang, organisasi, proyek): jabatan DAN tempat sama, serta periode sama ATAU ada poin yang sama;
// - pendidikan: jenjang, institusi, DAN tahun sama (beberapa sekolah di preset adalah sekolah sungguhan);
// - sertifikasi: nama DAN penyelenggara sama;
// - kontak: email berakhiran @contoh.email, atau nomor telepon sama persis dengan preset;
// - ringkasan: sama persis dengan ringkasan preset.
import { PRESET } from './preset';
import type { CvData, PendidikanItem, RiwayatItem, SertifikasiItem } from './tipe';

export interface SisaContoh {
  /** Nama bagian untuk ditampilkan ke pengguna. */
  label: string;
  /** Langkah/kartu di editor yang perlu dibuka (sama dengan `langkah` di gabung-contoh.ts). */
  langkah: string;
}

/** Bentuk longgar supaya bisa dipanggil dari modul yang hanya memegang tipe ringkas. */
export interface CvLonggar {
  identitas: { telepon?: string; email?: string };
  ringkasan?: string;
  pengalaman?: unknown[];
  magang?: unknown[];
  organisasi?: unknown[];
  proyek?: unknown[];
  pendidikan?: unknown[];
  sertifikasi?: unknown[];
}

const n = (s: unknown): string => (typeof s === 'string' ? s.trim().toLowerCase().replace(/\s+/g, ' ') : '');
const daftar = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]).filter((x) => x && typeof x === 'object') : []);

const KUNCI_RIWAYAT = ['pengalaman', 'magang', 'organisasi', 'proyek'] as const;
const LABEL_RIWAYAT: Record<(typeof KUNCI_RIWAYAT)[number], string> = {
  pengalaman: 'Pengalaman kerja',
  magang: 'Magang',
  organisasi: 'Organisasi',
  proyek: 'Proyek',
};

interface Rujukan {
  nama: Set<string>;
  telepon: Set<string>;
  ringkasan: Set<string>;
  riwayat: { posisi: string; tempat: string; periode: string; butir: Set<string> }[];
  pendidikan: { jenjang: string; institusi: string; tahun: string }[];
  sertifikasi: { nama: string; penerbit: string }[];
}

let cache: Rujukan | null = null;

function rujukan(): Rujukan {
  if (cache) return cache;
  const r: Rujukan = { nama: new Set(), telepon: new Set(), ringkasan: new Set(), riwayat: [], pendidikan: [], sertifikasi: [] };
  for (const p of PRESET) {
    const d = p.data();
    r.nama.add(n(d.identitas.nama));
    r.telepon.add(n(d.identitas.telepon));
    r.ringkasan.add(n(d.ringkasan));
    for (const k of KUNCI_RIWAYAT) {
      for (const it of d[k]) {
        r.riwayat.push({ posisi: n(it.posisi), tempat: n(it.tempat), periode: n(it.periode), butir: new Set(it.butir.map(n).filter(Boolean)) });
      }
    }
    for (const e of d.pendidikan) r.pendidikan.push({ jenjang: n(e.jenjang), institusi: n(e.institusi), tahun: n(e.tahun) });
    for (const c of d.sertifikasi) r.sertifikasi.push({ nama: n(c.nama), penerbit: n(c.penerbit) });
  }
  r.nama.delete('');
  r.telepon.delete('');
  r.ringkasan.delete('');
  cache = r;
  return r;
}

const emailContoh = (email: unknown): boolean => /@contoh\.email$/i.test(typeof email === 'string' ? email.trim() : '');

export function riwayatContoh(it: Partial<RiwayatItem>): boolean {
  const posisi = n(it.posisi);
  const tempat = n(it.tempat);
  if (!tempat || !posisi) return false;
  const periode = n(it.periode);
  const butir = (Array.isArray(it.butir) ? it.butir : []).map(n).filter(Boolean);
  return rujukan().riwayat.some((r) => r.tempat === tempat && r.posisi === posisi && ((periode !== '' && r.periode === periode) || butir.some((b) => r.butir.has(b))));
}

export function pendidikanContoh(p: Partial<PendidikanItem>): boolean {
  const jenjang = n(p.jenjang);
  const institusi = n(p.institusi);
  const tahun = n(p.tahun);
  if (!jenjang || !institusi || !tahun) return false;
  return rujukan().pendidikan.some((r) => r.jenjang === jenjang && r.institusi === institusi && r.tahun === tahun);
}

export function sertifikasiContoh(c: Partial<SertifikasiItem>): boolean {
  const nama = n(c.nama);
  const penerbit = n(c.penerbit);
  if (!nama || !penerbit) return false;
  return rujukan().sertifikasi.some((r) => r.nama === nama && r.penerbit === penerbit);
}

const kontakContoh = (cv: CvLonggar): boolean => emailContoh(cv.identitas.email) || rujukan().telepon.has(n(cv.identitas.telepon));

/** Daftar bagian yang masih berisi data contoh. Kosong = tidak ada sisa contoh. */
export function sisaContoh(cv: CvLonggar): SisaContoh[] {
  const hasil: SisaContoh[] = [];
  if (kontakContoh(cv)) hasil.push({ label: 'Nomor telepon atau email', langkah: 'Identitas & kontak' });
  if (rujukan().ringkasan.has(n(cv.ringkasan))) hasil.push({ label: 'Ringkasan profil', langkah: 'Ringkasan profil' });
  for (const k of KUNCI_RIWAYAT) {
    if (daftar<RiwayatItem>(cv[k]).some(riwayatContoh)) hasil.push({ label: LABEL_RIWAYAT[k], langkah: `bagian-${k}` });
  }
  if (daftar<PendidikanItem>(cv.pendidikan).some(pendidikanContoh)) hasil.push({ label: 'Pendidikan', langkah: 'bagian-pendidikan' });
  if (daftar<SertifikasiItem>(cv.sertifikasi).some(sertifikasiContoh)) hasil.push({ label: 'Sertifikasi', langkah: 'bagian-sertifikasi' });
  return hasil;
}

/**
 * Menghapus semua isian yang terdeteksi sebagai contoh. Isian milik pengguna (yang berbeda dari preset) dibiarkan.
 * Nama ikut dikosongkan hanya bila kontaknya juga contoh dan namanya sama dengan nama di preset.
 */
export function bersihkanSisaContoh(cv: CvData): CvData {
  const hasil: CvData = { ...cv, identitas: { ...cv.identitas }, contoh: false };
  const r = rujukan();

  const telponContoh = r.telepon.has(n(cv.identitas.telepon));
  const surelContoh = emailContoh(cv.identitas.email);
  if ((telponContoh || surelContoh) && r.nama.has(n(cv.identitas.nama))) hasil.identitas.nama = '';
  if (telponContoh) hasil.identitas.telepon = '';
  if (surelContoh) hasil.identitas.email = '';
  if (r.ringkasan.has(n(cv.ringkasan))) hasil.ringkasan = '';

  for (const k of KUNCI_RIWAYAT) hasil[k] = cv[k].filter((it) => !riwayatContoh(it));
  hasil.pendidikan = cv.pendidikan.filter((p) => !pendidikanContoh(p));
  hasil.sertifikasi = cv.sertifikasi.filter((c) => !sertifikasiContoh(c));
  return hasil;
}
