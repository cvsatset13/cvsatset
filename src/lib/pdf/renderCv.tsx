// Render buffer PDF di server (dipakai oleh route /api/render, untuk PREVIEW maupun UNDUHAN PDF/JPEG).
import React from 'react';
import { renderToBuffer, type DocumentProps } from '@react-pdf/renderer';
import { CvData } from '../tipe';
import { CvPdf, SuratPdf } from './dokumen';
import { penyesuaianMuat } from './adaptif';

// renderToBuffer menuntut ReactElement<DocumentProps>; komponen dokumen kita
// punya props khusus sendiri, jadi elemen di-cast secara aman ke tipe dokumen.
function sebagaiDokumen(elemen: React.ReactElement): React.ReactElement<DocumentProps> {
  return elemen as unknown as React.ReactElement<DocumentProps>;
}

/** Jumlah halaman dari struktur PDF (objek /Type /Page, bukan /Pages). */
function hitungHalaman(buf: Buffer): number {
  return (buf.toString('latin1').match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? []).length;
}

/**
 * Tingkat pemampatan bertahap (dari ringan ke kuat) untuk isi yang melebihi target halaman pada ukuran dasar.
 * padat = pemampatan jarak (sampai 50%); huruf = pengali ukuran huruf (paling kecil 0,94, jadi teks isi sekitar 9,5pt
 * tetap sekitar 8,9pt). Dicari tingkat yang PALING RINGAN yang benar-benar membuat isi masuk target halaman.
 */
const NIVEL_MAMPAT: { padat: number; huruf: number }[] = [
  { padat: 0.35, huruf: 1 },
  { padat: 0.6, huruf: 1 },
  { padat: 0.8, huruf: 1 },
  { padat: 1, huruf: 1 },
  { padat: 1, huruf: 0.97 },
  { padat: 1, huruf: 0.94 },
];

/**
 * CV dirender dengan pembesaran penuh (isi sedikit = huruf dan atribut lebih besar agar A4 terisi). Karena perkiraan
 * tinggi tidak presisi, hasilnya DIPERIKSA: bila jadi lebih dari satu halaman, pembesaran diturunkan bertahap sampai
 * muat satu halaman. Bila pada ukuran dasar pun isi melebihi satu halaman, isi dimampatkan bertahap (jarak sampai 50%, lalu
 * huruf sedikit, paling kecil 94% dari ukuran dasar) ke target: satu halaman bila isi dua halaman, dua halaman bila isi tiga
 * halaman atau lebih. Pemampatan dipakai hanya bila hasilnya benar-benar masuk target, dan dipilih yang paling ringan.
 * Isi yang tetap tidak masuk target mengalir ke halaman berikutnya pada ukuran dasar (tidak dikecilkan sampai sulit dibaca).
 * Kasus umum (langsung muat) hanya satu kali render.
 */
export async function renderCvPdf(cv: CvData, watermark: boolean, contohFoto = false): Promise<Buffer> {
  const coba = (kendur: number, padat: number, huruf = 1): Promise<Buffer> =>
    penyesuaianMuat.run({ kendur, padat, huruf }, () => renderToBuffer(sebagaiDokumen(React.createElement(CvPdf, { cv, watermark, contohFoto }))));

  const penuh = await coba(1, 0);
  if (hitungHalaman(penuh) <= 1) return penuh;

  const dasar = await coba(0, 0);
  if (hitungHalaman(dasar) <= 1) {
    // Pembesaran penuh menyebabkan halaman kedua. Cari pembesaran terbesar yang masih satu halaman.
    for (const kendur of [0.66, 0.33]) {
      const b = await coba(kendur, 0);
      if (hitungHalaman(b) <= 1) return b;
    }
    return dasar;
  }

  // Lebih dari satu halaman pada ukuran dasar. Target: satu halaman bila isi dua halaman; dua halaman bila isi tiga halaman
  // atau lebih. Tingkat terkuat dicoba dulu; bila itu pun tidak masuk target, tidak ada gunanya memampatkan (ukuran dasar).
  // Bila masuk, dicari tingkat paling ringan lewat pencarian biner (jumlah render sedikit).
  const target = hitungHalaman(dasar) >= 3 ? 2 : 1;
  let terbaik = await coba(0, NIVEL_MAMPAT[NIVEL_MAMPAT.length - 1].padat, NIVEL_MAMPAT[NIVEL_MAMPAT.length - 1].huruf);
  if (hitungHalaman(terbaik) > target) return dasar;
  let rendah = 0;
  let tinggi = NIVEL_MAMPAT.length - 1; // tingkat yang sudah pasti masuk target
  while (rendah < tinggi) {
    const tengah = Math.floor((rendah + tinggi) / 2);
    const b = await coba(0, NIVEL_MAMPAT[tengah].padat, NIVEL_MAMPAT[tengah].huruf);
    if (hitungHalaman(b) <= target) {
      tinggi = tengah;
      terbaik = b;
    } else {
      rendah = tengah + 1;
    }
  }
  return terbaik;
}

export async function renderSuratPdf(
  isi: { nama: string; posisi: string; kontak: string; paragraf: string[]; kepada?: string },
  watermark: boolean
): Promise<Buffer> {
  return renderToBuffer(
    sebagaiDokumen(
      React.createElement(SuratPdf, {
        nama: isi.nama,
        posisi: isi.posisi,
        kontak: isi.kontak,
        isi: isi.paragraf,
        kepada: isi.kepada,
        watermark,
      })
    )
  );
}
