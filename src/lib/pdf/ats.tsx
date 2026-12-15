import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, jr, kontakBaris, ringkasanTeks, susunBagian, uk } from '../cv-utils';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { Renggang, komposisi } from './adaptif';

/**
 * ATS Minimal: satu kolom, monokrom, tanpa foto, heading standar. Seluruh isi berupa teks biasa dan tidak ada
 * dekorasi, sehingga aman dibaca mesin.
 *
 * Adaptif (lihat adaptif.tsx): isi sedikit = huruf, jarak, margin, dan kepala lebih lapang, lalu sisa tinggi halaman
 * dibagi merata antar bagian lewat <Renggang/> dengan batas maksimum. Isi banyak mengalir ke halaman lanjutan
 * (nama, posisi, dan nomor halaman tampil di halaman 2 dst). Tidak ada isi yang ditambahkan untuk mengisi ruang.
 */

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: 40,
    paddingBottom: 44,
    paddingHorizontal: 48,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#000000',
    lineHeight: 1.3,
  },
  nama: { fontFamily: 'Helvetica-Bold', fontSize: 21 },
  posisi: { fontSize: 11.5, marginTop: 2, color: '#222222' },
  kontak: { marginTop: 5, fontSize: 10, color: '#222222' },
  judul: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10.5,
    letterSpacing: 0.6,
    marginTop: 13,
    paddingBottom: 2,
    borderBottomWidth: 0.9,
    borderBottomColor: '#000000',
    marginBottom: 6,
  },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 10.2, flex: 1 },
  waktu: { fontSize: 10, marginLeft: 8, color: '#222222' },
  sub: { fontFamily: 'Helvetica-Oblique', fontSize: 10, color: '#222222' },
  catatan: { fontSize: 10, marginTop: 1.5 },
});

function Judul({ s, teks }: { s: typeof s0; teks: string }) {
  return (
    <Text minPresenceAhead={60} style={s.judul}>
      {besarkan(teks)}
    </Text>
  );
}

export function HalamanAts({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv).map((x) => x.teks).join('  |  ');
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);

  // Margin halaman ikut melonggar bila isi sedikit (halaman lanjutan tidak berubah karena isi banyak = longgar 0).
  const sisi = Math.round(48 * (1 + 0.12 * k.longgar));
  const halaman = { ...s0.halaman, paddingTop: Math.round(40 * (1 + 0.4 * k.longgar)), paddingHorizontal: sisi };
  const celah = k.celah();

  const isi: { kunci: string; node: React.ReactNode }[] = [];
  if (ringkasan) {
    isi.push({
      kunci: 'ringkasan',
      node: (
        <View>
          <Judul s={s} teks="Ringkasan Profil" />
          <Text>{ringkasan}</Text>
        </View>
      ),
    });
  }
  for (const b of bagian) {
    isi.push({
      kunci: b.kunci,
      node: (
        <View>
          <Judul s={s} teks={b.judul.replace(' & ', ' dan ')} />
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={{ marginBottom: jr(7, sk) }}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(10, sk)} warna="#000000" /> : null}
              {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
            </View>
          ))}
        </View>
      ),
    });
  }
  if (skill.length) {
    isi.push({
      kunci: 'keterampilan',
      node: (
        <View>
          <Judul s={s} teks="Keterampilan" />
          <Text>{skill.join(', ')}</Text>
        </View>
      ),
    });
  }
  if (bahasa.length) {
    isi.push({
      kunci: 'bahasa',
      node: (
        <View>
          <Judul s={s} teks="Bahasa" />
          <Text>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join(', ')}</Text>
        </View>
      ),
    });
  }

  return (
    <Page size="A4" style={halaman}>
      <View>
        <Text style={s.nama}>{nama}</Text>
        {posisi ? <Text style={s.posisi}>{posisi}</Text> : null}
        {kontak ? <Text style={s.kontak}>{kontak}</Text> : null}
      </View>

      {isi.map((x) => (
        <React.Fragment key={x.kunci}>
          <Renggang maks={celah} />
          {x.node}
        </React.Fragment>
      ))}

      <PenutupHalaman cv={cv} kiri={sisi} kanan={sisi} atas={20} bawah={20} warna="#555555" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
