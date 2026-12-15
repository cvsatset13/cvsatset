import React from 'react';
import { Image, Path, Svg, Text, View } from '@react-pdf/renderer';
import type { CvData, IkonNama } from '../types';
import { inisial, judulLanjutan, punyaFoto, type Skala } from '../cv-utils';

/**
 * Lantai ukuran teks ISI (paragraf, poin, baris entri) dalam pt. Judul bagian dan label kecil (tanggal, chip, kaki halaman)
 * boleh di bawahnya. Mesin adaptif tidak pernah mengecilkan huruf (lihat komposisi di adaptif.tsx), jadi cukup memastikan
 * ukuran DASAR teks isi di tiap template tidak di bawah lantai ini.
 */
export const UKURAN_ISI_MIN = 9.5;
/** Template ramah ATS memakai lantai lebih tinggi. */
export const UKURAN_ISI_MIN_ATS = 10;
export const TEMPLATE_LANTAI_ATS: readonly string[] = ['ats', 'ats-signature', 'it-digital'];
export const lantaiUkuranIsi = (idTemplate: string): number => (TEMPLATE_LANTAI_ATS.includes(idTemplate) ? UKURAN_ISI_MIN_ATS : UKURAN_ISI_MIN);

/** Ikon 24px, path diambil dari template Elegan Profesional. */
export const IKON: Record<IkonNama, string> = {
  orang: 'M12 12a4.2 4.2 0 1 0 0-8.4A4.2 4.2 0 0 0 12 12Zm0 2c-4.4 0-8 2.2-8 4.9V21h16v-2.1c0-2.7-3.6-4.9-8-4.9Z',
  kerja:
    'M9 4V2h6v2h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5Zm2 0h2V3h-2v1ZM4 9v10h16V9H4Zm6 2h4v2h-4v-2Z',
  pendidikan: 'm12 3 11 6-11 6L1 9l11-6Zm-7.5 9.7L12 17l7.5-4.3V18L12 22l-7.5-4v-5.3ZM21 10h2v7h-2v-7Z',
  tim: 'M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5c0-2.3-4.7-3.5-7-3.5Zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5Z',
  folder: 'M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2Z',
  sertifikat:
    'm23 12-2.4-2.8.3-3.7-3.6-.8-1.9-3.2L12 3 8.6 1.5 6.7 4.7l-3.6.8.3 3.7L1 12l2.4 2.8-.3 3.7 3.6.8 1.9 3.2L12 21l3.4 1.5 1.9-3.2 3.6-.8-.3-3.7L23 12Zm-12.9 4.7-3.8-3.8 1.5-1.5 2.3 2.3 5.9-5.9 1.5 1.5-7.4 7.4Z',
};

export function Ikon({ nama, ukuran, warna }: { nama: IkonNama; ukuran: number; warna: string }) {
  return (
    <Svg viewBox="0 0 24 24" style={{ width: ukuran, height: ukuran }}>
      <Path d={IKON[nama]} fill={warna} />
    </Svg>
  );
}

/** Watermark diagonal berulang. Hanya dipakai sebelum pembayaran terverifikasi. */
export function Watermark() {
  const baris = [0, 1, 2, 3, 4, 5, 6];
  return (
    <View
      fixed
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {baris.map((r) => (
        <Text
          key={r}
          style={{
            position: 'absolute',
            top: `${4 + r * 14}%`,
            left: r % 2 === 0 ? '-4%' : '6%',
            width: '110%',
            textAlign: 'center',
            fontFamily: 'Helvetica-Bold',
            fontSize: 30,
            color: '#b42318',
            opacity: 0.13,
            transform: 'rotate(-30deg)',
          }}
        >
          PREVIEW - BELUM LUNAS
        </Text>
      ))}
    </View>
  );
}

/** Daftar butir dengan tanda peluru; tiap butir tidak terpotong di tengah baris. */
export function DaftarButir({
  butir,
  ukuran,
  warna,
  fontIsi = 'Helvetica',
  jarak = 1.5,
}: {
  butir: string[];
  ukuran: number;
  warna: string;
  fontIsi?: string;
  jarak?: number;
}) {
  return (
    <View>
      {butir.map((b, i) => (
        <View key={i} wrap={false} style={{ flexDirection: 'row', marginTop: jarak }}>
          <Text style={{ width: 10, fontSize: ukuran, color: warna, fontFamily: fontIsi }}>{'\u2022'}</Text>
          <Text style={{ flex: 1, fontSize: ukuran, lineHeight: 1.4, color: warna, fontFamily: fontIsi }}>{b}</Text>
        </View>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Adaptive layout & multi-halaman                                      */
/* ------------------------------------------------------------------ */

/**
 * Menskalakan StyleSheet sesuai banyak isi: ukuran huruf dan jarak vertikal positif ikut pengali Skala.
 * Gaya bernama 'halaman' dan margin negatif tidak diubah. Isi banyak = pengali 1, jadi tidak pernah memperkecil.
 */
export function terapkanSkala<T extends Record<string, unknown>>(gaya: T, sk: Skala, lewati: string[] = ['halaman']): T {
  // Huruf tidak pernah di bawah 90% ukuran dasar. Pengali < 1 hanya datang dari pemampatan terakhir di renderCvPdf.
  const fAman = Math.max(0.9, sk.f);
  if (fAman === 1 && sk.j === 1) return gaya;
  const bulat = (n: number) => Math.round(n * 10) / 10;
  const hasil: Record<string, unknown> = {};
  for (const [nama, g] of Object.entries(gaya)) {
    if (lewati.includes(nama) || !g || typeof g !== 'object') {
      hasil[nama] = g;
      continue;
    }
    const baru: Record<string, unknown> = { ...(g as Record<string, unknown>) };
    if (typeof baru.fontSize === 'number') baru.fontSize = bulat(baru.fontSize * fAman);
    for (const k of ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'marginVertical', 'paddingVertical']) {
      const v = baru[k];
      if (typeof v === 'number' && v > 0) baru[k] = bulat(v * sk.j);
    }
    hasil[nama] = baru;
  }
  return hasil as T;
}

interface PropsPenutup {
  cv: CvData;
  kiri?: number;
  kanan?: number;
  atas?: number;
  bawah?: number;
  warna?: string;
  font?: string;
  ukuran?: number;
  /** false = jangan tampilkan nama dan posisi di halaman lanjutan (template yang sudah punya kepala/kaki sendiri). */
  judul?: boolean;
  /** false = jangan tampilkan "Halaman x dari y" (template yang sudah punya nomor halaman sendiri). */
  nomor?: boolean;
}

/**
 * Penanda halaman lanjutan: pada halaman 2 dan seterusnya tampil nama dan posisi di atas, serta nomor halaman
 * di bawah. Pada CV satu halaman tidak tampil apa pun. Berupa teks biasa sehingga tetap terbaca mesin.
 */
export function PenutupHalaman({ cv, kiri = 40, kanan = 40, atas = 16, bawah = 16, warna = '#8a8f98', font = 'Helvetica', ukuran = 7, judul: tampilJudul = true, nomor: tampilNomor = true }: PropsPenutup) {
  const teksJudul = judulLanjutan(cv);
  return (
    <>
      <Text
        fixed
        style={{ position: 'absolute', top: atas, left: kiri, right: kanan, fontFamily: font, fontSize: ukuran, color: warna, letterSpacing: 0.3 }}
        render={({ pageNumber }) => (tampilJudul && pageNumber > 1 ? teksJudul : '')}
      />
      <Text
        fixed
        style={{ position: 'absolute', bottom: bawah, left: kiri, right: kanan, textAlign: 'right', fontFamily: font, fontSize: ukuran, color: warna }}
        render={({ pageNumber, totalPages }) => (tampilNomor && totalPages > 1 ? `Halaman ${pageNumber} dari ${totalPages}` : '')}
      />
    </>
  );
}

/** Foto profil atau inisial. Pemanggil yang memutuskan perlu tidaknya (cv.identitas.tampilFoto). */
export function Avatar({
  cv,
  ukuran,
  bentuk = 'bulat',
  bg = '#e5e7eb',
  fg = '#374151',
  font = 'Helvetica-Bold',
  garis,
  tebal = 0,
  radius = 8,
}: {
  cv: CvData;
  ukuran: number;
  bentuk?: 'bulat' | 'kotak';
  bg?: string;
  fg?: string;
  font?: string;
  garis?: string;
  tebal?: number;
  radius?: number;
}) {
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const r = bentuk === 'bulat' ? ukuran / 2 : radius;
  const dalam = ukuran - tebal * 2;
  const rDalam = Math.max(0, r - tebal);
  return (
    <View
      style={{
        width: ukuran,
        height: ukuran,
        borderRadius: r,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: tebal,
        borderColor: garis ?? bg,
      }}
    >
      {punyaFoto(cv) ? (
        <Image src={cv.identitas.foto} style={{ width: dalam, height: dalam, borderRadius: rDalam, objectFit: 'cover' }} />
      ) : (
        <Text style={{ fontFamily: font, fontSize: ukuran * 0.34, color: fg }}>{inisial(nama)}</Text>
      )}
    </View>
  );
}

/** Daftar keterampilan/lisensi sebagai chip yang membungkus baris. */
export function Chips({
  daftar,
  ukuran,
  warna,
  garis,
  bg,
  radius = 9,
  jarak = 4,
}: {
  daftar: string[];
  ukuran: number;
  warna: string;
  garis?: string;
  bg?: string;
  radius?: number;
  jarak?: number;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {daftar.map((k, i) => (
        <Text
          key={i}
          style={{
            marginRight: jarak,
            marginBottom: jarak,
            paddingVertical: 2.5,
            paddingHorizontal: 7,
            borderRadius: radius,
            borderWidth: garis ? 0.8 : 0,
            borderColor: garis ?? bg ?? '#ffffff',
            backgroundColor: bg,
            fontSize: ukuran,
            color: warna,
          }}
        >
          {k}
        </Text>
      ))}
    </View>
  );
}
