import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, kontakBaris, ringkasanTeks, susunBagian } from '../cv-utils';
import { komposisi } from './adaptif';
import { Avatar, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { pisahBagian } from './susun';

/**
 * Industrial Operator: satu kolom, tegas dan fungsional. Pita kuning, panel kompetensi dan sertifikasi di atas,
 * pengalaman dalam baris bertabel (periode di kiri, uraian di kanan). Panel yang kosong hilang dan sisanya melebar.
 */

const KUNING = '#f2b705';
const HITAM = '#141414';
const M = 40;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 34, paddingBottom: 42, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1f1f1f' },
  pita: { marginTop: -34, marginHorizontal: -M, height: 12, backgroundColor: KUNING },
  kepala: { flexDirection: 'row', alignItems: 'center', marginTop: 20, paddingBottom: 12, borderBottomWidth: 3, borderBottomColor: HITAM },
  nama: { fontFamily: 'Helvetica-Bold', color: HITAM, lineHeight: 1.05 },
  posisi: { marginTop: 7, alignSelf: 'flex-start', paddingVertical: 2.5, paddingHorizontal: 7, backgroundColor: KUNING, fontFamily: 'Helvetica-Bold', fontSize: 9.2, letterSpacing: 1.2, color: HITAM },
  kontak: { marginTop: 9, flexDirection: 'row', flexWrap: 'wrap' },
  kontakItem: { marginRight: 14, fontSize: 8.6, color: '#3a3a3a' },
  panelBaris: { flexDirection: 'row', marginTop: 14 },
  panel: { flex: 1, borderWidth: 1.2, borderColor: HITAM },
  panelKepala: { backgroundColor: HITAM, paddingVertical: 3.5, paddingHorizontal: 8 },
  panelJudul: { fontFamily: 'Helvetica-Bold', fontSize: 8, letterSpacing: 1.2, color: KUNING },
  panelIsi: { padding: 8 },
  kotak: { width: 5, height: 5, backgroundColor: KUNING, borderWidth: 0.8, borderColor: HITAM, marginRight: 6, marginTop: 3 },
  profil: { marginTop: 14, paddingLeft: 9, borderLeftWidth: 4, borderLeftColor: KUNING, fontSize: 9.5, lineHeight: 1.5 },
  bar: { marginTop: 15, marginBottom: 2, backgroundColor: HITAM, paddingVertical: 3.5, paddingHorizontal: 8 },
  barTeks: { fontFamily: 'Helvetica-Bold', fontSize: 9, letterSpacing: 1.3, color: '#ffffff' },
  baris: { flexDirection: 'row', paddingVertical: 7, borderBottomWidth: 0.8, borderBottomColor: '#cfcfcf' },
  sel: { width: 92, paddingRight: 8 },
  waktu: { fontFamily: 'Helvetica-Bold', fontSize: 8.4, color: HITAM },
  judul: { fontFamily: 'Helvetica-Bold', fontSize: 10, color: HITAM },
  sub: { fontSize: 9.5, color: '#555555' },
  catatan: { marginTop: 2, fontSize: 9.5, color: '#555555' },
});

const Bar = ({ s, teks }: { s: typeof s0; teks: string }) => (
  <View minPresenceAhead={70} style={s.bar}>
    <Text style={s.barTeks}>{besarkan(teks)}</Text>
  </View>
);

export function HalamanIndustrialOperator({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const { utama, samping } = pisahBagian(susunBagian(cv), ['sertifikasi']);
  const sertifikasi = samping.find((b) => b.kunci === 'sertifikasi');
  const foto = cv.identitas.tampilFoto !== false;
  const ukNama = Math.max(18, Math.min(28, 360 / (nama.length * 0.64)));
  const panelAda = skill.length > 0 || !!sertifikasi;

  const panelSkill = skill.length ? (
    <View style={[s.panel, { marginRight: sertifikasi ? 10 : 0 }]}>
      <View style={s.panelKepala}>
        <Text style={s.panelJudul}>KOMPETENSI & KEMAMPUAN</Text>
      </View>
      <View style={[s.panelIsi, { flexDirection: 'row', flexWrap: 'wrap' }]}>
        {skill.map((k, i) => (
          <View key={i} style={{ width: sertifikasi ? '100%' : '48%', flexDirection: 'row', marginBottom: 3 }}>
            <View style={s.kotak} />
            <Text style={{ flex: 1, fontSize: 9.5 }}>{k}</Text>
          </View>
        ))}
      </View>
    </View>
  ) : null;

  const panelSert = sertifikasi ? (
    <View style={s.panel}>
      <View style={s.panelKepala}>
        <Text style={s.panelJudul}>SERTIFIKASI & LISENSI</Text>
      </View>
      <View style={s.panelIsi}>
        {sertifikasi.entri.map((e, i) => (
          <View key={i} wrap={false} style={{ marginBottom: 5 }}>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 9.5 }}>{e.judul}</Text>
            {e.sub || e.waktu ? <Text style={{ fontSize: 9.5, color: '#555555' }}>{[e.sub, e.waktu].filter(Boolean).join('  |  ')}</Text> : null}
          </View>
        ))}
      </View>
    </View>
  ) : null;

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.pita} />
      <View style={s.kepala}>
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukNama }]}>{besarkan(nama)}</Text>
          {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
          {kontak.length ? (
            <View style={s.kontak}>
              {kontak.map((k, i) => (
                <Text key={i} style={s.kontakItem}>
                  {k.teks}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
        {foto ? <Avatar cv={cv} ukuran={78} bentuk="kotak" radius={3} bg={KUNING} fg={HITAM} garis={HITAM} tebal={2} /> : null}
      </View>

      {panelAda ? (
        <View wrap={false} style={s.panelBaris}>
          {panelSkill}
          {panelSert}
        </View>
      ) : null}

      {ringkasan ? <Text style={s.profil}>{ringkasan}</Text> : null}

      {utama.map((b) => (
        <View key={b.kunci}>
          <Bar s={s} teks={b.judul} />
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={s.baris}>
              <View style={s.sel}>{e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}</View>
              <View style={{ flex: 1 }}>
                <Text style={s.judul}>{e.judul}</Text>
                {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
                {e.butir.length ? <DaftarButir butir={e.butir} ukuran={9.5} warna="#2b2b2b" jarak={2} /> : null}
                {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
              </View>
            </View>
          ))}
        </View>
      ))}

      {bahasa.length ? (
        <View>
          <Bar s={s} teks="Bahasa" />
          <Text style={{ marginTop: 6, fontSize: 9.5 }}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   |   ')}</Text>
        </View>
      ) : null}

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={14} bawah={16} warna="#7a7a7a" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
