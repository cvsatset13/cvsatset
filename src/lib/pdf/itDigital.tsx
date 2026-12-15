import React from 'react';
import { Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, inisial, jr, kontakBaris, punyaFoto, ringkasanTeks, susunBagian, uk, ukuranMuat, type Entri } from '../cv-utils';
import { komposisi } from './adaptif';
import { DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';

/**
 * IT & Digital Professional (id: it-digital): satu kolom bergaya CV pengembang, seluruhnya teks (tanpa foto, tanpa
 * ikon), sehingga aman dibaca sistem ATS.
 *
 * Ciri khas: kepala ringkas, kontak terintegrasi, keahlian sebagai baris teknologi (bukan kumpulan kartu), serta
 * pengalaman dan proyek dalam sistem garis yang sama. Semua bagian sengaja rapat agar CV lengkap tetap profesional
 * dalam satu halaman A4.
 *
 * Susunan berubah mengikuti isi: tanpa kontak, nama memakai seluruh lebar; tanpa keterampilan atau proyek, bagian
 * itu hilang; isi sedikit membuat huruf dan jarak lebih lapang (lihat adaptif.tsx); isi banyak mengalir ke halaman
 * lanjutan dengan nama dan nomor halaman.
 */

const NILA = '#4f46e5';
const NILA_TUA = '#3730a3';
const INK = '#0f172a';
const REDUP = '#64748b';
const GARIS = '#e2e8f0';
const CHIP_BG = '#eef2ff';
const M = 42;
const LEBAR_TGL = 72;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 30, paddingBottom: 32, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.4, lineHeight: 1.32, color: '#1e293b' },
  kepala: { flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 10, borderBottomWidth: 1.1, borderBottomColor: NILA },
  nama: { fontFamily: 'Helvetica-Bold', color: INK, lineHeight: 1.08 },
  lencana: { alignSelf: 'flex-start', marginTop: 5, paddingVertical: 2, paddingHorizontal: 7, borderRadius: 3, backgroundColor: NILA },
  lencanaTeks: { fontFamily: 'Courier-Bold', fontSize: 8, letterSpacing: 0.55, color: '#ffffff' },
  fotoBingkai: { width: 52, height: 52, marginLeft: 14, borderRadius: 26, backgroundColor: CHIP_BG, borderWidth: 1.5, borderColor: NILA, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  foto: { width: 49, height: 49, borderRadius: 24.5, objectFit: 'cover' },
  inisial: { fontFamily: 'Helvetica-Bold', fontSize: 17, color: NILA_TUA },
  kontakKartu: { width: 172, marginLeft: 14, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: NILA },
  kontakTeks: { color: '#334155', marginBottom: 1.5 },
  judul: { fontFamily: 'Helvetica-Bold', fontSize: 8.8, letterSpacing: 1.25, color: NILA_TUA, marginTop: 10 },
  garisJudul: { height: 0.8, backgroundColor: GARIS, marginTop: 3, marginBottom: 5 },
  teks: { fontSize: 9.4, lineHeight: 1.35, color: '#334155' },
  teknologi: { fontFamily: 'Courier', fontSize: 8.8, lineHeight: 1.45, color: NILA_TUA },
  tanggal: { fontFamily: 'Courier', fontSize: 7.3, color: REDUP },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 9.4, color: INK },
  sub: { fontSize: 9.2, color: NILA_TUA, marginTop: 0.5 },
  catatan: { fontSize: 9.1, color: REDUP, marginTop: 1 },
  kartu: { flex: 1, borderLeftWidth: 1.8, borderLeftColor: NILA, paddingLeft: 7, paddingRight: 4, paddingBottom: 2 },
});

export function HalamanItDigital({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'lencana', 'kontakKartu', 'garisJudul', 'kartu']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const tampilFoto = cv.identitas.tampilFoto === true;
  const lebarNama = 511 - (kontak.length ? 186 : 0) - (tampilFoto ? 66 : 0);

  const judul = (teks: string) => (
      <View minPresenceAhead={48}>
      <Text style={s.judul}>{besarkan(teks)}</Text>
      <View style={s.garisJudul} />
    </View>
  );

  // Pengalaman, pendidikan, sertifikasi, dan sejenisnya: tanggal di kiri, isi di kanan, seperti catatan perubahan.
  const baris = (e: Entri, i: number) => (
      <View key={i} wrap={false} style={{ flexDirection: 'row', marginBottom: jr(5, sk) }}>
      <View style={{ width: LEBAR_TGL, paddingRight: 8 }}>{e.waktu ? <Text style={s.tanggal}>{e.waktu}</Text> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={s.entriJudul}>{e.judul}</Text>
        {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
        {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.2, sk)} warna="#334155" jarak={0.5} /> : null}
        {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
      </View>
    </View>
  );

  // Proyek: kartu dua kolom. Entri ganjil terakhir diberi pasangan kosong agar lebarnya sama.
  const kartuProyek = (entri: Entri[]) => {
    const pasang: Entri[][] = [];
    for (let i = 0; i < entri.length; i += 2) pasang.push(entri.slice(i, i + 2));
    return pasang.map((p, ri) => (
      <View key={ri} wrap={false} style={{ flexDirection: 'row', marginBottom: 4 }}>
        {p.map((e, ci) => (
          <View key={ci} style={[s.kartu, { marginRight: ci === 0 ? 8 : 0 }]}>
            <Text style={s.entriJudul}>{e.judul}</Text>
            {e.sub || e.waktu ? <Text style={s.sub}>{[e.sub, e.waktu].filter(Boolean).join('  |  ')}</Text> : null}
            {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.1, sk)} warna="#334155" jarak={0.5} /> : null}
            {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
          </View>
        ))}
        {p.length === 1 ? <View style={{ flex: 1, marginLeft: 8 }} /> : null}
      </View>
    ));
  };

  const blok: { kunci: string; node: React.ReactNode }[] = [];
  if (ringkasan) {
    blok.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false}>
          {judul('Profil')}
          <Text style={s.teks}>{ringkasan}</Text>
        </View>
      ),
    });
  }
  if (skill.length) {
    blok.push({
      kunci: 'keterampilan',
      node: (
        <View>
          {judul('Teknologi & Keahlian')}
          <Text style={s.teknologi}>{skill.join('  /  ')}</Text>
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
          {b.kunci === 'proyek' ? kartuProyek(b.entri) : b.entri.map(baris)}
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
          <Text style={s.teks}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   ·   ')}</Text>
        </View>
      ),
    });
  }

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.kepala}>
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukuranMuat(nama, lebarNama, 28 * (1 + 0.12 * k.longgar)) }]}>{nama}</Text>
          {posisi ? (
            <View style={s.lencana}>
              <Text style={s.lencanaTeks}>{besarkan(posisi)}</Text>
            </View>
          ) : null}
        </View>
        {tampilFoto ? (
          <View style={s.fotoBingkai}>
            {punyaFoto(cv) ? <Image src={cv.identitas.foto} style={s.foto} /> : <Text style={s.inisial}>{inisial(nama)}</Text>}
          </View>
        ) : null}
        {kontak.length ? (
          <View style={s.kontakKartu}>
            {kontak.map((x, i) => (
              <Text key={i} style={[s.kontakTeks, { fontSize: ukuranMuat(x.teks, 158, 8.8) }]}>
                {x.teks}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      <View>
        {blok.map((x) => (
          <React.Fragment key={x.kunci}>
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={12} bawah={12} warna="#94a3b8" font="Courier" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
