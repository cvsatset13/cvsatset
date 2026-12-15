import React from 'react';
import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import {
  besarkan,
  daftarBahasa,
  daftarKeterampilan,
  inisial,
  kontakBaris,
  punyaFoto,
  ringkasanTeks,
  susunBagian,
  jr,
  uk,
} from '../cv-utils';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { komposisi } from './adaptif';

/** Creative Professional: header emerald, aksen terracotta, tipografi serif untuk judul. */

const EMERALD = '#065f46';
const TERRACOTTA = '#c2410c';

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: 36,
    paddingBottom: 38,
    paddingHorizontal: 40,
    fontFamily: 'Helvetica',
    fontSize: 9.6,
    color: '#1f2937',
  },
  header: {
    backgroundColor: EMERALD,
    marginTop: -36,
    marginHorizontal: -40,
    paddingTop: 30,
    paddingBottom: 24,
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nama: { fontFamily: 'Times-Bold', fontSize: 27, lineHeight: 1.1, color: '#ffffff' },
  posisi: { fontSize: 11.5, color: '#fed7aa', marginTop: 5 },
  fotoCincin: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#ffffff',
    backgroundColor: '#047857',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  foto: { width: 66, height: 66, borderRadius: 33, objectFit: 'cover' },
  inisial: { fontFamily: 'Times-Bold', fontSize: 24, color: '#ffffff' },
  kontakBaris: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, marginBottom: 2 },
  kontakItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginBottom: 3 },
  kontakTitik: { width: 4, height: 4, borderRadius: 2, backgroundColor: TERRACOTTA, marginRight: 5 },
  kontakTeks: { fontSize: 9.2, color: '#334155' },

  judulBaris: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 7 },
  judulBatang: { width: 4, height: 14, backgroundColor: TERRACOTTA, marginRight: 7, borderRadius: 2 },
  judulTeks: { fontFamily: 'Times-Bold', fontSize: 13.5, color: EMERALD },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 10.2, color: '#111827', flex: 1 },
  waktu: { fontSize: 8.8, color: '#6b7280', marginLeft: 8 },
  sub: { fontSize: 9.5, color: TERRACOTTA, marginTop: 1 },
  ringkasan: { lineHeight: 1.5, color: '#374151' },
  chipBaris: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    borderWidth: 0.9,
    borderColor: EMERALD,
    borderRadius: 9,
    paddingVertical: 2.5,
    paddingHorizontal: 8,
    marginRight: 5,
    marginBottom: 5,
  },
  chipTeks: { fontSize: 8.8, color: '#064e3b' },
});

function Judul({ s, teks }: { s: typeof s0; teks: string }) {
  return (
    <View minPresenceAhead={60} style={s.judulBaris}>
      <View style={s.judulBatang} />
      <Text style={s.judulTeks}>{teks}</Text>
    </View>
  );
}

export function HalamanKreatif({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  // Adaptif: huruf dan jarak mengikuti banyak isi (lihat adaptif.tsx). Header, foto, dan titik dekorasi tidak diskalakan.
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'header', 'nama', 'posisi', 'fotoCincin', 'foto', 'inisial', 'kontakTitik']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.nama}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
        </View>
        {cv.identitas.tampilFoto !== false ? (
          <View style={s.fotoCincin}>
            {punyaFoto(cv) ? (
              <Image src={cv.identitas.foto} style={s.foto} />
            ) : (
              <Text style={s.inisial}>{inisial(nama)}</Text>
            )}
          </View>
        ) : null}
      </View>

      {kontak.length ? (
        <View style={s.kontakBaris}>
          {kontak.map((k, i) => (
            <View key={i} style={s.kontakItem}>
              <View style={s.kontakTitik} />
              <Text style={s.kontakTeks}>{k.teks}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {ringkasan ? (
        <View wrap={false}>
          <Judul s={s} teks="Profil" />
          <Text style={[s.ringkasan, { fontSize: uk(9.6, sk) }]}>{ringkasan}</Text>
        </View>
      ) : null}

      {bagian.map((b) => (
        <View key={b.kunci}>
          <Judul s={s} teks={b.judul} />
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={{ marginBottom: jr(8, sk) }}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#374151" /> : null}
              {e.catatan ? <Text style={[s.ringkasan, { marginTop: 2, fontSize: uk(9.6, sk) }]}>{e.catatan}</Text> : null}
            </View>
          ))}
        </View>
      ))}

      {skill.length ? (
        <View>
          <Judul s={s} teks="Keterampilan" />
          <View style={s.chipBaris}>
            {skill.map((x, i) => (
              <View key={i} style={s.chip}>
                <Text style={s.chipTeks}>{x}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {bahasa.length ? (
        <View>
          <Judul s={s} teks="Bahasa" />
          <Text style={[s.ringkasan, { fontSize: uk(9.6, sk) }]}>
            {bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   \u2022   ')}
          </Text>
        </View>
      ) : null}

      <PenutupHalaman cv={cv} kiri={40} kanan={40} atas={14} bawah={16} warna="#6b7280" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
