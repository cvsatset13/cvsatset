import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, jr, kontakBaris, pecahNama, ringkasanTeks, susunBagian, uk, ukuranMuat, type Entri } from '../cv-utils';
import { Renggang, komposisi } from './adaptif';
import { Avatar, Chips, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';

/**
 * Creative & Portfolio (id: creative-portfolio): gaya MAJALAH untuk pekerja kreatif.
 *
 * Ciri khas: kertas krem dengan tulang punggung warna di tepi kiri, nama BESAR dua warna (nama depan gelap, sisanya
 * magenta), proyek tampil sebagai kartu bernomor 01, 02, 03 dalam grid dua kolom, pengalaman memakai tahun bertumpuk
 * di atas jabatan (bukan kolom tanggal), dan keterampilan sebagai pil bergaris.
 *
 * Susunan berubah mengikuti isi (lihat adaptif.tsx): urutan bagian mengikuti profil profesi (kreatif menaruh proyek
 * lebih dulu), tanpa proyek bagian itu hilang, tanpa foto nama memakai lebar kepala, tanpa kontak kepala hanya nama,
 * isi sedikit membuat nama dan huruf lebih besar, dan isi banyak mengalir ke halaman lanjutan dengan nama dan nomor
 * halaman (tulang punggung warna tetap ada di setiap halaman).
 */

const AKSEN = '#be185d';
const AKSEN_MUDA = '#fbcfe0';
const INK = '#171717';
const KERTAS = '#fbf7f2';
const GARIS = '#e6dccf';
const REDUP = '#6b6258';
const KIRI = 46;
const KANAN = 40;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 42, paddingBottom: 46, paddingLeft: KIRI, paddingRight: KANAN, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.42, color: '#2b2620', backgroundColor: KERTAS },
  tulang: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 12, backgroundColor: AKSEN },
  depan: { fontFamily: 'Helvetica-Bold', color: INK, lineHeight: 1.0 },
  belakang: { fontFamily: 'Helvetica-Bold', color: AKSEN, lineHeight: 1.0 },
  garisPendek: { width: 30, height: 3.2, backgroundColor: AKSEN, marginTop: 10, marginBottom: 6 },
  posisi: { fontFamily: 'Helvetica-Bold', fontSize: 9.6, letterSpacing: 2.2, color: INK },
  kontak: { color: '#3d362d', textAlign: 'right', marginBottom: 2.5 },
  judulBaris: { flexDirection: 'row', alignItems: 'center', marginTop: 15, marginBottom: 8 },
  judulKotak: { width: 6, height: 6, backgroundColor: AKSEN, marginRight: 7 },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 9.8, letterSpacing: 2, color: INK },
  judulGaris: { flexGrow: 1, height: 0.7, backgroundColor: GARIS, marginLeft: 9 },
  teks: { lineHeight: 1.55, color: '#3d362d' },
  tahun: { fontFamily: 'Helvetica-Bold', fontSize: 8.4, letterSpacing: 0.8, color: AKSEN },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 10.2, color: INK },
  sub: { fontSize: 9.5, color: REDUP },
  catatan: { fontSize: 9.5, color: REDUP, marginTop: 2 },
  kartu: { flex: 1, padding: 8, backgroundColor: '#ffffff', borderTopWidth: 2.6, borderTopColor: AKSEN, borderWidth: 0.6, borderColor: GARIS },
  nomor: { fontFamily: 'Helvetica-Bold', fontSize: 20, color: AKSEN, lineHeight: 1 },
});

export function HalamanCreativePortfolio({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'tulang', 'garisPendek', 'judulKotak', 'judulGaris', 'nomor']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const { depan, belakang } = pecahNama(nama);
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const foto = cv.identitas.tampilFoto !== false;
  const celah = k.celah();
  // Mode hemat tempat (isi sedang dimampatkan agar masuk target halaman): nama lebih kecil, tahun sejajar dengan jabatan,
  // dan margin halaman lebih tipis.
  const rapat = k.rapat;
  const lebarNama = 509 - (foto ? 72 : 0) - (kontak.length ? 186 : 0);
  const ukNama = (teks: string) => ukuranMuat(teks, lebarNama, (rapat ? 32 : 40) * (1 + 0.14 * k.longgar));

  const judul = (teks: string) => (
    <View minPresenceAhead={60} style={s.judulBaris}>
      <View style={s.judulKotak} />
      <Text style={s.judulTeks}>{besarkan(teks)}</Text>
      <View style={s.judulGaris} />
    </View>
  );

  // Pengalaman, pendidikan, organisasi, sertifikasi: tahun bertumpuk di atas jabatan.
  const entri = (e: Entri, i: number) => (
    <View key={i} wrap={false} style={{ marginBottom: jr(8, sk), paddingBottom: jr(6, sk), borderBottomWidth: 0.5, borderBottomColor: GARIS }}>
      {rapat ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={[s.entriJudul, { flex: 1 }]}>
            {e.judul}
            {e.sub ? <Text style={s.sub}>{`   ·   ${e.sub}`}</Text> : null}
          </Text>
          {e.waktu ? <Text style={[s.tahun, { marginLeft: 8, marginTop: 1.5 }]}>{e.waktu}</Text> : null}
        </View>
      ) : (
        <>
          {e.waktu ? <Text style={s.tahun}>{e.waktu}</Text> : null}
          <Text style={s.entriJudul}>
            {e.judul}
            {e.sub ? <Text style={s.sub}>{`   ·   ${e.sub}`}</Text> : null}
          </Text>
        </>
      )}
      {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#3d362d" /> : null}
      {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
    </View>
  );

  // Proyek: kartu bernomor dua kolom. Entri ganjil terakhir diberi pasangan kosong agar lebarnya sama.
  const kartuProyek = (daftar: Entri[]) => {
    const pasang: { e: Entri; no: number }[][] = [];
    for (let i = 0; i < daftar.length; i += 2) pasang.push(daftar.slice(i, i + 2).map((e, j) => ({ e, no: i + j + 1 })));
    return pasang.map((p, ri) => (
      <View key={ri} wrap={false} style={{ flexDirection: 'row', marginBottom: 8 }}>
        {p.map(({ e, no }, ci) => (
          <View key={ci} style={[s.kartu, { marginRight: ci === 0 ? 9 : 0 }]}>
            <Text style={s.nomor}>{String(no).padStart(2, '0')}</Text>
            <Text style={[s.entriJudul, { marginTop: 4 }]}>{e.judul}</Text>
            {e.sub || e.waktu ? <Text style={s.sub}>{[e.sub, e.waktu].filter(Boolean).join('  |  ')}</Text> : null}
            {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#3d362d" /> : null}
            {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
          </View>
        ))}
        {p.length === 1 ? <View style={{ flex: 1, marginLeft: 9 }} /> : null}
      </View>
    ));
  };

  const blok: { kunci: string; node: React.ReactNode }[] = [];
  if (ringkasan) {
    blok.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false}>
          {judul('Tentang Saya')}
          <Text style={s.teks}>{ringkasan}</Text>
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
          {b.kunci === 'proyek' ? kartuProyek(b.entri) : b.entri.map(entri)}
        </View>
      ),
    });
  }
  if (skill.length) {
    blok.push({
      kunci: 'keterampilan',
      node: (
        <View>
          {judul('Keahlian & Alat')}
          <Chips daftar={skill} ukuran={uk(8.9, sk)} warna={INK} garis={AKSEN} radius={9} />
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
    <Page size="A4" style={rapat ? [s.halaman, { paddingTop: 34, paddingBottom: 38 }] : s.halaman}>
      <View fixed style={s.tulang} />

      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={[s.depan, { fontSize: ukNama(depan) }]}>{depan}</Text>
          {belakang ? <Text style={[s.belakang, { fontSize: ukNama(belakang) }]}>{belakang}</Text> : null}
          <View style={s.garisPendek} />
          {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
        </View>
        <View style={{ alignItems: 'flex-end', marginLeft: 14 }}>
          {foto ? (
            <View style={{ marginBottom: 8 }}>
              <Avatar cv={cv} ukuran={62} bg={AKSEN_MUDA} fg={AKSEN} garis={AKSEN} tebal={2} />
            </View>
          ) : null}
          {kontak.length ? (
            <View style={{ width: 168 }}>
              {kontak.map((x, i) => (
                <Text key={i} style={[s.kontak, { fontSize: ukuranMuat(x.teks, 168, 9) }]}>
                  {x.teks}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      <View style={{ flexGrow: 1 }}>
        {blok.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celah} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <PenutupHalaman cv={cv} kiri={KIRI} kanan={KANAN} atas={16} bawah={16} warna="#9a8f82" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
