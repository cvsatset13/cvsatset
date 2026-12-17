// Penyimpanan sisi browser: data CV, hak akses (entitlement), dan pesanan.
// Tidak ada database CV — data hanya ada di perangkat pengguna.
'use client';

import { CvData, cvKosong } from './tipe';
import { sanitasiCv } from './validasi';

const K_CV = 'cvsatset.cv.v1';
const K_CV_SEBELUM = 'cvsatset.cv.sebelumnya.v1';
const K_HAK = 'cvsatset.hak.v1';
const K_PESANAN = 'cvsatset.pesanan.v1';

export interface HakAkses {
  token: string;
  orderId: string;
  paket: string;
  disimpanPada: string;
  // Batas akhir masa akses (ISO). Tidak ada pada hak lama (tanpa batas waktu).
  berlakuSampai?: string;
}

/** Sisa hari akses (dibulatkan ke atas). null = tanpa batas (hak lama); 0 = sudah berakhir. */
export function sisaHariAkses(hak: HakAkses | null, sekarang = Date.now()): number | null {
  if (!hak?.berlakuSampai) return null;
  const t = new Date(hak.berlakuSampai).getTime();
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.ceil((t - sekarang) / 86_400_000));
}

function amanGet(kunci: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(kunci) : null;
  } catch {
    return null;
  }
}

// Mengembalikan false bila gagal (penyimpanan penuh / mode privat) agar UI dapat memberi tahu pengguna.
function amanSet(kunci: string, nilai: string): boolean {
  try {
    window.localStorage.setItem(kunci, nilai);
    return true;
  } catch {
    return false;
  }
}

function amanHapus(kunci: string) {
  try {
    window.localStorage.removeItem(kunci);
  } catch {}
}

function bacaCv(kunci: string): CvData | null {
  const raw = amanGet(kunci);
  if (!raw) return null;
  try {
    return sanitasiCv(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function muatCv(): CvData | null {
  return bacaCv(K_CV);
}

export function simpanCv(cv: CvData): boolean {
  return amanSet(K_CV, JSON.stringify(cv));
}

export function hapusCv() {
  amanHapus(K_CV);
}

// Snapshot CV sebelum ditimpa (mis. oleh preset contoh) agar bisa dikembalikan.
export function muatCvSebelumnya(): CvData | null {
  return bacaCv(K_CV_SEBELUM);
}

export function simpanCvSebelumnya(cv: CvData) {
  amanSet(K_CV_SEBELUM, JSON.stringify(cv));
}

export function hapusCvSebelumnya() {
  amanHapus(K_CV_SEBELUM);
}

export function muatHak(): HakAkses | null {
  const raw = amanGet(K_HAK);
  if (!raw) return null;
  try {
    const h = JSON.parse(raw) as HakAkses;
    if (!h || typeof h.token !== 'string' || typeof h.orderId !== 'string') return null;
    if (h.berlakuSampai !== undefined && typeof h.berlakuSampai !== 'string') delete h.berlakuSampai;
    return h;
  } catch {
    return null;
  }
}

export function simpanHak(hak: HakAkses) {
  amanSet(K_HAK, JSON.stringify(hak));
}

export function hapusHak() {
  amanHapus(K_HAK);
}

export function muatPesanan(): { id: string; paket: string } | null {
  const raw = amanGet(K_PESANAN);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    return p && typeof p.id === 'string' && typeof p.paket === 'string' ? p : null;
  } catch {
    return null;
  }
}

export function simpanPesanan(p: { id: string; paket: string }) {
  amanSet(K_PESANAN, JSON.stringify(p));
}

export function hapusPesanan() {
  amanHapus(K_PESANAN);
}

// Foto asli (sebelum dipangkas) disimpan terpisah dari data CV agar posisi foto bisa diatur ulang tanpa menurunkan
// kualitas. Tidak pernah ikut dikirim ke server. Hanya dianggap sah bila hasil pangkasannya masih sama dengan foto di CV.
const K_FOTO_ASLI = 'cvsatset.fotoasli.v1';

export function simpanFotoAsli(asli: string, hasil: string): boolean {
  return amanSet(K_FOTO_ASLI, JSON.stringify({ asli, hasil }));
}

export function muatFotoAsli(fotoSekarang?: string): string | null {
  const raw = amanGet(K_FOTO_ASLI);
  if (!raw) return null;
  try {
    const j = JSON.parse(raw) as { asli?: unknown; hasil?: unknown };
    if (typeof j.asli === 'string' && j.asli.startsWith('data:image/') && j.hasil === fotoSekarang) return j.asli;
  } catch {}
  return null;
}

export function hapusFotoAsli() {
  amanHapus(K_FOTO_ASLI);
}

// Cadangan data CV sebagai file JSON agar pengguna bisa memindahkan datanya sendiri.
export function eksporCv(cv: CvData) {
  const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cadangan-cv-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function imporCv(file: File): Promise<CvData> {
  const teks = await file.text();
  const cv = sanitasiCv(JSON.parse(teks));
  if (!cv) throw new Error('File cadangan tidak valid.');
  return { ...cvKosong(), ...cv };
}
