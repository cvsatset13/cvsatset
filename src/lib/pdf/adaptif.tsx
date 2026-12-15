import React from 'react';
import { View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { AsyncLocalStorage } from 'node:async_hooks';
import { faktorSkala, skalaKonten, type BagianUtama, type Entri, type Skala } from '../cv-utils';

/**
 * Mekanisme tata letak adaptif bersama.
 *
 * Tujuan: halaman A4 tampak seimbang untuk isi sedikit maupun banyak, tanpa mengarang isi apa pun.
 * Tiga alat yang bekerja bersama:
 *
 * 1. komposisi(cv): menentukan "seberapa longgar" susunan harus dibuat (0 = isi penuh, 1 = isi sangat sedikit),
 *    pengali huruf dan jarak, serta apakah isi diperkirakan lebih dari satu halaman.
 *    - Isi sedikit  : HURUF dan atribut dibesarkan (sampai +30%) agar halaman tetap terisi; jarak hanya ikut naik
 *                     secukupnya (sampai x1,42). Kepala dan margin melonggar sedikit saja.
 *    - Isi normal   : tanpa perubahan.
 *    - Isi sedikit melebihi satu halaman: jarak DIRAPATKAN sedikit (huruf tidak diperkecil) agar tidak ada halaman kedua yang
 *      nyaris kosong. Isi yang jelas lebih dari satu halaman mengalir apa adanya.
 *
 * 2. <Renggang/>: pengisi fleksibel dengan tinggi maksimum. Yang membagi sisa ruang halaman adalah mesin tata
 *    letak react-pdf sendiri (flexGrow), BUKAN perkiraan kita. Karena itu peregangan hanya memakai ruang yang
 *    benar-benar bersisa: tidak pernah menambah panjang isi, jadi tidak mungkin menumpahkan teks ke halaman kedua.
 *    Batas maksimum tiap celah mencegah jarak yang terlihat dipaksakan; sisanya dibiarkan di bawah halaman.
 *    Bila mesin tidak menerapkan flexGrow, pengisi tersebut menjadi nol (gagal aman, tampilan seperti sebelumnya).
 *
 * 3. Pemerkira tinggi (hitungBaris, tinggiParagraf, tinggiEntri, tinggiBagian): perkiraan kasar berbasis lebar
 *    huruf Helvetica. HANYA dipakai untuk memilih komposisi (satu atau dua kolom, mana yang masuk kolom samping),
 *    tidak pernah untuk memastikan isi muat. Galat perkiraan paling jauh membuat susunan kurang ideal, bukan rusak.
 */

/* ------------------------------------------------------------------ */
/* Perkiraan lebar teks                                                 */
/* ------------------------------------------------------------------ */

// Lebar karakter Helvetica (per 1000 em) untuk ASCII 32 sampai 126, dari tabel AFM standar.
const HELV = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, // spasi sampai /
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, // 0 sampai 9
  278, 278, 584, 584, 584, 556, 1015, // : sampai @
  667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, // A sampai Z
  278, 278, 278, 469, 556, 333, // [ sampai `
  556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, // a sampai z
  334, 260, 334, 584, // { sampai ~
];

export function lebarTeks(teks: string, ukuran: number, tebal = false): number {
  let w = 0;
  for (let i = 0; i < teks.length; i++) {
    const c = teks.charCodeAt(i);
    w += c >= 32 && c <= 126 ? HELV[c - 32] : 556;
  }
  return ((w * ukuran) / 1000) * (tebal ? 1.07 : 1);
}

/** Perkiraan jumlah baris sebuah paragraf dalam lebar tertentu (pembungkusan per kata). */
export function hitungBaris(teks: string, ukuran: number, lebar: number, tebal = false): number {
  const kata = teks.split(/\s+/).filter(Boolean);
  if (kata.length === 0 || lebar <= 0) return 0;
  const spasi = lebarTeks(' ', ukuran, tebal);
  let baris = 1;
  let x = 0;
  for (const kt of kata) {
    const w = lebarTeks(kt, ukuran, tebal);
    if (w > lebar) {
      if (x > 0) baris++;
      baris += Math.ceil(w / lebar) - 1;
      x = w % lebar || lebar;
      continue;
    }
    if (x === 0) x = w;
    else if (x + spasi + w <= lebar) x += spasi + w;
    else {
      baris++;
      x = w;
    }
  }
  return baris;
}

export const tinggiParagraf = (teks: string, ukuran: number, lebar: number, lh = 1.4): number => hitungBaris(teks, ukuran, lebar) * ukuran * lh;

export interface OpsiEntri {
  lebar: number;
  ukJudul?: number;
  ukSub?: number;
  ukButir?: number;
  jarak?: number;
}

/** Perkiraan tinggi satu entri (judul, sub, butir, catatan) pada skala 1. */
export function tinggiEntri(e: Entri, o: OpsiEntri): number {
  const { lebar, ukJudul = 10, ukSub = 9.4, ukButir = 9.3, jarak = 8 } = o;
  let h = hitungBaris(e.judul, ukJudul, lebar * 0.78, true) * ukJudul * 1.25;
  if (e.sub) h += hitungBaris(e.sub, ukSub, lebar) * ukSub * 1.25;
  for (const b of e.butir) h += hitungBaris(b, ukButir, lebar - 10) * ukButir * 1.4 + 1.5;
  if (e.catatan) h += hitungBaris(e.catatan, ukSub, lebar) * ukSub * 1.25 + 2;
  return h + jarak;
}

export function tinggiBagian(b: BagianUtama, o: OpsiEntri, tinggiJudul = 38): number {
  return tinggiJudul + b.entri.reduce((t, e) => t + tinggiEntri(e, o), 0);
}

/* ------------------------------------------------------------------ */
/* Komposisi                                                            */
/* ------------------------------------------------------------------ */

export interface Komposisi {
  /** Pengali huruf dan jarak untuk terapkanSkala(), uk(), dan jr(). */
  sk: Skala;
  /** 0 = isi penuh, 1 = isi sangat sedikit. Untuk menskalakan kepala halaman dan margin. */
  longgar: number;
  /** Isi diperkirakan lebih dari satu halaman (hindari susunan yang hanya ada di halaman pertama). */
  panjang: boolean;
  /** Tinggi maksimum (pt) satu celah <Renggang/>. 0 = jangan regangkan. */
  celah: (pengali?: number) => number;
  /** true saat renderCvPdf memampatkan isi agar masuk target halaman: template boleh memakai susunan yang lebih hemat tempat. */
  rapat: boolean;
}

const jepit = (n: number, a: number, b: number): number => Math.min(b, Math.max(a, n));
const bulat2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Penyesuaian per-render yang diatur renderCvPdf agar CV tetap SATU halaman bila memang bisa muat:
 * - kendur (0..1): pengali untuk bagian PEMBESARAN saja (huruf/jarak/celah/kepala). 1 = penuh, 0 = ukuran dasar.
 * - padat (0..1): pemampatan JARAK di bawah ukuran dasar (sampai -50%) untuk isi yang banyak
 *   agar tetap satu halaman target.
 * - huruf (0,9..1): pengali ukuran huruf di bawah ukuran dasar. Hanya renderCvPdf yang memakainya, sebagai langkah terakhir dan
 *   dalam kisaran kecil (paling kecil 0,94 di praktik), supaya teks isi tidak turun sampai sulit dibaca.
 *   Disimpan lewat AsyncLocalStorage supaya aman untuk banyak permintaan bersamaan.
 * Tanpa penyesuaian (mis. pemanggilan lain), perilakunya sama seperti sebelumnya (kendur 1, padat 0).
 */
export interface PenyesuaianMuat {
  kendur: number;
  padat: number;
  huruf?: number;
}
export const penyesuaianMuat = new AsyncLocalStorage<PenyesuaianMuat>();

/** Perkiraan isi (dalam satuan baris skalaKonten) yang sudah memenuhi satu halaman. */
const BARIS_PENUH = 60;
/** Di atas ini isi jelas lebih dari satu halaman: mengalir apa adanya. */
const BARIS_JELAS_PANJANG = 80;

export function komposisi(cv: CvData): Komposisi {
  const dasar = skalaKonten(cv);
  // Huruf/atribut membesar mengikuti isi (lihat faktorSkala di cv-utils); jarak hanya mengikuti secukupnya.
  const { f: f0, j: j0, t } = faktorSkala(dasar.baris);
  const pen = penyesuaianMuat.getStore();
  const kendur = pen?.kendur ?? 1;
  const padat = pen?.padat ?? 0;
  const huruf = jepit(pen?.huruf ?? 1, 0.9, 1);
  // Huruf membesar bila isi sedikit. Pengecilan (huruf < 1, paling kecil 0,9) hanya datang dari renderCvPdf sebagai langkah
  // terakhir agar isi masuk target halaman; tanpa itu huruf tidak pernah di bawah ukuran dasar tiap template.
  const f = (1 + (f0 - 1) * kendur) * huruf;
  let j = 1 + (j0 - 1) * kendur - 0.5 * padat;
  if (dasar.baris > BARIS_PENUH && dasar.baris < BARIS_JELAS_PANJANG) {
    // Hampir satu halaman penuh: rapatkan jarak sedikit supaya tidak tumpah menjadi halaman kedua yang nyaris kosong.
    const c = (BARIS_JELAS_PANJANG - dasar.baris) / (BARIS_JELAS_PANJANG - BARIS_PENUH);
    j -= 0.25 * c;
  }
  // Celah pengisi dibuat kecil: ruang sisa tidak lagi dibagi menjadi jarak lebar antarbagian.
  const batas = dasar.baris >= BARIS_JELAS_PANJANG || padat > 0 ? 0 : (8 + 14 * t) * kendur;
  return {
    sk: { ...dasar, f: bulat2(f), j: bulat2(j) },
    // Dipakai template untuk tinggi kepala dan margin; sengaja dikecilkan agar tidak tampak renggang.
    longgar: bulat2(jepit(0.6 * t * kendur, 0, 1)),
    panjang: dasar.baris > BARIS_PENUH,
    celah: (pengali = 1) => (batas <= 0 ? 0 : Math.round(batas * pengali)),
    rapat: padat > 0 || huruf < 1,
  };
}

/**
 * Pengisi fleksibel antar bagian. Meminta sisa tinggi halaman (flexGrow) tetapi tidak lebih dari `maks` pt.
 * Letakkan sebagai saudara langsung dari bagian-bagian di dalam wadah yang tingginya ditentukan halaman
 * (anak langsung Page, atau wadah flexGrow:1 / absolut dengan top dan bottom).
 */
export function Renggang({ maks }: { maks: number }) {
  if (maks <= 0) return null;
  return <View style={{ flexGrow: 1, flexShrink: 0, flexBasis: 0, maxHeight: maks }} />;
}
