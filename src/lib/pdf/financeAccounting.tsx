import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, jr, kontakBaris, ringkasanTeks, susunBagian, uk, ukuranMuat, type Entri } from '../cv-utils';
import { Renggang, komposisi } from './adaptif';
import { Avatar, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';

/**
 * Finance & Accounting (id: finance-accounting): bergaya LAPORAN KEUANGAN yang tenang dan terukur.
 *
 * Ciri khas: nama serif dengan garis ganda (tebal dan tipis) seperti kop laporan, judul bagian dalam bar hijau tua
 * bergaris samping, ringkasan dalam kotak bergaris atas-bawah, dan setiap entri berbentuk BARIS BUKU BESAR: jabatan
 * di kiri, periode di kanan, dihubungkan garis titik-titik. Keterampilan tampil sebagai tabel dua kolom bergaris tipis.
 *
 * Susunan berubah mengikuti isi (lihat adaptif.tsx): bagian kosong hilang, isi sedikit membuat huruf dan jarak lebih
 * lapang, tanpa foto nama memakai seluruh lebar kepala, tanpa kontak kepala hanya nama dan jabatan, isi banyak
 * mengalir ke halaman lanjutan dengan nama dan nomor halaman.
 */

const HIJAU = '#1f4d3a';
const HIJAU_MUDA = '#eaf1ec';
const GARIS = '#9fb3a6';
const INK = '#14201a';
const REDUP = '#5b6b61';
const M = 44;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 40, paddingBottom: 46, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.42, color: '#26332b' },
  nama: { fontFamily: 'Times-Bold', color: INK, lineHeight: 1.06 },
  posisi: { marginTop: 5, fontFamily: 'Helvetica-Bold', fontSize: 9.4, letterSpacing: 1.6, color: HIJAU },
  kontak: { color: '#33423a', textAlign: 'right', marginBottom: 2.5 },
  garisTebal: { height: 2.4, backgroundColor: HIJAU, marginTop: 12 },
  garisTipis: { height: 0.7, backgroundColor: HIJAU, marginTop: 2.2 },
  bar: { marginTop: 13, marginBottom: 7, paddingVertical: 3.5, paddingHorizontal: 8, backgroundColor: HIJAU_MUDA, borderLeftWidth: 3, borderLeftColor: HIJAU },
  barTeks: { fontFamily: 'Helvetica-Bold', fontSize: 9, letterSpacing: 1.3, color: HIJAU },
  kotakRingkas: { paddingVertical: 8, paddingHorizontal: 9, backgroundColor: '#f5f8f6', borderTopWidth: 0.7, borderBottomWidth: 0.7, borderColor: GARIS },
  teks: { lineHeight: 1.5, color: '#33423a' },
  judulEntri: { flexShrink: 1, fontFamily: 'Helvetica-Bold', fontSize: 10, color: INK },
  waktu: { fontSize: 8.8, color: REDUP },
  titik: { flexGrow: 1, marginHorizontal: 5, marginBottom: 3, borderBottomWidth: 0.7, borderBottomColor: GARIS, borderBottomStyle: 'dotted' },
  sub: { fontSize: 9.5, color: HIJAU, marginTop: 1 },
  catatan: { fontSize: 9.5, color: REDUP, marginTop: 2 },
  selKeahlian: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3.2, borderBottomWidth: 0.5, borderBottomColor: '#cfd9d2' },
  kotak: { width: 4.2, height: 4.2, backgroundColor: HIJAU, marginRight: 6 },
});

export function HalamanFinanceAccounting({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'titik', 'garisTebal', 'garisTipis', 'kotak']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const foto = cv.identitas.tampilFoto !== false;
  const celah = k.celah();
  const lebarNama = 507 - (foto ? 74 : 0) - (kontak.length ? 196 : 0);

  const judul = (teks: string) => (
    <View minPresenceAhead={60} style={s.bar}>
      <Text style={s.barTeks}>{besarkan(teks)}</Text>
    </View>
  );

  // Satu baris buku besar: jabatan di kiri, periode di kanan, dihubungkan garis titik-titik.
  const baris = (e: Entri, i: number) => (
    <View key={i} wrap={false} style={{ marginBottom: jr(8, sk) }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <Text style={s.judulEntri}>{e.judul}</Text>
        {e.waktu ? (
          <>
            <View style={s.titik} />
            <Text style={s.waktu}>{e.waktu}</Text>
          </>
        ) : null}
      </View>
      {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
      {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#33423a" /> : null}
      {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
    </View>
  );

  const blok: { kunci: string; node: React.ReactNode }[] = [];
  if (ringkasan) {
    blok.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false}>
          {judul('Ringkasan Profesional')}
          <View style={s.kotakRingkas}>
            <Text style={s.teks}>{ringkasan}</Text>
          </View>
        </View>
      ),
    });
  }
  for (const b of bagian) {
    blok.push({
      kunci: b.kunci,
      node: (
        <View>
          {judul(b.judul)}
          {b.entri.map(baris)}
        </View>
      ),
    });
  }
  if (skill.length) {
    blok.push({
      kunci: 'keterampilan',
      node: (
        <View>
          {judul('Kompetensi')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {skill.map((x, i) => (
              <View key={i} style={[s.selKeahlian, { width: '48.5%', marginRight: i % 2 === 0 ? '3%' : 0 }]}>
                <View style={s.kotak} />
                <Text style={{ flex: 1, fontSize: uk(9.5, sk) }}>{x}</Text>
              </View>
            ))}
          </View>
        </View>
      ),
    });
  }
  if (bahasa.length) {
    blok.push({
      kunci: 'bahasa',
      node: (
        <View wrap={false}>
          {judul('Bahasa')}
          <Text style={s.teks}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   |   ')}</Text>
        </View>
      ),
    });
  }

  return (
    <Page size="A4" style={s.halaman}>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {foto ? (
            <View style={{ marginRight: 14 }}>
              <Avatar cv={cv} ukuran={60} bentuk="kotak" radius={4} bg="#dfe9e2" fg={HIJAU} />
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={[s.nama, { fontSize: ukuranMuat(nama, lebarNama, 27 * (1 + 0.12 * k.longgar)) }]}>{nama}</Text>
            {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
          </View>
          {kontak.length ? (
            <View style={{ width: 186, marginLeft: 14 }}>
              {kontak.map((x, i) => (
                <Text key={i} style={[s.kontak, { fontSize: ukuranMuat(x.teks, 186, 9) }]}>
                  {x.teks}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
        <View style={s.garisTebal} />
        <View style={s.garisTipis} />
      </View>

      <View style={{ flexGrow: 1 }}>
        {blok.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celah} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={16} bawah={16} warna="#7c8b82" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
