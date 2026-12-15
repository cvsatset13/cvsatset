import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, kontakBaris, ringkasanTeks, susunBagian } from '../cv-utils';
import { komposisi } from './adaptif';
import { Avatar, Chips, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { pisahBagian } from './susun';

/**
 * Education Professional: satu kolom dengan masthead serif di tengah dan garis ganda. Pengalaman mengajar memimpin;
 * pendidikan dan sertifikasi berdampingan dalam pita dua kolom (atau satu kolom penuh bila hanya salah satunya ada).
 */

const MARUN = '#7a2e3a';
const TINTA = '#1f1a1b';
const M = 48;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 40, paddingBottom: 46, paddingHorizontal: M, fontFamily: 'Times-Roman', fontSize: 10, lineHeight: 1.45, color: TINTA },
  masthead: { alignItems: 'center' },
  atas: { fontFamily: 'Helvetica', fontSize: 7, letterSpacing: 2.4, color: '#8a7f80', marginBottom: 8 },
  nama: { fontFamily: 'Times-Bold', color: MARUN, textAlign: 'center', lineHeight: 1.05 },
  posisi: { marginTop: 6, fontFamily: 'Times-Italic', fontSize: 12.5, color: '#4a3f40', textAlign: 'center' },
  garisTebal: { alignSelf: 'stretch', marginTop: 12, height: 1.8, backgroundColor: MARUN },
  garisTipis: { alignSelf: 'stretch', marginTop: 2.5, height: 0.6, backgroundColor: MARUN },
  kontak: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  kontakTeks: { fontFamily: 'Helvetica', fontSize: 8.4, color: '#4a3f40' },
  judul: { marginTop: 16, marginBottom: 7, paddingBottom: 3, borderBottomWidth: 0.7, borderBottomColor: '#cdb9bc' },
  judulTeks: { fontFamily: 'Times-Bold', fontSize: 10.8, letterSpacing: 1.8, color: MARUN },
  lead: { fontFamily: 'Times-Italic', fontSize: 10.6, lineHeight: 1.55, color: '#3d3435' },
  entri: { marginBottom: 9 },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  entriJudul: { flex: 1, fontFamily: 'Times-Bold', fontSize: 11 },
  waktu: { marginLeft: 8, fontFamily: 'Times-Italic', fontSize: 9.6, color: '#6b5d5f' },
  sub: { fontFamily: 'Times-Italic', fontSize: 10, color: MARUN },
  catatan: { marginTop: 2, fontFamily: 'Times-Roman', fontSize: 9.5, color: '#5e5253' },
});

const Judul = ({ s, teks, lebar }: { s: typeof s0; teks: string; lebar?: boolean }) => (
  <View minPresenceAhead={60} style={[s.judul, lebar ? { marginTop: 0 } : {}]}>
    <Text style={s.judulTeks}>{besarkan(teks)}</Text>
  </View>
);

export function HalamanEducationProfessional({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const { utama, samping } = pisahBagian(susunBagian(cv), ['pendidikan', 'sertifikasi']);
  const foto = cv.identitas.tampilFoto !== false;
  // Dengan foto, nama berbagi baris dengan foto (82pt + jarak 18pt): lebar kolom teks sekitar 399pt.
  const ukNama = Math.max(20, Math.min(foto ? 30 : 32, (foto ? 385 : 440) / (nama.length * 0.58)));
  const teksKontak = kontak.map((k, i) => (
    <Text key={i} style={s.kontakTeks}>
      {i > 0 ? '   \u2022   ' : ''}
      {k.teks}
    </Text>
  ));

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.masthead}>
        {foto ? (
          // Dengan foto: kepala dua kolom. Foto di kiri (82pt, dipusatkan terhadap tinggi kolom teks), lalu kolom teks rata kiri
          // dengan urutan label, nama, posisi, kontak. Kontak ikut masuk kolom ini agar tinggi kepala hanya setinggi foto/teks,
          // bukan menumpuk. Garis ganda di bawahnya tetap selebar halaman sebagai penutup kepala.
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center' }}>
            <Avatar cv={cv} ukuran={82} bg="#f3e6e8" fg={MARUN} garis={MARUN} tebal={2} font="Times-Bold" />
            <View style={{ flex: 1, marginLeft: 18 }}>
              <Text style={[s.atas, { marginBottom: 6, textAlign: 'left' }]}>CURRICULUM VITAE</Text>
              <Text style={[s.nama, { fontSize: ukNama, textAlign: 'left' }]}>{nama}</Text>
              {posisi ? <Text style={[s.posisi, { marginTop: 4, textAlign: 'left' }]}>{posisi}</Text> : null}
              {kontak.length ? <View style={[s.kontak, { marginTop: 8, justifyContent: 'flex-start' }]}>{teksKontak}</View> : null}
            </View>
          </View>
        ) : (
          <>
            <Text style={s.atas}>CURRICULUM VITAE</Text>
            <Text style={[s.nama, { fontSize: ukNama }]}>{nama}</Text>
            {posisi ? <Text style={s.posisi}>{posisi}</Text> : null}
          </>
        )}
        <View style={s.garisTebal} />
        <View style={s.garisTipis} />
        {!foto && kontak.length ? <View style={s.kontak}>{teksKontak}</View> : null}
      </View>

      {ringkasan ? (
        <View>
          <Judul s={s} teks="Profil Pendidik" />
          <Text style={s.lead}>{ringkasan}</Text>
        </View>
      ) : null}

      {skill.length ? (
        <View>
          <Judul s={s} teks="Mata Pelajaran & Keahlian" />
          <Chips daftar={skill} ukuran={8.6} warna={MARUN} garis={MARUN} radius={2} />
        </View>
      ) : null}

      {utama.map((b) => (
        <View key={b.kunci}>
          <Judul s={s} teks={b.judul} />
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={s.entri}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={9.6} warna="#2e2627" fontIsi="Times-Roman" jarak={2} /> : null}
              {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
            </View>
          ))}
        </View>
      ))}

      {samping.length ? (
        <View wrap={false} style={{ flexDirection: 'row' }}>
          {samping.map((b, bi) => (
            <View key={b.kunci} style={{ flex: 1, marginRight: bi < samping.length - 1 ? 22 : 0 }}>
              <Judul s={s} teks={b.judul} />
              {b.entri.map((e, i) => (
                <View key={i} style={{ marginBottom: 6 }}>
                  <Text style={{ fontFamily: 'Times-Bold', fontSize: 10.2 }}>{e.judul}</Text>
                  {e.sub ? <Text style={{ fontFamily: 'Times-Italic', fontSize: 9.6, color: MARUN }}>{e.sub}</Text> : null}
                  {e.waktu ? <Text style={{ fontSize: 9, color: '#6b5d5f' }}>{e.waktu}</Text> : null}
                  {e.catatan ? <Text style={{ fontSize: 9.5, color: '#5e5253' }}>{e.catatan}</Text> : null}
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      {bahasa.length ? (
        <View>
          <Judul s={s} teks="Bahasa" />
          <Text style={{ fontSize: 9.8 }}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   \u2022   ')}</Text>
        </View>
      ) : null}

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={16} bawah={18} warna="#9a8e90" font="Times-Roman" ukuran={8} />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
