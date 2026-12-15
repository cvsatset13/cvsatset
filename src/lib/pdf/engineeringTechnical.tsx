import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, kontakBaris, ringkasanTeks, susunBagian } from '../cv-utils';
import { komposisi } from './adaptif';
import { Avatar, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';

/**
 * Engineering & Technical: satu kolom bergaya lembar spesifikasi. Setiap bagian = satu baris dengan label di kiri
 * (huruf monospasi) dan isi di kanan. Kontak tampil sebagai tabel kecil berlabel. Peralatan dan kompetensi dalam grid.
 */

const CYAN = '#0e7490';
const GELAP = '#0f172a';
const GARIS = '#cbd5e1';
const M = 40;
const LABEL = 92;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 34, paddingBottom: 42, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1e293b' },
  pita: { marginTop: -34, marginHorizontal: -M, height: 9, backgroundColor: CYAN },
  kepala: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  nama: { fontFamily: 'Helvetica-Bold', color: GELAP, lineHeight: 1.05 },
  posisi: { marginTop: 6, fontFamily: 'Courier-Bold', fontSize: 9.6, letterSpacing: 0.6, color: CYAN },
  tabel: { flexDirection: 'row', marginTop: 14, borderWidth: 1, borderColor: GARIS },
  sel: { flex: 1, paddingVertical: 5, paddingHorizontal: 8 },
  selLabel: { fontFamily: 'Courier-Bold', fontSize: 6.8, letterSpacing: 1, color: CYAN },
  selIsi: { marginTop: 1, fontSize: 8.6, color: GELAP },
  bagian: { flexDirection: 'row', marginTop: 14 },
  label: { width: LABEL, paddingTop: 4, paddingRight: 10, borderTopWidth: 1.6, borderTopColor: CYAN },
  labelTeks: { fontFamily: 'Courier-Bold', fontSize: 8.2, letterSpacing: 0.8, color: CYAN },
  isi: { flex: 1, paddingTop: 4, borderTopWidth: 0.8, borderTopColor: GARIS },
  entri: { marginBottom: 9 },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10, color: GELAP },
  waktu: { marginLeft: 8, fontFamily: 'Courier', fontSize: 8, color: '#475569' },
  sub: { fontSize: 9.5, color: CYAN },
  catatan: { marginTop: 2, fontSize: 9.5, color: '#64748b' },
  kotak: { width: 4.5, height: 4.5, backgroundColor: CYAN, marginRight: 6, marginTop: 3.5 },
});

function Bagian({ s, label, children }: { s: typeof s0; label: string; children: React.ReactNode }) {
  return (
    <View style={s.bagian}>
      <View style={s.label}>
        <Text style={s.labelTeks}>{besarkan(label)}</Text>
      </View>
      <View style={s.isi}>{children}</View>
    </View>
  );
}

const LABEL_KONTAK: Record<string, string> = { tel: 'TELEPON', email: 'EMAIL', teks: 'LOKASI' };

export function HalamanEngineeringTechnical({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const posisi = cv.identitas.posisi.trim();
  const kontak = kontakBaris(cv);
  const ringkasan = ringkasanTeks(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const bagian = susunBagian(cv);
  const foto = cv.identitas.tampilFoto !== false;
  const ukNama = Math.max(18, Math.min(27, 360 / (nama.length * 0.62)));

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.pita} />
      <View style={s.kepala}>
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukNama }]}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{`// ${posisi}`}</Text> : null}
        </View>
        {foto ? <Avatar cv={cv} ukuran={72} bentuk="kotak" radius={3} bg="#e0f2f6" fg={CYAN} garis={CYAN} tebal={2} /> : null}
      </View>

      {kontak.length ? (
        <View style={s.tabel}>
          {kontak.map((k, i) => (
            <View key={i} style={[s.sel, { borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: GARIS }]}>
              <Text style={s.selLabel}>{LABEL_KONTAK[k.jenis] ?? 'INFO'}</Text>
              <Text style={s.selIsi}>{k.teks}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {ringkasan ? (
        <Bagian s={s} label="Profil">
          <Text style={{ fontSize: 9.5, lineHeight: 1.5 }}>{ringkasan}</Text>
        </Bagian>
      ) : null}

      {skill.length ? (
        <Bagian s={s} label="Peralatan & kompetensi">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {skill.map((k, i) => (
              <View key={i} style={{ width: '50%', flexDirection: 'row', marginBottom: 3, paddingRight: 8 }}>
                <View style={s.kotak} />
                <Text style={{ flex: 1, fontSize: 9.5 }}>{k}</Text>
              </View>
            ))}
          </View>
        </Bagian>
      ) : null}

      {bagian.map((b) => (
        <Bagian key={b.kunci} s={s} label={b.judul}>
          {b.entri.map((e, i) => (
            <View key={i} wrap={false} style={s.entri}>
              <View style={s.baris}>
                <Text style={s.entriJudul}>{e.judul}</Text>
                {e.waktu ? <Text style={s.waktu}>{e.waktu}</Text> : null}
              </View>
              {e.sub ? <Text style={s.sub}>{e.sub}</Text> : null}
              {e.butir.length ? <DaftarButir butir={e.butir} ukuran={9.5} warna="#334155" jarak={2} /> : null}
              {e.catatan ? <Text style={s.catatan}>{e.catatan}</Text> : null}
            </View>
          ))}
        </Bagian>
      ))}

      {bahasa.length ? (
        <Bagian s={s} label="Bahasa">
          <Text style={{ fontSize: 9.5 }}>{bahasa.map((b) => (b.level ? `${b.nama} (${b.level})` : b.nama)).join('   /   ')}</Text>
        </Bagian>
      ) : null}

      <PenutupHalaman cv={cv} kiri={M} kanan={M} atas={14} bawah={16} warna="#94a3b8" font="Courier" />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
