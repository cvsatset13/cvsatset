import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, jr, kontakBaris, ringkasanTeks, susunBagian, uk } from '../cv-utils';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { komposisi } from './adaptif';

/**
 * ATS Formal: satu kolom, nama serif besar, garis tebal, entri bernomor.
 * Adaptif: skala konten untuk isi sedikit, bagian kosong hilang, dan halaman lanjutan memuat nama dan posisi di atas.
 * Kaki halaman bawaan (nama dan nomor halaman) dipertahankan.
 */

const s0 = StyleSheet.create({
  halaman: { paddingTop: 46, paddingBottom: 52, paddingHorizontal: 50, fontFamily: 'Helvetica', fontSize: 10, lineHeight: 1.4, color: '#171717' },
  kepala: { borderBottomWidth: 3.5, borderBottomColor: '#171717', paddingBottom: 16 },
  label: { fontSize: 7, letterSpacing: 1, color: '#777777', marginBottom: 18 },
  posisi: { fontFamily: 'Helvetica-Bold', fontSize: 8.5, letterSpacing: 0.8, color: '#a35d3d', marginBottom: 5 },
  nama: { fontFamily: 'Times-Bold', fontSize: 34, lineHeight: 1.05 },
  kontak: { marginTop: 10, fontSize: 10, color: '#545454' },
  judul: { fontFamily: 'Helvetica-Bold', fontSize: 9, letterSpacing: 0.8, marginTop: 18, marginBottom: 9, paddingBottom: 4, borderBottomWidth: 0.8, borderBottomColor: '#e2e8f0' },
  entri: { flexDirection: 'row', marginBottom: 9 },
  nomor: { width: 20, fontFamily: 'Times-Roman', fontSize: 10, color: '#999999' },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10 },
  waktu: { marginLeft: 8, fontSize: 10, color: '#666666' },
  sub: { fontSize: 10, color: '#555555' },
  kaki: { position: 'absolute', bottom: 22, left: 50, right: 50, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 0.7, borderTopColor: '#e5e5e5', paddingTop: 5, fontSize: 6.5, color: '#999999' },
});

function Judul({ s, teks }: { s: typeof s0; teks: string }) {
  return (
    <Text minPresenceAhead={60} style={s.judul}>
      {besarkan(teks)}
    </Text>
  );
}

export function HalamanAtsSignature({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'kaki']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv).map((k) => k.teks).join('  |  ');
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  // Nama panjang diperkecil agar tetap muat dalam dua baris.
  const ukNama = nama.length > 26 ? uk(28, sk) : uk(34, sk);

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.kepala}>
        <Text style={s.label}>CURRICULUM VITAE</Text>
        {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
        <Text style={[s.nama, { fontSize: ukNama }]}>{nama}</Text>
        {kontak ? <Text style={s.kontak}>{kontak}</Text> : null}
      </View>

      {ringkasan ? (
        <View>
          <Judul s={s} teks="Profil Profesional" />
          <Text>{ringkasan}</Text>
        </View>
      ) : null}

      {susunBagian(cv).map((b) => (
        <View key={b.kunci}>
          <Judul s={s} teks={b.judul} />
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={[s.entri, { marginBottom: jr(9, sk) }]}>
              <Text style={s.nomor}>{String(i + 1).padStart(2, '0')}</Text>
              <View style={{ flex: 1 }}>
                <View style={s.baris}>
                  <Text style={s.entriJudul}>{e.judul}</Text>
                  {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
                </View>
                {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
                {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(10, sk)} warna="#333333" /> : null}
                {e.catatan ? <Text style={s.sub}>{e.catatan}</Text> : null}
              </View>
            </View>
          ))}
        </View>
      ))}

      {skill.length ? (
        <View>
          <Judul s={s} teks="Keahlian" />
          <Text>{skill.join('  ·  ')}</Text>
        </View>
      ) : null}

      {bahasa.length ? (
        <View>
          <Judul s={s} teks="Bahasa" />
          <Text>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join(', ')}</Text>
        </View>
      ) : null}

      <View fixed style={s.kaki}>
        <Text>{besarkan(nama)}</Text>
        <Text render={({ pageNumber }) => `CV / ${String(pageNumber).padStart(2, '0')}`} />
      </View>

      {/* Kaki sudah memuat nomor halaman, jadi hanya kepala halaman lanjutan yang ditambahkan. */}
      <PenutupHalaman cv={cv} kiri={50} kanan={50} atas={22} nomor={false} warna="#8a8a8a" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
