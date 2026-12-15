import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import { besarkan, daftarBahasa, daftarKeterampilan, kontakBaris, ringkasanTeks, susunBagian } from '../cv-utils';
import { komposisi } from './adaptif';
import { Avatar, Chips, DaftarButir, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { pisahBagian } from './susun';

/**
 * Logistics & Transport: dua kolom, kolom samping di KANAN. Pengalaman tampil sebagai linimasa rute (garis dan titik),
 * lisensi dan sertifikasi sebagai lencana di kolom samping. Tanpa kolom samping, linimasa memakai seluruh lebar.
 */

const TEAL = '#0f766e';
const TEAL_TUA = '#0b3f3b';
const TEAL_MUDA = '#e8f6f4';
const GARIS = '#9bd3cc';
const AMBER = '#f59e0b';
const M = 40;

const s0 = StyleSheet.create({
  halaman: { paddingTop: 34, paddingBottom: 42, paddingHorizontal: M, fontFamily: 'Helvetica', fontSize: 9.5, lineHeight: 1.4, color: '#1f2937' },
  kepala: { flexDirection: 'row', alignItems: 'center' },
  nama: { fontFamily: 'Helvetica-Bold', color: TEAL_TUA, lineHeight: 1.05 },
  posisi: { marginTop: 6, fontFamily: 'Helvetica-Bold', fontSize: 9.5, letterSpacing: 1.5, color: TEAL },
  jalur: { flexDirection: 'row', marginTop: 12, height: 4 },
  kontak: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  kontakItem: { flexDirection: 'row', alignItems: 'center', marginRight: 15 },
  titik: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: AMBER, marginRight: 5 },
  kontakTeks: { fontSize: 8.6, color: '#374151' },
  badan: { flexDirection: 'row', marginTop: 14 },
  utama: { flex: 1 },
  kanan: { width: 168, marginLeft: 20, padding: 11, backgroundColor: TEAL_MUDA, borderTopWidth: 3, borderTopColor: TEAL, alignSelf: 'flex-start' },
  judulBaris: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 8 },
  judulKotak: { width: 7, height: 7, backgroundColor: TEAL, marginRight: 6 },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 10, letterSpacing: 1.1, color: TEAL_TUA },
  lead: { fontSize: 9.5, lineHeight: 1.55, color: '#374151' },
  entri: { marginLeft: 3, paddingLeft: 14, paddingBottom: 9, borderLeftWidth: 1.5, borderLeftColor: GARIS },
  entriTitik: { position: 'absolute', left: -5, top: 2, width: 8.5, height: 8.5, borderRadius: 4.25, backgroundColor: '#ffffff', borderWidth: 2, borderColor: TEAL },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  entriJudul: { flex: 1, fontFamily: 'Helvetica-Bold', fontSize: 10.2, color: TEAL_TUA },
  waktu: { marginLeft: 8, fontFamily: 'Helvetica-Bold', fontSize: 8, color: TEAL },
  sub: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: '#6b7280' },
  catatan: { marginTop: 2, fontSize: 9.5, color: '#6b7280' },
  sampingJudul: { marginBottom: 6, fontFamily: 'Helvetica-Bold', fontSize: 7.8, letterSpacing: 1.3, color: TEAL_TUA },
  sampingBlok: { marginBottom: 12 },
  lencana: { marginBottom: 5, paddingVertical: 4, paddingHorizontal: 7, backgroundColor: '#ffffff', borderWidth: 1, borderColor: TEAL, borderLeftWidth: 4, borderRadius: 2 },
  lencanaNama: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: TEAL_TUA },
  lencanaSub: { fontSize: 9.5, color: '#6b7280' },
  sampingNama: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, color: TEAL_TUA },
  sampingSub: { fontSize: 9.5, color: '#6b7280' },
});

const Judul = ({ s, teks }: { s: typeof s0; teks: string }) => (
  <View minPresenceAhead={60} style={s.judulBaris}>
    <View style={s.judulKotak} />
    <Text style={s.judulTeks}>{besarkan(teks)}</Text>
  </View>
);

export function HalamanLogisticsTransport({ cv, watermark }: { cv: CvData; watermark: boolean }) {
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
  const ukNama = Math.max(18, Math.min(30, 340 / (nama.length * 0.62)));

  return (
    <Page size="A4" style={s.halaman}>
      <View style={s.kepala}>
        <View style={{ flex: 1 }}>
          <Text style={[s.nama, { fontSize: ukNama }]}>{nama}</Text>
          {posisi ? <Text style={s.posisi}>{besarkan(posisi)}</Text> : null}
        </View>
        {foto ? <Avatar cv={cv} ukuran={76} bg={TEAL_MUDA} fg={TEAL} garis={TEAL} tebal={3} /> : null}
      </View>
      <View style={s.jalur}>
        <View style={{ flex: 1, backgroundColor: TEAL }} />
        <View style={{ width: 8, backgroundColor: '#ffffff' }} />
        <View style={{ width: 46, backgroundColor: AMBER }} />
      </View>
      {kontak.length ? (
        <View style={s.kontak}>
          {kontak.map((k, i) => (
            <View key={i} style={s.kontakItem}>
              <View style={s.titik} />
              <Text style={s.kontakTeks}>{k.teks}</Text>
            </View>
          ))}
        </View>
      ) : null}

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
                  <View style={s.entriTitik} />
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
            {samping
              .filter((b) => b.kunci === 'sertifikasi')
              .map((b) => (
                <View key={b.kunci} style={s.sampingBlok}>
                  <Text style={s.sampingJudul}>LISENSI & SERTIFIKASI</Text>
                  {b.entri.map((e, i) => (
                    <View key={i} wrap={false} style={s.lencana}>
                      <Text style={s.lencanaNama}>{e.judul}</Text>
                      {e.sub ? <Text style={s.lencanaSub}>{e.sub}</Text> : null}
                      {e.waktu ? <Text style={s.lencanaSub}>{e.waktu}</Text> : null}
                    </View>
                  ))}
                </View>
              ))}
            {skill.length ? (
              <View style={s.sampingBlok}>
                <Text style={s.sampingJudul}>KEAHLIAN</Text>
                <Chips daftar={skill} ukuran={7.8} warna="#ffffff" bg={TEAL} radius={3} />
              </View>
            ) : null}
            {samping
              .filter((b) => b.kunci === 'pendidikan')
              .map((b) => (
                <View key={b.kunci} style={s.sampingBlok}>
                  <Text style={s.sampingJudul}>PENDIDIKAN</Text>
                  {b.entri.map((e, i) => (
                    <View key={i} wrap={false} style={{ marginBottom: 6 }}>
                      <Text style={s.sampingNama}>{e.sub || e.judul}</Text>
                      {e.sub && e.judul ? <Text style={s.sampingSub}>{e.judul}</Text> : null}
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
