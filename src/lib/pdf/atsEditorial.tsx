import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, jr, kontakBaris, ringkasanTeks, susunBagian, uk } from '../cv-utils';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { komposisi } from './adaptif';

/** ATS Editorial: satu kolom bergaya majalah, serif, judul bagian bernomor. */

const s0 = StyleSheet.create({
  halaman: { paddingTop: 40, paddingBottom: 52, paddingHorizontal: 46, fontFamily: 'Times-Roman', fontSize: 10, lineHeight: 1.4, color: '#1e2933' },
  kepala: { borderTopWidth: 0.8, borderBottomWidth: 0.8, borderColor: '#b9c1c5', paddingVertical: 18 },
  bilah: { position: 'absolute', left: -46, top: 0, bottom: 0, width: 7, backgroundColor: '#24445a' },
  nama: { fontSize: 36, lineHeight: 1.05 },
  barisPosisi: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  strip: { width: 30, height: 1.5, backgroundColor: '#c2764f', marginRight: 8 },
  posisi: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 8.5, letterSpacing: 0.8, color: '#31536a' },
  kontak: { marginTop: 12, fontFamily: 'Helvetica', fontSize: 8, color: '#586873' },
  judul: { flexDirection: 'row', alignItems: 'center', marginTop: 18, marginBottom: 8 },
  nomor: { width: 20, fontFamily: 'Helvetica-Bold', fontSize: 8, color: '#c2764f' },
  teksJudul: { fontFamily: 'Times-Bold', fontSize: 13, marginRight: 10 },
  garis: { flex: 1, height: 0.8, backgroundColor: '#d9e0e3' },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { flex: 1, fontFamily: 'Times-Bold', fontSize: 11 },
  waktu: { marginLeft: 8, fontFamily: 'Helvetica', fontSize: 7.5, color: '#667780' },
  sub: { color: '#43515a' },
  skill: { width: '50%', flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  titik: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#c2764f', marginRight: 6 },
  kaki: { position: 'absolute', bottom: 22, left: 46, right: 46, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 0.7, borderTopColor: '#d9e0e3', paddingTop: 5, fontFamily: 'Helvetica', fontSize: 6.5, color: '#87949a' },
});

export function HalamanAtsEditorial({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  // Adaptif: huruf dan jarak mengikuti banyak isi (lihat adaptif.tsx). Dekorasi dan kaki tidak diskalakan.
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'bilah', 'strip', 'titik', 'garis', 'kaki']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv).map((k) => k.teks).join('  |  ');
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);

  // Nomor dihitung saat render, jadi tetap berurutan walau ada bagian yang disembunyikan.
  let urutan = 0;
  const judul = (teks: string) => (
    <View minPresenceAhead={60} style={s.judul}>
      <Text style={s.nomor}>{String(++urutan).padStart(2, '0')}</Text>
      <Text style={s.teksJudul}>{teks}</Text>
      <View style={s.garis} />
    </View>
  );

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.kepala}>
        <View style={s.bilah} />
        <Text style={s.nama}>{nama}</Text>
        {posisi ? (
          <View style={s.barisPosisi}>
            <View style={s.strip} />
            <Text style={s.posisi}>{besarkan(posisi)}</Text>
          </View>
        ) : null}
        {kontak ? <Text style={s.kontak}>{kontak}</Text> : null}
      </View>

      {ringkasan ? (
        <View>
          {judul('Ringkasan Profil')}
          <Text style={s.sub}>{ringkasan}</Text>
        </View>
      ) : null}

      {susunBagian(cv).map((b) => (
        <View key={b.kunci}>
          {judul(b.judul)}
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={{ marginBottom: jr(8, sk) }}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#43515a" fontIsi="Times-Roman" /> : null}
              {e.catatan ? <Text style={s.sub}>{e.catatan}</Text> : null}
            </View>
          ))}
        </View>
      ))}

      {skill.length ? (
        <View wrap={false}>
          {judul('Keahlian Utama')}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {skill.map((k, i) => (
              <View key={i} style={s.skill}>
                <View style={s.titik} />
                <Text style={{ flex: 1 }}>{k}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {bahasa.length ? (
        <View wrap={false}>
          {judul('Bahasa')}
          <Text>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join(', ')}</Text>
        </View>
      ) : null}

      <View fixed style={s.kaki}>
        <Text>{besarkan(nama)}</Text>
        <Text render={({ pageNumber }) => `${inisial(nama)}  ·  ${String(pageNumber).padStart(2, '0')}`} />
      </View>

      {/* Kaki sudah memuat nomor halaman, jadi hanya kepala halaman lanjutan yang ditambahkan. */}
      <PenutupHalaman cv={cv} kiri={46} kanan={46} atas={20} nomor={false} warna="#87949a" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
