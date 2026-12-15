import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, kontakBaris, ringkasanTeks, susunBagian } from '../cv-utils';
import { komposisi } from './adaptif';
import { Avatar, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { pisahBagian } from './susun';

/**
 * Healthcare Professional: dua kolom bersih dan menenangkan. Header pita teal muda; pengalaman klinis di kiri,
 * kompetensi, sertifikasi profesi, pendidikan, dan bahasa sebagai kartu di kanan. Kartu yang kosong tidak tampil.
 */

const TEAL = '#0d9488';
const TEAL_TUA = '#134e4a';
const MUDA = '#ecfaf8';
const TEPI = '#bfe6e1';
const M = 40;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 34, paddingBottom: 42, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1f2937' },
  kepala: { marginTop: -34, marginHorizontal: -M, paddingTop: 30, paddingBottom: 16, paddingHorizontal: M, backgroundColor: MUDA, borderBottomWidth: 3, borderBottomColor: TEAL, flexDirection: 'row', alignItems: 'center' },
  nama: { fontFamily: 'Helvetica-Bold', color: TEAL_TUA, lineHeight: 1.05 },
  posisi: { marginTop: 5, fontFamily: 'Helvetica-Bold', fontSize: 10, color: TEAL },
  kontak: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap' },
  kontakItem: { flexDirection: 'row', alignItems: 'center', marginRight: 14 },
  plus: { width: 6, height: 6, borderRadius: 3, borderWidth: 1.4, borderColor: TEAL, marginRight: 5 },
  kontakTeks: { fontSize: 8.6, color: '#374151' },
  badan: { flexDirection: 'row', marginTop: 16 },
  utama: { flex: 1 },
  kanan: { width: 176, marginLeft: 18 },
  judulBaris: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 7 },
  judulTitik: { width: 8, height: 8, borderRadius: 4, backgroundColor: TEAL, marginRight: 6 },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 10.2, letterSpacing: 0.9, color: TEAL_TUA },
  lead: { fontSize: 9.5, lineHeight: 1.55, color: '#374151' },
  entri: { marginBottom: 9 },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10.2, color: TEAL_TUA },
  waktu: { marginLeft: 8, paddingVertical: 1.5, paddingHorizontal: 6, borderRadius: 7, backgroundColor: MUDA, fontFamily: 'Helvetica-Bold', fontSize: 7.6, color: TEAL },
  sub: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: '#6b7280' },
  catatan: { marginTop: 2, fontSize: 9.5, color: '#6b7280' },
  kartu: { marginBottom: 10, padding: 10, backgroundColor: MUDA, borderWidth: 0.9, borderColor: TEPI, borderRadius: 6 },
  kartuJudul: { marginBottom: 6, fontFamily: 'Helvetica-Bold', fontSize: 7.8, letterSpacing: 1.3, color: TEAL_TUA },
  kartuNama: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: TEAL_TUA },
  kartuSub: { fontSize: 9.5, color: '#6b7280' },
});

const Judul = ({ s, teks }: { s: typeof s0; teks: string }) => (
  <View minPresenceAhead={60} style={s.judulBaris}>
    <View style={s.judulTitik} />
    <Text style={s.judulTeks}>{besarkan(teks)}</Text>
  </View>
);

export function HalamanHealthcareProfessional({ cv, watermark }: { cv: CvData; watermark: boolean }) {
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
  const adaKanan = skill.length > 0 || bahasa.length > 0 || samping.length > 0;
  const ukNama = Math.max(18, Math.min(29, 340 / (nama.length * 0.62)));

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.kepala}>
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukNama }]}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{posisi}</Text> : null}
          {kontak.length ? (
            <View style={s.kontak}>
              {kontak.map((k, i) => (
                <View key={i} style={s.kontakItem}>
                  <View style={s.plus} />
                  <Text style={s.kontakTeks}>{k.teks}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
        {foto ? <Avatar cv={cv} ukuran={78} bg="#ffffff" fg={TEAL} garis={TEAL} tebal={3} /> : null}
      </View>

      <View style={s.badan}>
        <View style={s.utama}>
          {ringkasan ? (
            <View>
              <Judul s={s} teks="Profil" />
              <Text style={s.lead}>{ringkasan}</Text>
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
                  {e.butir.length ? <DaftarButir butir={e.butir} ukuran={9.5} warna="#374151" jarak={2} /> : null}
                  {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
                </View>
              ))}
            </View>
          ))}
        </View>

        {adaKanan ? (
          <View style={s.kanan}>
            {skill.length ? (
              <View wrap={false} style={s.kartu}>
                <Text style={s.kartuJudul}>KOMPETENSI</Text>
                {skill.map((k, i) => (
                  <View key={i} style={{ flexDirection: 'row', marginBottom: 2.5 }}>
                    <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: TEAL, marginRight: 6, marginTop: 4 }} />
                    <Text style={{ flex: 1, fontSize: 9.5 }}>{k}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {samping.map((b) => (
              <View key={b.kunci} wrap={false} style={s.kartu}>
                <Text style={s.kartuJudul}>{b.kunci === 'sertifikasi' ? 'SERTIFIKASI PROFESI' : 'PENDIDIKAN'}</Text>
                {b.entri.map((e, i) => (
                  <View key={i} style={{ marginBottom: 6 }}>
                    <Text style={s.kartuNama}>{b.kunci === 'pendidikan' && e.sub ? e.sub : e.judul}</Text>
                    {b.kunci === 'pendidikan' && e.sub && e.judul ? <Text style={s.kartuSub}>{e.judul}</Text> : null}
                    {b.kunci !== 'pendidikan' && e.sub ? <Text style={s.kartuSub}>{e.sub}</Text> : null}
                    {e.waktu ? <Text style={s.kartuSub}>{e.waktu}</Text> : null}
                    {e.catatan ? <Text style={s.kartuSub}>{e.catatan}</Text> : null}
                  </View>
                ))}
              </View>
            ))}
            {bahasa.length ? (
              <View wrap={false} style={s.kartu}>
                <Text style={s.kartuJudul}>BAHASA</Text>
                {bahasa.map((b, i) => (
                  <Text key={i} style={{ fontSize: 9.5, marginBottom: 2 }}>
                    {b.level ? `${b.nama} (${b.level})` : b.nama}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={13} bawah={16} warna="#9ca3af" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
