import React from 'react';
import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, jr, kontakBaris, punyaFoto, ringkasanTeks, susunBagian, uk, ukuranMuat } from '../cv-utils';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { komposisi } from './adaptif';

/** Office Pro: sidebar navy dengan foto, area isi di kanan. */

const LEBAR = 192;
const EMAS = '#c49a69';

const s0 = StyleSheet.create({
  halaman: { paddingTop: 42, paddingBottom: 40, paddingLeft: LEBAR + 26, paddingRight: 28, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#0f172a' },
  latar: { position: 'absolute', top: 0, bottom: 0, left: 0, width: LEBAR, backgroundColor: '#142b40' },
  atas: { position: 'absolute', top: 0, left: 0, right: 0, height: 7, backgroundColor: EMAS },
  samping: { position: 'absolute', top: 42, left: 0, width: LEBAR, paddingHorizontal: 20, color: '#ffffff' },
  bingkai: { alignSelf: 'center', width: 108, height: 108, borderRadius: 54, borderWidth: 3, borderColor: EMAS, alignItems: 'center', justifyContent: 'center' },
  foto: { width: 94, height: 94, borderRadius: 47, objectFit: 'cover' },
  inisial: { fontFamily: 'Times-Bold', fontSize: 28, color: '#ffffff' },
  nama: { marginTop: 16, textAlign: 'center', fontFamily: 'Times-Bold', fontSize: 20, lineHeight: 1.1 },
  posisi: { marginTop: 7, textAlign: 'center', fontSize: 8, letterSpacing: 0.6, color: '#b8c2cc' },
  label: { marginTop: 18, marginBottom: 7, paddingTop: 12, borderTopWidth: 0.7, borderTopColor: '#3a4f61', fontFamily: 'Helvetica-Bold', fontSize: 7.5, letterSpacing: 0.8, color: '#d4b48e' },
  chip: { marginRight: 4, marginBottom: 4, paddingHorizontal: 6, paddingVertical: 2.5, borderRadius: 8, borderWidth: 0.7, borderColor: '#4a5f72', fontSize: 7.5 },
  judul: { marginBottom: 9, paddingBottom: 4, borderBottomWidth: 0.8, borderBottomColor: '#e2e8f0', fontFamily: 'Helvetica-Bold', fontSize: 9, letterSpacing: 0.8 },
  bagian: { marginBottom: 14 },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10 },
  waktu: { marginLeft: 8, fontSize: 7.5, color: '#64748b' },
  sub: { fontSize: 9.5, color: '#475569' },
});

const Judul = ({ s, teks }: { s: typeof s0; teks: string }) => (
  <Text minPresenceAhead={60} style={s.judul}>
    {besarkan(teks)}
  </Text>
);

export function HalamanOfficePro({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  // Adaptif: hanya kolom utama yang diskalakan. Sidebar (absolut, tinggi tidak mengalir) dan dekorasinya tetap,
  // supaya daftar panjang tidak meluber di bawah halaman.
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'latar', 'atas', 'samping', 'bingkai', 'foto', 'inisial', 'nama', 'posisi', 'label', 'chip']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  // Daftar yang sangat panjang dipindah ke kolom kanan agar tidak terpotong di sidebar.
  const skillDiSamping = skill.length <= 16;

  return (
    <Page size="A4" style={s.halaman}>
      <View fixed style={s.latar} />
      <View fixed style={s.atas} />

      <View style={s.samping}>
        {cv.identitas.tampilFoto !== false ? (
          <View style={s.bingkai}>
            {punyaFoto(cv) ? <Image src={cv.identitas.foto} style={s.foto} /> : <Text style={s.inisial}>{inisial(nama)}</Text>}
          </View>
        ) : null}
        <Text style={[s.nama, cv.identitas.tampilFoto === false ? { marginTop: 0 } : {}]}>{nama}</Text>
        {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}

        {kontakBaris(cv).length ? (
          <View>
            <Text style={s.label}>KONTAK</Text>
            {kontakBaris(cv).map((k, i) => (
              <Text key={i} style={{ marginBottom: 4, fontSize: ukuranMuat(k.teks, LEBAR - 40, 8.5) }}>
                {k.teks}
              </Text>
            ))}
          </View>
        ) : null}

        {skill.length && skillDiSamping ? (
          <View>
            <Text style={s.label}>KEAHLIAN</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {skill.map((k, i) => (
                <Text key={i} style={s.chip}>{k}</Text>
              ))}
            </View>
          </View>
        ) : null}

        {bahasa.length ? (
          <View>
            <Text style={s.label}>BAHASA</Text>
            {bahasa.map((b, i) => (
              <Text key={i} style={{ fontSize: 9.5 }}>{b.level ? `${b.nama} (${b.level})` : b.nama}</Text>
            ))}
          </View>
        ) : null}
      </View>

      {ringkasan ? (
        <View style={s.bagian}>
          <Judul s={s} teks="Ringkasan Profil" />
          <Text style={{ color: '#475569', fontSize: uk(9.5, sk) }}>{ringkasan}</Text>
        </View>
      ) : null}

      {susunBagian(cv).map((b) => (
        <View key={b.kunci} style={s.bagian}>
          <Judul s={s} teks={b.judul} />
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={{ marginBottom: jr(8, sk) }}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#334155" /> : null}
              {e.catatan ? <Text style={s.sub}>{e.catatan}</Text> : null}
            </View>
          ))}
        </View>
      ))}

      {skill.length && !skillDiSamping ? (
        <View style={s.bagian}>
          <Judul s={s} teks="Keahlian" />
          <Text style={{ fontSize: uk(9.5, sk) }}>{skill.join(', ')}</Text>
        </View>
      ) : null}

      <PenutupHalaman cv={cv} kiri={LEBAR + 26} kanan={28} atas={20} bawah={16} warna="#94a3b8" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
