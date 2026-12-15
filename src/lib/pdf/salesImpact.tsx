import React from 'react';
import { Page, Polygon, StyleSheet, Svg, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, kontakBaris, ringkasanTeks, sorotanAngka, susunBagian } from '../cv-utils';
import { komposisi } from './adaptif';
import { Avatar, Chips, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { pisahBagian } from './susun';

/**
 * Sales Impact: header gelap dengan baji oranye diagonal, kartu sorotan angka (diambil dari tulisan pengguna sendiri),
 * badan dua kolom dengan kolom ringkas di kanan. Pengalaman dan pencapaian menjadi pusat perhatian.
 */

const OR = '#e4572e';
const OR_TUA = '#b83c14';
const GELAP = '#1f2430';
const MUDA = '#fff1ec';
const M = 40;
const TINGGI = 148;
const LEBAR_KANAN = 160;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 34, paddingBottom: 42, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1f2937' },
  kepala: { marginTop: -34, marginHorizontal: -M, height: TINGGI, backgroundColor: GELAP, paddingHorizontal: M, justifyContent: 'center' },
  nama: { fontFamily: 'Helvetica-Bold', color: '#ffffff', lineHeight: 1.05 },
  posisi: { marginTop: 8, fontFamily: 'Helvetica-Bold', fontSize: 10, letterSpacing: 1.6, color: '#ff8a5c' },
  jalurKontak: { marginHorizontal: -M, paddingHorizontal: M, paddingVertical: 7, backgroundColor: MUDA, flexDirection: 'row', flexWrap: 'wrap' },
  kontakItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  belah: { width: 5, height: 5, backgroundColor: OR, marginRight: 6, transform: 'rotate(45deg)' },
  kontakTeks: { fontSize: 8.4, color: '#7c2d12' },

  labelSorotan: { marginTop: 14, marginBottom: 6, fontFamily: 'Helvetica-Bold', fontSize: 7.4, letterSpacing: 1.4, color: OR_TUA },
  kartu: { padding: 8, borderLeftWidth: 3, borderLeftColor: OR, borderWidth: 0.8, borderColor: '#f6c9b8', backgroundColor: '#ffffff' },
  angka: { fontFamily: 'Helvetica-Bold', fontSize: 15, color: OR, lineHeight: 1.1 },
  angkaTeks: { marginTop: 3, fontSize: 7.6, lineHeight: 1.35, color: '#4b5563' },

  badan: { flexDirection: 'row', marginTop: 14 },
  utama: { flex: 1 },
  kanan: { width: LEBAR_KANAN, marginLeft: 20, padding: 11, backgroundColor: '#f5f6f8', borderTopWidth: 3, borderTopColor: GELAP, alignSelf: 'flex-start' },

  lead: { paddingLeft: 10, borderLeftWidth: 3, borderLeftColor: OR, fontSize: 9.8, lineHeight: 1.55, color: '#374151' },
  judulBaris: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 8 },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 10.2, letterSpacing: 1, color: GELAP, marginRight: 8 },
  judulGaris: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10.3, color: GELAP },
  waktu: { marginLeft: 8, paddingVertical: 1.5, paddingHorizontal: 6, borderRadius: 7, backgroundColor: MUDA, fontFamily: 'Helvetica-Bold', fontSize: 7.6, color: OR_TUA },
  sub: { marginTop: 1, fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: OR_TUA },
  catatan: { marginTop: 2, fontSize: 9.5, color: '#6b7280' },
  entri: { marginBottom: 9 },

  sampingJudul: { marginBottom: 6, fontFamily: 'Helvetica-Bold', fontSize: 7.8, letterSpacing: 1.3, color: GELAP },
  sampingBlok: { marginBottom: 12 },
  sampingEntri: { marginBottom: 6 },
  sampingNama: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: GELAP },
  sampingSub: { fontSize: 9.5, color: '#6b7280' },
});

const Judul = ({ s, teks }: { s: typeof s0; teks: string }) => (
  <View minPresenceAhead={60} style={s.judulBaris}>
    <Text style={s.judulTeks}>{besarkan(teks)}</Text>
    <View style={s.judulGaris} />
  </View>
);

export function HalamanSalesImpact({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const sorotan = sorotanAngka(cv, 3);
  const { utama, samping } = pisahBagian(susunBagian(cv), ['pendidikan', 'sertifikasi']);
  const foto = cv.identitas.tampilFoto !== false;
  const adaKanan = skill.length > 0 || bahasa.length > 0 || samping.length > 0;
  const ukNama = Math.max(18, Math.min(31, 330 / (nama.length * 0.62)));
  const lebarKartu = sorotan.length >= 3 ? '32%' : sorotan.length === 2 ? '48.5%' : '60%';

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.kepala}>
        <Svg viewBox="0 0 235 148" style={{ position: 'absolute', top: 0, right: 0, width: 235, height: TINGGI }}>
          <Polygon points="95,0 235,0 235,148 24,148" fill={OR} />
        </Svg>
        <View style={{ width: 340 }}>
          <Text style={[s.nama, { fontSize: ukNama }]}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
        </View>
        {foto ? (
          <View style={{ position: 'absolute', top: 33, right: M }}>
            <Avatar cv={cv} ukuran={82} bg="#ffd2c2" fg={OR_TUA} garis="#ffffff" tebal={3} font="Helvetica-Bold" />
          </View>
        ) : kontak.length ? (
          <View style={{ position: 'absolute', top: 40, right: M, width: 150 }}>
            {kontak.map((k, i) => (
              <Text key={i} style={{ textAlign: 'right', fontSize: 8.6, color: '#ffffff', marginBottom: 4 }}>
                {k.teks}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {foto && kontak.length ? (
        <View style={s.jalurKontak}>
          {kontak.map((k, i) => (
            <View key={i} style={s.kontakItem}>
              <View style={s.belah} />
              <Text style={s.kontakTeks}>{k.teks}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {sorotan.length ? (
        <View wrap={false}>
          <Text style={s.labelSorotan}>SOROTAN DARI PENGALAMAN</Text>
          <View style={{ flexDirection: 'row' }}>
            {sorotan.map((x, i) => (
              <View key={i} style={[s.kartu, { width: lebarKartu, marginRight: i < sorotan.length - 1 ? '1.5%' : 0 }]}>
                <Text style={s.angka}>{x.angka}</Text>
                <Text style={s.angkaTeks}>{x.teks}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={s.badan}>
        <View style={[s.utama, adaKanan ? {} : { marginRight: 0 }]}>
          {ringkasan ? (
            <View>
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
              <View style={s.sampingBlok}>
                <Text style={s.sampingJudul}>KEAHLIAN</Text>
                <Chips daftar={skill} ukuran={7.8} warna="#ffffff" bg={GELAP} radius={3} />
              </View>
            ) : null}
            {samping.map((b) => (
              <View key={b.kunci} style={s.sampingBlok}>
                <Text style={s.sampingJudul}>{besarkan(b.kunci === 'sertifikasi' ? 'Sertifikasi' : b.judul)}</Text>
                {b.entri.map((e, i) => (
                  <View key={i} wrap={false} style={s.sampingEntri}>
                    <Text style={s.sampingNama}>{b.kunci === 'pendidikan' && e.sub ? e.sub : e.judul}</Text>
                    {b.kunci === 'pendidikan' && e.sub && e.judul ? <Text style={s.sampingSub}>{e.judul}</Text> : null}
                    {b.kunci !== 'pendidikan' && e.sub ? <Text style={s.sampingSub}>{e.sub}</Text> : null}
                    {e.waktu ? <Text style={s.sampingSub}>{e.waktu}</Text> : null}
                    {e.catatan ? <Text style={s.sampingSub}>{e.catatan}</Text> : null}
                  </View>
                ))}
              </View>
            ))}
            {bahasa.length ? (
              <View style={[s.sampingBlok, { marginBottom: 0 }]}>
                <Text style={s.sampingJudul}>BAHASA</Text>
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
