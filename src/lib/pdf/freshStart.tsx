import React from 'react';
import { Image, Page, Path, StyleSheet, Svg, Text, View } from '@react-pdf/renderer';
import type { CvData, IkonNama } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, kontakBaris, punyaFoto, ringkasanTeks, susunBagian } from '../cv-utils';
import type { BagianUtama, Entri, Skala } from '../cv-utils';
import { Chips, Ikon, PenutupHalaman, Watermark } from './umum';
import { Renggang, hitungBaris, komposisi, lebarTeks } from './adaptif';
import { pisahBagian } from './susun';

/**
 * Fresh Start (Fresh Graduate): dua kolom sage green dan krem, editorial, untuk pelamar tanpa/sedikit pengalaman.
 *
 * STRUKTUR (satu sumber untuk semuanya):
 * - tokens(): SATU tabel ukuran huruf dan jarak. Kolom utama, kolom kanan, dan kartu proyek memakai tabel yang sama,
 *   jadi hierarki tipografi tidak berubah-ubah antar kolom. Huruf hanya boleh membesar sampai 10% untuk isi sedikit.
 * - IsiEntri: SATU skeleton untuk pengalaman, magang, organisasi, proyek, pendidikan, dan sertifikasi:
 *     [judul  .............. tanggal]   judul membungkus secara alami di area sendiri
 *     perusahaan / institusi            baris tersendiri
 *     deskripsi (butir)                 di bawahnya dengan jarak tetap
 *   Tanggal punya area sendiri (label berlatar). Bila judul + tanggal tidak muat satu baris (dihitung dari lebar huruf
 *   sebenarnya), tanggal pindah ke baris tersendiri di bawah perusahaan. Aturan yang sama di semua jenis entri.
 * - Heading: SATU komponen judul bernomor. Kolom nomor berlebar tetap (dihitung dari ukuran huruf), judul sejajar
 *   vertikal dengan nomor, garis dekoratif mengisi sisa lebar kolom.
 * - KartuProyek: nomor proyek di kolom sendiri, terpisah dari judul proyek dan tahun.
 * - Kolom kanan hanya di halaman pertama dan hanya bila isi muat satu halaman. Isi yang diperkirakan lebih panjang:
 *   semuanya di kolom utama selebar halaman (tidak ada lubang di kanan pada halaman lanjutan).
 * - Tanpa foto: tidak ada bingkai kosong; tampil lambang tunas.
 *
 * Perkiraan tinggi/lebar (adaptif.tsx) hanya dipakai untuk memilih susunan (tanggal sebaris atau di bawah, blok mana di
 * kolom kanan), bukan untuk memastikan isi muat. Pemeriksaan tumpang tindih otomatis ada di uji-pdf.ts (periksaTumpang).
 */

const C = {
  kertas: '#F3F5EF',
  hijauTua: '#244D40',
  hijau: '#315C4D',
  hijauSedang: '#4F7566',
  tinta: '#253B34',
  badan: '#4A5F55',
  redup: '#5C7066',
  redupTerang: '#6D8277',
  garis: '#C9D7CB',
  cincin: '#DDE7D9',
  kartu: '#EAF0E9',
  tag: '#E3EBE0',
  emas: '#A36C43',
  pasir: '#D2A16E',
};

const MARGIN = 46;
const TINGGI_KEPALA = 190;
const LEBAR_SAMPING = 178;
const JARAK = 27;
const LEBAR_ISI_HALAMAN = 595 - MARGIN * 2;
/** Tinggi (pt) yang boleh dipakai kolom kanan di halaman pertama (konservatif: perkiraan tinggi bisa meleset). */
const BATAS_SAMPING = 520;
/** Jarak antara judul dan label tanggal bila sebaris. */
const GAP_TAG = 8;
/** Batas bawah blok nama di kepala (kepala 190, baris kontak mulai sekitar y=157). */
const BATAS_BLOK_NAMA = 108;

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: 34,
    paddingBottom: 50,
    paddingHorizontal: MARGIN,
    backgroundColor: C.kertas,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.45,
    color: C.tinta,
  },

  /* Kepala (halaman pertama) */
  cincin: { position: 'absolute', top: -86, right: -82, width: 285, height: 285, borderRadius: 142.5, borderWidth: 36, borderColor: C.cincin },
  bayanganFoto: { position: 'absolute', top: 47, right: 38, width: 84, height: 96, borderRadius: 14, backgroundColor: C.pasir, opacity: 0.55, transform: 'rotate(-5deg)' },
  kepala: { position: 'absolute', top: 0, left: 0, right: 0, height: TINGGI_KEPALA },
  blokNama: { position: 'absolute', top: 40, left: MARGIN },
  nama: { fontFamily: 'Times-Bold', color: C.tinta },
  posisi: { marginTop: 8, fontFamily: 'Helvetica-Bold', lineHeight: 1.35, color: '#537166' },
  aksen: { width: 38, height: 3, borderRadius: 1.5, backgroundColor: C.pasir, marginTop: 9 },
  bingkaiFoto: {
    position: 'absolute',
    top: 40,
    right: MARGIN,
    width: 84,
    height: 96,
    borderRadius: 14,
    borderWidth: 4,
    borderColor: '#ffffff',
    backgroundColor: '#E3E9E2',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    transform: 'rotate(2deg)',
  },
  foto: { width: 76, height: 88, objectFit: 'cover' },
  inisial: { fontFamily: 'Times-Bold', fontSize: 26, color: C.hijau },
  lambang: {
    position: 'absolute',
    top: 52,
    right: MARGIN,
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 3,
    borderColor: '#ffffff',
    backgroundColor: C.tag,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kontak: { position: 'absolute', left: MARGIN, right: MARGIN, bottom: 14, flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 0.7, borderTopColor: C.garis, paddingTop: 7 },
  kontakTeks: { marginRight: 14, fontSize: 8.2, color: '#617A6E' },

  /* Kolom kanan (halaman pertama) */
  samping: { position: 'absolute', top: TINGGI_KEPALA + 6, right: MARGIN, width: LEBAR_SAMPING },
  blokSamping: { marginBottom: 16 },
  kotakHijau: { marginBottom: 9, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: C.hijauTua, flexDirection: 'row', alignItems: 'center' },
  kotakTeks: { fontFamily: 'Helvetica-Bold', fontSize: 7.6, letterSpacing: 1.3, color: '#C9DCCF' },
  labelSamping: { marginBottom: 7, fontFamily: 'Helvetica-Bold', fontSize: 7.6, letterSpacing: 1.3, color: C.hijauTua },

  kaki: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 26,
    paddingHorizontal: MARGIN,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.hijauTua,
    fontFamily: 'Helvetica-Bold',
    fontSize: 6.6,
    letterSpacing: 1.3,
    color: '#B9C9BF',
  },
});

/* ------------------------------------------------------------------ */
/* Token tipografi dan jarak: satu-satunya sumber ukuran                 */
/* ------------------------------------------------------------------ */

interface Tok {
  /** Ukuran huruf. */
  jab: number; // judul entri (jabatan / jenjang / nama sertifikat)
  org: number; // perusahaan / institusi / penerbit
  des: number; // deskripsi, ringkasan, catatan (lantai isi 9,5)
  tag: number; // label tanggal
  head: number; // judul bagian
  nomor: number; // nomor bagian
  /** Lebar kolom nomor pada judul bagian (tetap untuk semua judul). */
  nomorW: number;
  /** Jarak vertikal. */
  gapEntri: number;
  gapBagian: number;
  gapHead: number;
  gapOrg: number;
  gapTag: number;
  gapBlokButir: number;
  gapButir: number;
  gapCatatan: number;
}

/** Huruf hanya boleh membesar sampai 10% (isi sedikit) dan tidak pernah di bawah dasar; jarak ikut sampai 25% atau dirapatkan oleh mesin. */
function tokens(sk: Skala): Tok {
  const fk = Math.min(1.1, Math.max(1, sk.f));
  const jk = Math.min(1.25, sk.j);
  const u = (n: number) => Math.round(n * fk * 10) / 10;
  const r = (n: number) => Math.round(n * jk * 10) / 10;
  const nomor = u(17);
  return {
    jab: u(10.2),
    org: u(9.6),
    des: u(9.5),
    tag: u(7.6),
    head: u(8.6),
    nomor,
    nomorW: Math.ceil(nomor + 8),
    gapEntri: r(11),
    gapBagian: r(18),
    gapHead: r(9),
    gapOrg: r(1.5),
    gapTag: r(4),
    gapBlokButir: r(4),
    gapButir: r(3),
    gapCatatan: r(3),
  };
}

/** Lebar label tanggal: teks tebal + jarak huruf + padding kiri-kanan 6. */
const lebarTag = (waktu: string, t: Tok): number => lebarTeks(waktu, t.tag, true) + 0.2 * waktu.length + 12;

/**
 * Menentukan letak tanggal. Sebaris di kanan judul hanya bila judul (satu baris, dengan ruang cadangan 6%) dan label
 * tanggal muat bersama dalam lebar kolom; kalau tidak, tanggal pindah ke baris tersendiri di bawah perusahaan.
 */
function tataTanggal(judul: string, waktu: string, t: Tok, lebar: number): 'tanpa' | 'sebaris' | 'bawah' {
  if (!waktu) return 'tanpa';
  return lebarTeks(judul, t.jab, true) * 1.06 + GAP_TAG + lebarTag(waktu, t) <= lebar ? 'sebaris' : 'bawah';
}

/** Perkiraan tinggi satu entri (cadangan 6%). Memakai aturan tata tanggal yang sama dengan komponen. */
function tinggiIsi(e: Entri, t: Tok, lebar: number, denganButir: boolean): number {
  const judul = e.judul || e.sub;
  const org = e.judul ? e.sub : '';
  const mode = tataTanggal(judul, e.waktu, t, lebar);
  const lebarJudul = mode === 'sebaris' ? lebar - GAP_TAG - lebarTag(e.waktu, t) : lebar;
  let h = hitungBaris(judul, t.jab, lebarJudul, true) * t.jab * 1.3;
  if (org) h += t.gapOrg + hitungBaris(org, t.org, lebar) * t.org * 1.35;
  if (mode === 'bawah') h += t.gapTag + t.tag * 1.2 + 3;
  if (denganButir && e.butir.length) {
    h += t.gapBlokButir + e.butir.reduce((a, b, i) => a + hitungBaris(b, t.des, lebar - 12) * t.des * 1.5 + (i ? t.gapButir : 0), 0);
  }
  if (e.catatan) h += t.gapCatatan + hitungBaris(e.catatan, t.des, lebar) * t.des * 1.5;
  return h * 1.06;
}

const tinggiDaftar = (daftar: Entri[], t: Tok, lebar: number, denganButir: boolean): number =>
  daftar.reduce((a, e, i) => a + tinggiIsi(e, t, lebar, denganButir) + (i ? t.gapEntri : 0), 0);

/** Perkiraan jumlah baris chip dalam lebar tertentu. */
function barisChip(daftar: string[], lebar: number, ukuran: number): number {
  let baris = 1;
  let x = 0;
  for (const k of daftar) {
    const w = lebarTeks(k, ukuran) + 14 + 4;
    if (x > 0 && x + w > lebar) {
      baris++;
      x = 0;
    }
    x += w;
  }
  return baris;
}

/* ------------------------------------------------------------------ */
/* Komponen bersama                                                      */
/* ------------------------------------------------------------------ */

/** Lambang tunas (dua daun di satu batang): pengganti bingkai foto bila tanpa foto. */
function Tunas({ ukuran }: { ukuran: number }) {
  return (
    <Svg viewBox="0 0 24 24" style={{ width: ukuran, height: ukuran }}>
      <Path d="M12 21V11" stroke={C.hijauSedang} strokeWidth={1.8} strokeLinecap="round" fill="none" />
      <Path d="M12 13C12 9 9 6.3 5 6.3 5 10.3 8 13 12 13Z" fill={C.hijau} />
      <Path d="M12 15.5C12 12 14.4 9.5 19 9.5 19 13 16.4 15.5 12 15.5Z" fill={C.pasir} />
    </Svg>
  );
}

/** Judul bernomor: kolom nomor berlebar tetap, judul sejajar vertikal dengan nomor, garis mengisi sisa lebar. */
function Heading({ nomor, teks, t }: { nomor: string; teks: string; t: Tok }) {
  return (
    <View minPresenceAhead={60} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: t.gapHead }}>
      <View style={{ width: t.nomorW }}>
        <Text style={{ fontFamily: 'Times-Italic', fontSize: t.nomor, lineHeight: 1, color: C.emas }}>{nomor}</Text>
      </View>
      <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: t.head, lineHeight: 1.2, letterSpacing: 1.1, color: C.tinta }}>{besarkan(teks)}</Text>
      <View style={{ flex: 1, height: 0.7, backgroundColor: C.garis, marginLeft: 9 }} />
    </View>
  );
}

/** Label tanggal dengan area sendiri. */
function Tag({ teks, t, sebaris, atas = 0 }: { teks: string; t: Tok; sebaris?: boolean; atas?: number }) {
  return (
    <Text
      style={{
        alignSelf: 'flex-start',
        fontFamily: 'Helvetica-Bold',
        fontSize: t.tag,
        lineHeight: 1.2,
        letterSpacing: 0.2,
        color: C.hijauTua,
        backgroundColor: C.tag,
        borderRadius: 6,
        paddingVertical: 1.5,
        paddingHorizontal: 6,
        marginTop: atas,
        ...(sebaris ? { marginLeft: GAP_TAG, flexShrink: 0 } : {}),
      }}
    >
      {teks}
    </Text>
  );
}

/** Daftar deskripsi di bawah informasi pekerjaan. Titik sejajar dengan baris pertama; teks membungkus di kolomnya sendiri. */
function Butir({ butir, t }: { butir: string[]; t: Tok }) {
  return (
    <View style={{ marginTop: t.gapBlokButir }}>
      {butir.map((b, i) => (
        <View key={i} wrap={false} style={{ flexDirection: 'row', marginTop: i === 0 ? 0 : t.gapButir }}>
          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: C.emas, marginTop: t.des * 0.75 - 2, marginRight: 8 }} />
          <Text style={{ flex: 1, fontSize: t.des, lineHeight: 1.5, color: C.badan }}>{b}</Text>
        </View>
      ))}
    </View>
  );
}

/**
 * Skeleton entri tunggal untuk SEMUA jenis bagian. Judul = e.judul (atau e.sub bila judul kosong); baris kedua = e.sub.
 */
function IsiEntri({ e, t, lebar, denganButir }: { e: Entri; t: Tok; lebar: number; denganButir: boolean }) {
  const judul = e.judul || e.sub;
  const org = e.judul ? e.sub : '';
  const mode = tataTanggal(judul, e.waktu, t, lebar);
  return (
    <View>
      <View wrap={false} minPresenceAhead={50} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <Text style={{ flex: 1, fontFamily: 'Helvetica-Bold', fontSize: t.jab, lineHeight: 1.3, color: C.tinta }}>{judul}</Text>
        {mode === 'sebaris' ? <Tag teks={e.waktu} t={t} sebaris /> : null}
      </View>
      {org ? <Text style={{ marginTop: t.gapOrg, fontSize: t.org, lineHeight: 1.35, color: C.hijauSedang }}>{org}</Text> : null}
      {mode === 'bawah' ? <Tag teks={e.waktu} t={t} atas={t.gapTag} /> : null}
      {denganButir && e.butir.length ? <Butir butir={e.butir} t={t} /> : null}
      {e.catatan ? <Text style={{ marginTop: t.gapCatatan, fontSize: t.des, lineHeight: 1.5, color: C.redup }}>{e.catatan}</Text> : null}
    </View>
  );
}

/** Kartu proyek: nomor di kolom sendiri, terpisah dari judul proyek dan tahun. */
function KartuProyek({ e, urut, t, lebar, terakhir }: { e: Entri; urut: number; t: Tok; lebar: number; terakhir: boolean }) {
  const NOMOR_W = 26;
  const PAD = 9;
  // Nama proyek = e.sub bila ada (e.judul menjadi peran); selain itu e.judul.
  const nama = e.sub || e.judul;
  const peran = e.sub ? e.judul : '';
  return (
    <View wrap={false} style={{ backgroundColor: C.kartu, borderWidth: 0.7, borderColor: C.garis, borderRadius: 4, padding: PAD, marginBottom: terakhir ? 0 : t.gapEntri }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ width: NOMOR_W }}>
          <Text style={{ fontFamily: 'Times-Roman', fontSize: 13, lineHeight: 1.1, color: '#9BB0A3' }}>{String(urut).padStart(2, '0')}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <IsiEntri e={{ ...e, judul: nama, sub: peran }} t={t} lebar={lebar - PAD * 2 - NOMOR_W} denganButir />
        </View>
      </View>
    </View>
  );
}

/** Satu bagian kolom utama atau yang dipindah ke bawahnya. */
function BagianView({ b, nomor, t, lebar }: { b: BagianUtama; nomor: string; t: Tok; lebar: number }) {
  const denganButir = b.kunci !== 'pendidikan' && b.kunci !== 'sertifikasi';
  return (
    <View style={{ marginBottom: t.gapBagian }}>
      <Heading nomor={nomor} teks={b.judul} t={t} />
      {b.entri.map((e, i) =>
        b.kunci === 'proyek' ? (
          <KartuProyek key={i} e={e} urut={i + 1} t={t} lebar={lebar} terakhir={i === b.entri.length - 1} />
        ) : (
          <View key={i} style={{ marginBottom: i === b.entri.length - 1 ? 0 : t.gapEntri }}>
            <IsiEntri e={e} t={t} lebar={lebar} denganButir={denganButir} />
          </View>
        ),
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Kepala                                                                */
/* ------------------------------------------------------------------ */

/**
 * Ukuran nama dari perkiraan lebar teks sebenarnya. Times-Bold lebih sempit daripada Helvetica-Bold (dasar perkiraan),
 * jadi 0,9 dipakai agar perkiraan tetap berhati-hati. Muat satu baris = besar; selain itu dua baris dengan jarak baris
 * lebih lega. Ukuran diturunkan bertahap sampai blok nama + posisi tidak menyentuh baris kontak.
 */
function rancangKepala(nama: string, posisi: string, lebar: number): { ukNama: number; lhNama: number; ukPosisi: number } {
  const satu = [40, 36, 32, 28].find((u) => hitungBaris(nama, u * 0.9, lebar, true) <= 1);
  const dua = [34, 30, 27, 24].find((u) => hitungBaris(nama, u * 0.9, lebar, true) <= 2);
  let ukNama = satu ?? dua ?? 22;
  const lhNama = satu ? 1.05 : 1.12;
  let ukPosisi = 10.5;
  const tinggiBlok = () =>
    hitungBaris(nama, ukNama * 0.9, lebar, true) * ukNama * lhNama + (posisi ? 8 + hitungBaris(posisi, ukPosisi, lebar, true) * ukPosisi * 1.35 : 0) + 12;
  while (tinggiBlok() > BATAS_BLOK_NAMA && ukNama > 20) ukNama -= 2;
  if (tinggiBlok() > BATAS_BLOK_NAMA) ukPosisi = 9.5;
  return { ukNama, lhNama, ukPosisi };
}

/* ------------------------------------------------------------------ */
/* Halaman                                                               */
/* ------------------------------------------------------------------ */

interface Blok {
  kunci: string;
  judul: string;
  /** Perkiraan tinggi (pt) bila ditaruh di kolom kanan. */
  tinggi: number;
  /** Isi untuk kolom kanan. */
  isi: React.ReactNode;
  /** Bentuk bila dipindah ke kolom utama. */
  keUtama: (nomor: string, lebar: number) => React.ReactNode;
  kotak?: boolean;
  ikon?: IkonNama;
}

export function HalamanFreshStart({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const t = tokens(k.sk);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const tampilFoto = cv.identitas.tampilFoto !== false;
  const { utama: bagianUtama, samping: bagianSamping } = pisahBagian(susunBagian(cv), ['pendidikan', 'sertifikasi']);

  const lebarNama = tampilFoto ? 345 : 395;
  const kepala = rancangKepala(nama, posisi, lebarNama);

  /* Blok kandidat kolom kanan, urut prioritas. */
  const kandidat: Blok[] = [];
  const pendidikan = bagianSamping.find((b) => b.kunci === 'pendidikan');
  if (pendidikan) {
    kandidat.push({
      kunci: 'pendidikan',
      judul: 'Pendidikan',
      kotak: true,
      ikon: 'pendidikan',
      tinggi: 36 + tinggiDaftar(pendidikan.entri, t, LEBAR_SAMPING, false),
      isi: pendidikan.entri.map((e, i) => (
        <View key={i} style={{ marginBottom: i === pendidikan.entri.length - 1 ? 0 : t.gapEntri }}>
          <IsiEntri e={e} t={t} lebar={LEBAR_SAMPING} denganButir={false} />
        </View>
      )),
      keUtama: (n, lebar) => <BagianView b={pendidikan} nomor={n} t={t} lebar={lebar} />,
    });
  }
  if (skill.length) {
    kandidat.push({
      kunci: 'keterampilan',
      judul: 'Keahlian',
      tinggi: 18 + barisChip(skill, LEBAR_SAMPING, 8.4) * 21.5,
      isi: <Chips daftar={skill} ukuran={8.4} warna={C.hijauTua} bg={C.tag} radius={9} />,
      keUtama: (n) => (
        <View style={{ marginBottom: t.gapBagian }}>
          <Heading nomor={n} teks="Keahlian" t={t} />
          <Chips daftar={skill} ukuran={8.8} warna={C.hijauTua} bg={C.tag} radius={9} />
        </View>
      ),
    });
  }
  if (bahasa.length) {
    const teksBahasa = bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama));
    kandidat.push({
      kunci: 'bahasa',
      judul: 'Bahasa',
      tinggi: 18 + teksBahasa.reduce((a, x) => a + hitungBaris(x, t.des, LEBAR_SAMPING - 12) * t.des * 1.4 + 4, 0),
      isi: teksBahasa.map((x, i) => (
        <View key={i} wrap={false} style={{ flexDirection: 'row', marginBottom: 4 }}>
          <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: C.emas, marginTop: t.des * 0.7 - 2, marginRight: 8 }} />
          <Text style={{ flex: 1, fontSize: t.des, lineHeight: 1.4 }}>{x}</Text>
        </View>
      )),
      keUtama: (n) => (
        <View style={{ marginBottom: t.gapBagian }}>
          <Heading nomor={n} teks="Bahasa" t={t} />
          <Text style={{ fontSize: t.des, lineHeight: 1.5, color: C.badan }}>{teksBahasa.join('   ·   ')}</Text>
        </View>
      ),
    });
  }
  const sertifikasi = bagianSamping.find((b) => b.kunci === 'sertifikasi');
  if (sertifikasi) {
    kandidat.push({
      kunci: 'sertifikasi',
      judul: 'Sertifikasi & Pelatihan',
      tinggi: 18 + tinggiDaftar(sertifikasi.entri, t, LEBAR_SAMPING, false),
      isi: sertifikasi.entri.map((e, i) => (
        <View key={i} style={{ marginBottom: i === sertifikasi.entri.length - 1 ? 0 : t.gapEntri }}>
          <IsiEntri e={e} t={t} lebar={LEBAR_SAMPING} denganButir={false} />
        </View>
      )),
      keUtama: (n, lebar) => <BagianView b={sertifikasi} nomor={n} t={t} lebar={lebar} />,
    });
  }

  /* Kolom kanan hanya di halaman pertama. Isi yang diperkirakan lebih dari satu halaman: semuanya ke kolom utama (selebar halaman). */
  const disamping: Blok[] = [];
  const dipindah: Blok[] = [];
  if (k.panjang) {
    dipindah.push(...kandidat);
  } else {
    let terpakai = 0;
    for (const b of kandidat) {
      if (terpakai + b.tinggi + 16 <= BATAS_SAMPING) {
        disamping.push(b);
        terpakai += b.tinggi + 16;
      } else {
        dipindah.push(b);
      }
    }
  }
  const adaSamping = disamping.length > 0;
  const lebarUtama = adaSamping ? LEBAR_ISI_HALAMAN - LEBAR_SAMPING - JARAK : LEBAR_ISI_HALAMAN;

  /* Kolom utama. Nomor dihitung berurutan walau ada bagian yang kosong atau disembunyikan. */
  let urutan = 0;
  const nomor = () => String(++urutan).padStart(2, '0');
  const utama: { kunci: string; node: React.ReactNode }[] = [];

  if (ringkasan) {
    utama.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false} style={{ backgroundColor: '#ffffff', borderRadius: 12, padding: 12, marginBottom: t.gapBagian }}>
          <Heading nomor={nomor()} teks="Ringkasan Profil" t={t} />
          <Text style={{ fontSize: t.des, lineHeight: 1.6, color: C.redup }}>{ringkasan}</Text>
        </View>
      ),
    });
  }
  for (const b of bagianUtama) {
    utama.push({ kunci: b.kunci, node: <BagianView b={b} nomor={nomor()} t={t} lebar={lebarUtama} /> });
  }
  for (const b of dipindah) {
    utama.push({ kunci: b.kunci, node: b.keUtama(nomor(), lebarUtama) });
  }
  const celah = k.celah();

  return (
    <Page size="A4" style={s0.halaman}>
      {/* Ornamen dan kepala: halaman pertama saja */}
      <View style={s0.cincin} />
      {tampilFoto ? <View style={s0.bayanganFoto} /> : null}

      <View style={s0.kepala}>
        <View style={[s0.blokNama, { width: lebarNama }]}>
          <Text style={[s0.nama, { fontSize: kepala.ukNama, lineHeight: kepala.lhNama }]}>{nama}</Text>
          {posisi ? <Text style={[s0.posisi, { fontSize: kepala.ukPosisi }]}>{posisi}</Text> : null}
          <View style={s0.aksen} />
        </View>

        {tampilFoto ? (
          <View style={s0.bingkaiFoto}>
            {punyaFoto(cv) ? <Image src={cv.identitas.foto} style={s0.foto} /> : <Text style={s0.inisial}>{inisial(nama)}</Text>}
          </View>
        ) : (
          <View style={s0.lambang}>
            <Tunas ukuran={34} />
          </View>
        )}

        {kontak.length > 0 ? (
          <View style={s0.kontak}>
            {kontak.map((x, i) => (
              <Text key={i} style={s0.kontakTeks}>
                {x.teks}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {/* Kolom kanan: halaman pertama saja */}
      {adaSamping ? (
        <View style={s0.samping}>
          {disamping.map((b) => (
            <View key={b.kunci} style={s0.blokSamping}>
              {b.kotak ? (
                <View style={s0.kotakHijau}>
                  {b.ikon ? (
                    <View style={{ marginRight: 6 }}>
                      <Ikon nama={b.ikon} ukuran={10} warna="#C9DCCF" />
                    </View>
                  ) : null}
                  <Text style={s0.kotakTeks}>{besarkan(b.judul)}</Text>
                </View>
              ) : (
                <Text style={s0.labelSamping}>{besarkan(b.judul)}</Text>
              )}
              {b.isi}
            </View>
          ))}
        </View>
      ) : null}

      {/* Kolom utama: mengalir ke halaman berikutnya. Selebar halaman bila tidak ada kolom kanan. */}
      <View style={{ marginRight: adaSamping ? LEBAR_SAMPING + JARAK : 0, flexGrow: 1 }}>
        <View style={{ height: TINGGI_KEPALA - 34 + 6 }} />
        {utama.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celah} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <View fixed style={s0.kaki}>
        <Text>{besarkan(nama)}</Text>
        <Text render={({ pageNumber, totalPages }) => `HALAMAN ${pageNumber} / ${totalPages}`} />
      </View>

      <PenutupHalaman cv={cv} kiri={MARGIN} kanan={MARGIN} atas={14} nomor={false} warna={C.redupTerang} />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
