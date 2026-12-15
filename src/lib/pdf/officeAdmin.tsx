import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, jr, kontakBaris, ringkasanTeks, susunBagian, uk, ukuranMuat, type Entri } from '../cv-utils';
import { Renggang, hitungBaris, komposisi, tinggiBagian } from './adaptif';
import { Avatar, Chips, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';

/**
 * Office & Administration (id: office-admin): "kop surat" kantor yang tenang dan rapi.
 *
 * Ciri khas: kepala pita terang dengan garis aksen tebal (nama kiri, kontak kanan), kolom utama dengan entri
 * bergaris samping, dan panel informasi terang di KANAN untuk pendidikan, keterampilan, sertifikasi, dan bahasa.
 *
 * Susunan berubah mengikuti isi (lihat adaptif.tsx):
 * - Panel kanan hanya berisi blok yang MUAT; blok yang tidak muat pindah ke kolom utama.
 * - Panel yang hampir kosong (isi sedikit) diruntuhkan: satu kolom penuh, keterampilan menjadi chip.
 * - Tanpa foto: tidak ada bingkai; nama dan jabatan menempati lebar kepala.
 * - Isi sedikit: kepala lebih tinggi dan huruf lebih lapang; isi banyak mengalir ke halaman lanjutan
 *   dengan nama dan nomor halaman.
 */

const AKSEN = '#2b6a99';
const AKSEN_TUA = '#1d4d73';
const AKSEN_MUDA = '#a9c7de';
const PANEL = '#eef3f8';
const PITA = '#f4f7fa';
const SISI = 36;
const LEBAR_PANEL = 178;
const GAP = 22;
const ISI_PANEL = LEBAR_PANEL - 32;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 36, paddingBottom: 40, paddingLeft: SISI, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1f2937' },
  latar: { position: 'absolute', top: 0, bottom: 0, right: 0, width: LEBAR_PANEL, backgroundColor: PANEL },
  kepala: { marginTop: -36, paddingHorizontal: SISI, flexDirection: 'row', alignItems: 'center', backgroundColor: PITA, borderBottomWidth: 3, borderBottomColor: AKSEN },
  nama: { fontFamily: 'Helvetica-Bold', color: '#0f2433', lineHeight: 1.12 },
  posisi: { marginTop: 4, fontFamily: 'Helvetica-Bold', fontSize: 11, color: AKSEN },
  kontak: { color: '#334155', textAlign: 'right', marginBottom: 2.5 },
  judul: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9.8,
    letterSpacing: 1,
    color: AKSEN_TUA,
    marginTop: 14,
    paddingBottom: 3,
    borderBottomWidth: 0.8,
    borderBottomColor: '#d3dde7',
    marginBottom: 7,
  },
  judulPanel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    letterSpacing: 1,
    color: AKSEN_TUA,
    paddingBottom: 3,
    borderBottomWidth: 0.8,
    borderBottomColor: AKSEN_MUDA,
    marginBottom: 6,
  },
  entri: { borderLeftWidth: 2, borderLeftColor: AKSEN_MUDA, paddingLeft: 8 },
  baris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10, color: '#0f172a' },
  waktu: { marginLeft: 8, fontSize: 8.6, color: '#64748b' },
  sub: { fontSize: 9.5, color: AKSEN, marginTop: 1 },
  catatan: { fontSize: 9.5, color: '#64748b', marginTop: 2 },
  teks: { lineHeight: 1.5, color: '#334155' },
  kotak: { width: 4.5, height: 4.5, backgroundColor: AKSEN, marginRight: 6, marginTop: 3.6 },
});

export function HalamanOfficeAdmin({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const k = komposisi(cv);
  const sk = k.sk;
  const s = terapkanSkala(s0, sk, ['halaman', 'latar', 'kepala', 'nama', 'kotak']);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const ringkasan = ringkasanTeks(cv);
  const bagian = susunBagian(cv);
  const foto = cv.identitas.tampilFoto !== false;

  /* ---- Keputusan komposisi (perkiraan kasar, hanya memilih susunan) ---- */
  const tinggiKepala = Math.round(104 * (1 + 0.2 * k.longgar));
  const bPend = bagian.find((b) => b.kunci === 'pendidikan');
  const bSert = bagian.find((b) => b.kunci === 'sertifikasi');
  const opsiPanel = { lebar: ISI_PANEL, ukJudul: 9.5, ukSub: 9.5, ukButir: 9.5, jarak: 6 };
  const kandidat: { kunci: string; t: number }[] = [];
  if (bPend) kandidat.push({ kunci: 'pendidikan', t: tinggiBagian(bPend, opsiPanel, 26) });
  if (skill.length) kandidat.push({ kunci: 'keterampilan', t: 26 + skill.reduce((a, x) => a + hitungBaris(x, 9.5, ISI_PANEL - 11) * 9.5 * 1.4 + 4, 0) });
  if (bSert) kandidat.push({ kunci: 'sertifikasi', t: tinggiBagian(bSert, opsiPanel, 26) });
  if (bahasa.length) kandidat.push({ kunci: 'bahasa', t: 26 + bahasa.length * 13 });

  // Hanya blok yang muat di panel yang ditaruh di panel; sisanya ke kolom utama.
  const kapasitas = (842 - 36 - 40 - (tinggiKepala + 18)) * 0.9;
  const disamping = new Set<string>();
  let terpakai = 0;
  for (const c of kandidat) {
    if (terpakai + c.t <= kapasitas) {
      disamping.add(c.kunci);
      terpakai += c.t;
    }
  }
  // Panel yang hampir kosong tidak layak jadi kolom: runtuhkan menjadi satu kolom penuh.
  let duaKolom = terpakai >= 110;
  if (duaKolom && !ringkasan && bagian.every((b) => disamping.has(b.kunci))) duaKolom = false;
  const dis = (kunci: string): boolean => duaKolom && disamping.has(kunci);

  const kananHalaman = duaKolom ? LEBAR_PANEL + GAP : SISI;
  const lebarNama = 523 - (foto ? 76 : 0) - (kontak.length ? 186 : 0);
  const celah = k.celah();

  const entri = (e: Entri, i: number) => (
    <View key={i} wrap={false} style={[s.entri, { marginBottom: jr(8, sk) }]}>
      <View style={s.baris}>
        <Text style={s.entriJudul}>{e.judul}</Text>
        {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
      </View>
      {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
      {e.butir.length ? <DaftarButir butir={e.butir} ukuran={uk(9.5, sk)} warna="#334155" /> : null}
      {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
    </View>
  );

  const entriPanel = (e: Entri, i: number) => (
    <View key={i} wrap={false} style={{ marginBottom: 7 }}>
      <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: uk(9.5, sk), color: '#0f172a' }}>{e.judul}</Text>
      {e.sub ? <Text style={{ fontSize: uk(9.5, sk), color: AKSEN }}>{e.sub}</Text> : null}
      {e.waktu ? <Text style={{ fontSize: uk(8.4, sk), color: '#64748b' }}>{e.waktu}</Text> : null}
      {e.catatan ? <Text style={{ fontSize: uk(9.5, sk), color: '#64748b', marginTop: 1 }}>{e.catatan}</Text> : null}
    </View>
  );

  const daftarCentang = (isi: string[]) =>
    isi.map((x, i) => (
      <View key={i} style={{ flexDirection: 'row', marginBottom: 4 }}>
        <View style={s.kotak} />
        <Text style={{ flex: 1, fontSize: uk(9.5, sk) }}>{x}</Text>
      </View>
    ));

  /* ---- Panel kanan ---- */
  const panel: { kunci: string; node: React.ReactNode }[] = [];
  if (bPend && dis('pendidikan')) {
    panel.push({
      kunci: 'pendidikan',
      node: (
        <View>
          <Text style={s.judulPanel}>PENDIDIKAN</Text>
          {bPend.entri.map(entriPanel)}
        </View>
      ),
    });
  }
  if (skill.length && dis('keterampilan')) {
    panel.push({
      kunci: 'keterampilan',
      node: (
        <View>
          <Text style={s.judulPanel}>KETERAMPILAN</Text>
          {daftarCentang(skill)}
        </View>
      ),
    });
  }
  if (bSert && dis('sertifikasi')) {
    panel.push({
      kunci: 'sertifikasi',
      node: (
        <View>
          <Text style={s.judulPanel}>SERTIFIKASI</Text>
          {bSert.entri.map(entriPanel)}
        </View>
      ),
    });
  }
  if (bahasa.length && dis('bahasa')) {
    panel.push({
      kunci: 'bahasa',
      node: (
        <View>
          <Text style={s.judulPanel}>BAHASA</Text>
          {bahasa.map((b, i) => (
            <View key={i} style={{ marginBottom: 4 }}>
              <Text style={{ fontSize: uk(9.5, sk), color: '#1f2937' }}>{b.nama}</Text>
              {b.level ? <Text style={{ fontSize: uk(8.2, sk), color: '#64748b' }}>{b.level}</Text> : null}
            </View>
          ))}
        </View>
      ),
    });
  }

  /* ---- Kolom utama ---- */
  const utama: { kunci: string; node: React.ReactNode }[] = [];
  if (ringkasan) {
    utama.push({
      kunci: 'ringkasan',
      node: (
        <View wrap={false}>
          <Text style={[s.judul, { marginTop: 6 }]}>PROFIL</Text>
          <Text style={s.teks}>{ringkasan}</Text>
        </View>
      ),
    });
  }
  for (const b of bagian) {
    if (dis(b.kunci)) continue;
    utama.push({
      kunci: b.kunci,
      node: (
        <View>
          <Text minPresenceAhead={60} style={s.judul}>
            {besarkan(b.judul)}
          </Text>
          {b.entri.map(entri)}
        </View>
      ),
    });
  }
  if (skill.length && !dis('keterampilan')) {
    utama.push({
      kunci: 'keterampilan',
      node: (
        <View>
          <Text minPresenceAhead={40} style={s.judul}>
            KETERAMPILAN
          </Text>
          <Chips daftar={skill} ukuran={uk(8.8, sk)} warna={AKSEN_TUA} bg="#e1ecf5" radius={3} />
        </View>
      ),
    });
  }
  if (bahasa.length && !dis('bahasa')) {
    utama.push({
      kunci: 'bahasa',
      node: (
        <View>
          <Text minPresenceAhead={40} style={s.judul}>
            BAHASA
          </Text>
          <Text style={s.teks}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   ·   ')}</Text>
        </View>
      ),
    });
  }

  return (
    <Page size="A4" style={[s.halaman, { paddingRight: kananHalaman }]}>
      {duaKolom ? <View fixed style={s.latar} /> : null}

      <View style={[s.kepala, { height: tinggiKepala, marginLeft: -SISI, marginRight: -kananHalaman }]}>
        {foto ? (
          <View style={{ marginRight: 14 }}>
            <Avatar cv={cv} ukuran={62} bentuk="kotak" radius={6} bg="#dbe7f1" fg={AKSEN_TUA} />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukuranMuat(nama, lebarNama, 26 * (1 + 0.15 * k.longgar)) }]}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{posisi}</Text> : null}
        </View>
        {kontak.length ? (
          <View style={{ width: 170, marginLeft: 16 }}>
            {kontak.map((x, i) => (
              <Text key={i} style={[s.kontak, { fontSize: ukuranMuat(x.teks, 170, 9) }]}>
                {x.teks}
              </Text>
            ))}
          </View>
        ) : null}
      </View>

      {panel.length ? (
        <View style={{ position: 'absolute', top: tinggiKepala + 18, bottom: 40, right: 0, width: LEBAR_PANEL, paddingHorizontal: 16 }}>
          {panel.map((b, i) => (
            <React.Fragment key={b.kunci}>
              {i > 0 ? <Renggang maks={k.celah(1.5)} /> : null}
              {b.node}
            </React.Fragment>
          ))}
        </View>
      ) : null}

      <View style={{ flexGrow: 1, paddingTop: 10 }}>
        {utama.map((x) => (
          <React.Fragment key={x.kunci}>
            <Renggang maks={celah} />
            {x.node}
          </React.Fragment>
        ))}
      </View>

      <PenutupHalaman cv={cv} kiri={SISI} kanan={kananHalaman} atas={14} bawah={16} warna="#94a3b8" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
