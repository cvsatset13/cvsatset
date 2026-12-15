import React from 'react';
import { Image, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import {
  besarkan,
  daftarBahasa,
  daftarKeterampilan,
  inisial,
  jr,
  kontakBaris,
  punyaFoto,
  ringkasanTeks,
  susunBagian,
  uk,
  ukuranMuat,
} from '../cv-utils';
import { Chips, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { Renggang, hitungBaris, komposisi, tinggiBagian, tinggiParagraf } from './adaptif';

/**
 * Corporate Blue (id: modern): header biru penuh di atas, kolom samping terang.
 *
 * Susunan berubah mengikuti isi (lihat adaptif.tsx):
 * - Tanpa foto: tidak ada bingkai; kontak pindah ke sisi kanan kepala sehingga kepala tetap seimbang.
 * - Kolom samping terlalu tipis (hampir kosong): diruntuhkan menjadi satu kolom penuh; kontak di kepala,
 *   keterampilan menjadi chip, bahasa satu baris.
 * - Kolom samping jauh lebih panjang dari kolom utama: keterampilan dipindah ke kolom utama.
 * - Isi sedikit: kepala lebih tinggi, huruf dan jarak lebih lapang, sisa tinggi dibagi rata antar bagian
 *   (kedua kolom) dengan batas maksimum. Isi banyak mengalir ke halaman lanjutan dengan nama dan nomor halaman.
 */

const LEBAR_SAMPING = 190;
const KEPALA_DASAR = 132;
const SISI = 34;
const LEBAR_ISI_SAMPING = LEBAR_SAMPING - 40;
const BIRU = '#1d4ed8';
const BIRU_TUA = '#1e3a8a';

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: 36,
    paddingBottom: 36,
    paddingRight: SISI,
    fontFamily: 'Helvetica',
    fontSize: 9.6,
    color: '#1e293b',
  },
  latar: { position: 'absolute', top: 0, bottom: 0, left: 0, width: LEBAR_SAMPING, backgroundColor: '#eff4ff' },
  kepala: {
    marginTop: -36,
    marginRight: -SISI,
    paddingHorizontal: SISI,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BIRU,
  },
  fotoCincin: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: '#ffffff',
    backgroundColor: BIRU_TUA,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
  },
  foto: { width: 86, height: 86, borderRadius: 43, objectFit: 'cover' },
  inisial: { fontFamily: 'Helvetica-Bold', fontSize: 26, color: '#ffffff' },
  nama: { fontFamily: 'Helvetica-Bold', lineHeight: 1.15, color: '#ffffff' },
  posisi: { fontSize: 11.5, color: '#dbeafe', marginTop: 5 },

  sideJudul: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    letterSpacing: 1.2,
    color: BIRU_TUA,
    paddingBottom: 3,
    borderBottomWidth: 0.8,
    borderBottomColor: '#bfd3fb',
    marginTop: 16,
    marginBottom: 7,
  },
  sideTeks: { color: '#1e293b', lineHeight: 1.4, marginBottom: 3.5 },
  sideRedup: { fontSize: 8.2, color: '#64748b', lineHeight: 1.3 },

  utama: { paddingTop: 12 },
  judul: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10.5,
    letterSpacing: 0.9,
    color: BIRU_TUA,
    marginTop: 15,
    paddingBottom: 3,
    borderBottomWidth: 0.8,
    borderBottomColor: '#cbd5e1',
    marginBottom: 7,
  },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 10.2, color: '#0f172a', flex: 1 },
  waktu: { fontSize: 8.8, color: '#64748b', marginLeft: 8 },
  sub: { fontSize: 9.5, color: '#334155', marginTop: 1 },
  ringkasan: { lineHeight: 1.5, color: '#334155' },
});

export function HalamanModern({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'latar', 'kepala', 'fotoCincin', 'foto', 'inisial', 'nama']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const tampilFoto = cv.identitas.tampilFoto !== false;

  /* ---- Keputusan komposisi (perkiraan kasar, hanya memilih susunan) ---- */
  const lebarUtama = 595 - SISI - (LEBAR_SAMPING + 24);
  const opsiEntri = { lebar: lebarUtama };
  const tUtama =
    (ringkasan ? 34 + tinggiParagraf(ringkasan, 9.6, lebarUtama, 1.5) : 0) + bagian.reduce((t, b) => t + tinggiBagian(b, opsiEntri), 0);
  const tSkill = skill.length ? 36 + skill.reduce((t, x) => t + hitungBaris(x, 9.6, LEBAR_ISI_SAMPING) * 9.6 * 1.4 + 3.5, 0) : 0;
  const tBahasa = bahasa.length ? 36 + bahasa.length * 26 : 0;
  const tKontakSamping = tampilFoto && kontak.length ? 20 + kontak.length * 16 : 0;

  // Keterampilan pindah ke kolom utama bila terlalu banyak, atau bila kolom samping jauh lebih panjang dari kolom utama.
  let skillDiSamping = skill.length > 0 && skill.length <= 16;
  if (skillDiSamping && tUtama > 0 && tKontakSamping + tSkill + tBahasa > 1.35 * tUtama) skillDiSamping = false;
  const tSamping = tKontakSamping + (skillDiSamping ? tSkill : 0) + tBahasa;
  // Kolom samping yang hampir kosong tidak layak jadi kolom: runtuhkan menjadi satu kolom.
  const duaKolom = tSamping >= 120;
  const kontakDiKepala = kontak.length > 0 && !(duaKolom && tampilFoto);
  const skillDiUtama = skill.length > 0 && !(duaKolom && skillDiSamping);
  const bahasaDiUtama = bahasa.length > 0 && !duaKolom;

  const tinggiKepala = Math.round(KEPALA_DASAR * (1 + 0.2 * k.longgar));
  const lebarKontakKepala = 168;
  const lebarNama = 527 - (tampilFoto ? 112 : 0) - (kontakDiKepala ? lebarKontakKepala + 16 : 0);
  const celah = k.celah();
  const celahSamping = k.celah(1.5);

  // Gaya diratakan dulu (bisa berupa objek atau array objek) agar aman dipakai ulang pada Link maupun Text.
  const teksKontak = (x: { teks: string; href?: string }, i: number, gaya: any) => {
    const g = Object.assign({}, ...(Array.isArray(gaya) ? gaya : [gaya]));
    return x.href ? (
      <Link key={i} src={x.href} style={[g, { textDecoration: 'none' }]}>
        {x.teks}
      </Link>
    ) : (
      <Text key={i} style={g}>
        {x.teks}
      </Text>
    );
  };

  /* ---- Kolom samping ---- */
  const blokSamping: { kunci: string; node: React.ReactNode }[] = [];
  if (duaKolom && tampilFoto && kontak.length) {
    blokSamping.push({
      kunci: 'kontak',
      node: (
        <View>
          <Text style={[s.sideJudul, { marginTop: 0 }]}>KONTAK</Text>
          {kontak.map((x, i) => teksKontak(x, i, [s.sideTeks, { fontSize: ukuranMuat(x.teks, LEBAR_ISI_SAMPING, 9) }]))}
        </View>
      ),
    });
  }
  if (duaKolom && skill.length && skillDiSamping) {
    blokSamping.push({
      kunci: 'keterampilan',
      node: (
        <View>
          <Text style={[s.sideJudul, { marginTop: 0 }]}>KETERAMPILAN</Text>
          {skill.map((x, i) => (
            <Text key={i} style={s.sideTeks}>
              {x}
            </Text>
          ))}
        </View>
      ),
    });
  }
  if (duaKolom && bahasa.length) {
    blokSamping.push({
      kunci: 'bahasa',
      node: (
        <View>
          <Text style={[s.sideJudul, { marginTop: 0 }]}>BAHASA</Text>
          {bahasa.map((b, i) => (
            <View key={i} style={{ marginBottom: 3.5 }}>
              <Text style={[s.sideTeks, { marginBottom: 0 }]}>{b.nama}</Text>
              {b.level ? <Text style={s.sideRedup}>{b.level}</Text> : null}
            </View>
          ))}
        </View>
      ),
    });
  }

  /* ---- Kolom utama ---- */
  const utama: { kunci: string; node: React.ReactNode }[] = [];
  if (ringkasan) {
    utama.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false}>
          <Text style={[s.judul, { marginTop: 8 }]}>PROFIL</Text>
          <Text style={s.ringkasan}>{ringkasan}</Text>
        </View>
      ),
    });
  }
  for (const b of bagian) {
    utama.push({
      kunci: b.kunci,
      node: (
        <View>
          <Text minPresenceAhead={60} style={s.judul}>
            {besarkan(b.judul)}
          </Text>
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={{ marginBottom: jr(8, sk) }}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#334155" /> : null}
              {e.catatan ? <Text style={[s.sub, { marginTop: 2 }]}>{e.catatan}</Text> : null}
            </View>
          ))}
        </View>
      ),
    });
  }
  if (skillDiUtama) {
    utama.push({
      kunci: 'keterampilan',
      node: (
        <View>
          <Text minPresenceAhead={40} style={s.judul}>
            KETERAMPILAN
          </Text>
          <Chips daftar={skill} ukuran={uk(8.8, sk)} warna={BIRU_TUA} bg="#e0e9ff" radius={9} />
        </View>
      ),
    });
  }
  if (bahasaDiUtama) {
    utama.push({
      kunci: 'bahasa',
      node: (
        <View>
          <Text minPresenceAhead={40} style={s.judul}>
            BAHASA
          </Text>
          <Text style={s.ringkasan}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   \u00b7   ')}</Text>
        </View>
      ),
    });
  }

  return (
    <Page size="A4" style={[s.halaman, { paddingLeft: duaKolom ? 0 : SISI }]}>
      {duaKolom ? <View fixed style={s.latar} /> : null}

      <View style={[s.kepala, { height: tinggiKepala, marginLeft: duaKolom ? 0 : -SISI }]}>
        {tampilFoto ? (
          <View style={s.fotoCincin}>
            {punyaFoto(cv) ? <Image src={cv.identitas.foto} style={s.foto} /> : <Text style={s.inisial}>{inisial(nama)}</Text>}
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukuranMuat(nama, lebarNama, 26 * (1 + 0.2 * k.longgar)) }]}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{posisi}</Text> : null}
        </View>
        {kontakDiKepala ? (
          <View style={{ width: lebarKontakKepala, marginLeft: 16, alignItems: 'flex-end' }}>
            {kontak.map((x, i) =>
              teksKontak(x, i, { fontSize: ukuranMuat(x.teks, lebarKontakKepala, 9.4), color: '#dbeafe', marginBottom: 3, textAlign: 'right' }),
            )}
          </View>
        ) : null}
      </View>

      {blokSamping.length ? (
        <View style={{ position: 'absolute', top: tinggiKepala + 20, bottom: 36, left: 0, width: LEBAR_SAMPING, paddingHorizontal: 20 }}>
          {blokSamping.map((b, i) => (
            <React.Fragment key={b.kunci}>
              {i > 0 ? <Renggang maks={celahSamping} /> : null}
              {b.node}
            </React.Fragment>
          ))}
        </View>
      ) : null}

      <View style={[s.utama, { marginLeft: duaKolom ? LEBAR_SAMPING + 24 : 0, flexGrow: 1 }]}>
        {utama.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celah} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <PenutupHalaman cv={cv} kiri={duaKolom ? LEBAR_SAMPING + 24 : SISI} kanan={SISI} atas={14} bawah={16} warna="#94a3b8" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
