import React from 'react';
import { Image, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData } from '../types';
import {
  besarkan,
  daftarBahasa,
  daftarKeterampilan,
  inisial,
  kontakBaris,
  pecahNama,
  punyaFoto,
  ringkasanTeks,
  susunBagian,
  ukuranMuat,
  jr,
  uk,
} from '../cv-utils';
import type { Entri, Skala } from '../cv-utils';
import { Ikon, PenutupHalaman, Watermark, terapkanSkala } from './umum';
import { komposisi } from './adaptif';

/**
 * Template "Elegan Profesional" (modern kreatif, dua kolom).
 * Porting dari cv-template-elegan-id.html ke react-pdf agar:
 * - teks PDF tetap bisa diseleksi,
 * - preview = hasil unduhan,
 * - watermark & hak ekspor dikendalikan server.
 *
 * Perbedaan yang disengaja dari versi HTML:
 * - Isi mengalir ke halaman A4 berikutnya; ukuran huruf TIDAK dikecilkan otomatis.
 * - Sidebar berisi kontak/keterampilan/bahasa hanya di halaman pertama; ornamen ungu
 *   dan garis pemisah muncul di setiap halaman.
 * - Label "KONTAK" horizontal (PDF belum mendukung teks vertikal).
 * - Font: Helvetica bawaan PDF (bukan Montserrat/Open Sans).
 */

const C = {
  ungu: '#555487',
  oranye: '#f28b19',
  oranyeTeks: '#bd5a00',
  tinta: '#262626',
  isi: '#444444',
  redup: '#5f5f66',
  garis: '#d7d5dc',
};

const MM = 2.8346;
const LEBAR_SAMPING = Math.round(78 * MM); // 221pt
const GESER_UTAMA = LEBAR_SAMPING + Math.round(6 * MM); // awal kolom utama
const LEBAR_BAR = 3.4 * MM; // batang linimasa
const JARAK_BAR = 4.6 * MM;
const TITIK = 1.6 * MM;
const LEBAR_TEKS_SAMPING = 124; // lebar teks kontak yang tersedia

const s0 = StyleSheet.create({
  halaman: {
    paddingTop: Math.round(10 * MM),
    paddingBottom: Math.round(10 * MM),
    paddingLeft: 0,
    paddingRight: Math.round(9 * MM),
    backgroundColor: '#ffffff',
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    color: C.tinta,
  },

  /* Ornamen & pemisah (tiap halaman) */
  ornamen: {
    position: 'absolute',
    left: -14 * MM,
    top: 7 * MM,
    bottom: 8 * MM,
    width: 31 * MM,
    backgroundColor: C.ungu,
    borderTopRightRadius: 18 * MM,
    borderBottomRightRadius: 18 * MM,
  },
  garisSamping: {
    position: 'absolute',
    left: LEBAR_SAMPING - 1,
    top: Math.round(10 * MM),
    bottom: Math.round(10 * MM),
    width: 0.85,
    backgroundColor: C.garis,
  },

  /* Kolom samping (halaman pertama) */
  samping: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: LEBAR_SAMPING,
    paddingTop: Math.round(11 * MM),
    paddingLeft: Math.round(22 * MM),
    paddingRight: Math.round(5 * MM),
  },
  avatarCincin: {
    width: 35 * MM,
    height: 35 * MM,
    borderRadius: (35 * MM) / 2,
    borderWidth: 2 * MM,
    borderColor: '#f2f2f2',
    backgroundColor: '#e9e9e9',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 5 * MM,
  },
  avatarFoto: {
    width: 31 * MM,
    height: 31 * MM,
    borderRadius: (31 * MM) / 2,
    objectFit: 'cover',
  },
  avatarInisial: { fontFamily: 'Helvetica-Bold', fontSize: 24, color: C.ungu },

  kontak: { alignItems: 'flex-end', paddingRight: 7.5 * MM, marginBottom: 4 * MM },
  kontakTag: {
    backgroundColor: C.oranyeTeks,
    borderRadius: 9,
    paddingVertical: 3,
    paddingHorizontal: 9,
    marginBottom: 8,
  },
  kontakTagTeks: { fontFamily: 'Helvetica-Bold', fontSize: 6.8, letterSpacing: 1.3, color: '#ffffff' },
  kontakBaris: { color: C.isi, textAlign: 'right', lineHeight: 1.45, marginBottom: 3 },

  sideSection: {
    borderTopWidth: 0.85,
    borderTopColor: C.ungu,
    paddingTop: 4.5 * MM,
    paddingBottom: 3 * MM,
  },
  sideJudul: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 10.1,
    color: C.oranyeTeks,
    textAlign: 'center',
    marginBottom: 3.5 * MM,
    letterSpacing: 0.2,
  },
  daftarBaris: { flexDirection: 'row', marginBottom: 5 },
  daftarTitik: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.25,
    backgroundColor: C.oranye,
    marginTop: 4,
    marginRight: 7,
    marginLeft: 1.5,
  },
  daftarTeks: { flex: 1, fontSize: 9.5, lineHeight: 1.35, color: '#303030' },
  daftarLevel: { fontSize: 8, color: C.redup, lineHeight: 1.3 },

  /* Kolom utama */
  utama: { marginLeft: GESER_UTAMA, paddingRight: 3, paddingTop: 4 * MM },
  nama: { fontFamily: 'Helvetica-Bold', fontSize: 22, lineHeight: 1.08, color: C.ungu, letterSpacing: -0.3 },
  namaBelakang: { fontFamily: 'Helvetica', color: '#55545f' },
  jabatan: { fontSize: 9, color: '#454545', letterSpacing: 1.8, marginTop: 5, marginBottom: 14 },

  tentangLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: C.oranyeTeks,
    borderRadius: 14,
    paddingVertical: 4,
    paddingLeft: 9,
    paddingRight: 11,
    marginBottom: 6,
  },
  tentangTeks: { fontFamily: 'Helvetica-Bold', fontSize: 7.4, letterSpacing: 0.5, color: '#ffffff', marginLeft: 5 },
  ringkasan: { fontSize: 9.5, lineHeight: 1.55, color: C.isi },

  bagian: { marginTop: 17 },
  judulBaris: { flexDirection: 'row', alignItems: 'center', marginBottom: 9 },
  judulGaris: {
    marginLeft: 6,
    paddingBottom: 2,
    borderBottomWidth: 0.85,
    borderBottomColor: '#999999',
  },
  judulTeks: { fontFamily: 'Helvetica-Bold', fontSize: 11.7, color: C.oranyeTeks },

  linimasa: { marginLeft: 1.5 * MM, paddingLeft: LEBAR_BAR + JARAK_BAR },
  entri: { position: 'relative' },
  bar: {
    position: 'absolute',
    left: -(LEBAR_BAR + JARAK_BAR),
    top: 0,
    bottom: 0,
    width: LEBAR_BAR,
    backgroundColor: C.ungu,
  },
  barAtas: { borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  barBawah: { borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  titik: {
    position: 'absolute',
    left: -(JARAK_BAR + LEBAR_BAR / 2 + TITIK / 2),
    top: 3.6,
    width: TITIK,
    height: TITIK,
    borderRadius: TITIK / 2,
    backgroundColor: '#ffffff',
  },
  entriBaris: { flexDirection: 'row', justifyContent: 'space-between' },
  entriJudul: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, lineHeight: 1.25, color: '#292929' },
  entriSub: { fontFamily: 'Helvetica-Bold', fontSize: 9.5, lineHeight: 1.35, color: '#484848', marginTop: 1.3 },
  entriWaktu: { fontFamily: 'Helvetica-Bold', fontSize: 7.7, color: '#333333', marginLeft: 8, marginTop: 1 },
  entriIsi: { marginTop: 4.5 },
  butirBaris: { flexDirection: 'row', marginBottom: 2.3 },
  butirTitik: {
    width: 3.2,
    height: 3.2,
    borderRadius: 1.6,
    backgroundColor: C.ungu,
    marginTop: 4.6,
    marginLeft: 2,
    marginRight: 6,
  },
  butirTeks: { flex: 1, fontSize: 9.5, lineHeight: 1.5, color: C.isi },
});

function Avatar({ cv }: { cv: CvData }) {
  if (cv.identitas.tampilFoto === false) return null;
  return (
    <View style={s0.avatarCincin}>
      {punyaFoto(cv) ? (
        <Image src={cv.identitas.foto} style={s0.avatarFoto} />
      ) : (
        <Text style={s0.avatarInisial}>{inisial(cv.identitas.nama)}</Text>
      )}
    </View>
  );
}

function DaftarSamping({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <View style={s0.sideSection}>
      <Text style={s0.sideJudul}>{besarkan(judul)}</Text>
      {children}
    </View>
  );
}

function JudulBagian({ s, sk, judul, ikon }: { s: typeof s0; sk: Skala; judul: string; ikon: Parameters<typeof Ikon>[0]['nama'] }) {
  return (
    <View minPresenceAhead={70} style={s.judulBaris}>
      <Ikon nama={ikon} ukuran={uk(12.6, sk)} warna={C.oranye} />
      <View style={s.judulGaris}>
        <Text style={s.judulTeks}>{besarkan(judul)}</Text>
      </View>
    </View>
  );
}

function ButirLinimasa({ s, sk, e, pertama, terakhir }: { s: typeof s0; sk: Skala; e: Entri; pertama: boolean; terakhir: boolean }) {
  return (
    <View wrap={false} style={[s.entri, { paddingBottom: terakhir ? 0 : jr(12, sk) }]}>
      <View style={[s.bar, pertama ? s.barAtas : {}, terakhir ? s.barBawah : {}]} />
      <View style={s.titik} />
      <View style={s.entriBaris}>
        <View style={{ flex: 1 }}>
          {e.judul ? <Text style={s.entriJudul}>{besarkan(e.judul)}</Text> : null}
          {e.sub ? <Text style={s.entriSub}>{e.sub}</Text> : null}
        </View>
        {e.waktu ? <Text style={s.entriWaktu}>{e.waktu}</Text> : null}
      </View>
      {e.butir.length > 0 || e.catatan ? (
        <View style={s.entriIsi}>
          {e.butir.map((b, i) => (
            <View key={i} style={s.butirBaris}>
              <View style={s.butirTitik} />
              <Text style={s.butirTeks}>{b}</Text>
            </View>
          ))}
          {e.catatan ? <Text style={s.butirTeks}>{e.catatan}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

export function HalamanElegan({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  // Adaptif: hanya KOLOM UTAMA yang diskalakan (teks dan jarak vertikal). Kolom samping, ornamen, dan batang linimasa
  // tetap supaya tidak meluber atau bergeser dari titik-titiknya.
  const sk = komposisi(cv).sk;
  const s = terapkanSkala(s0, sk, [
    'halaman', 'ornamen', 'garisSamping', 'samping', 'avatarCincin', 'avatarFoto', 'avatarInisial', 'kontak', 'kontakTag', 'kontakTagTeks',
    'kontakBaris', 'sideSection', 'sideJudul', 'daftarBaris', 'daftarTitik', 'daftarTeks', 'daftarLevel', 'utama', 'tentangLabel',
    'tentangTeks', 'linimasa', 'entri', 'bar', 'barAtas', 'barBawah', 'titik', 'butirTitik',
  ]);
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  const { depan, belakang } = pecahNama(nama);
  const posisi = cv.identitas.posisi.trim();
  const ringkasan = ringkasanTeks(cv);
  const kontak = kontakBaris(cv);
  const skill = daftarKeterampilan(cv);
  const bahasa = daftarBahasa(cv);
  const bagian = susunBagian(cv);

  return (
    <Page size="A4" style={s.halaman}>
      <View fixed style={s.ornamen} />
      <View fixed style={s.garisSamping} />

      {/* Kolom samping: halaman pertama saja */}
      <View style={s.samping}>
        <Avatar cv={cv} />

        {kontak.length > 0 ? (
          <View style={s.kontak}>
            <View style={s.kontakTag}>
              <Text style={s.kontakTagTeks}>KONTAK</Text>
            </View>
            {kontak.map((k, i) => {
              const gaya = [s.kontakBaris, { fontSize: ukuranMuat(k.teks, LEBAR_TEKS_SAMPING, 8.3) }];
              return k.href ? (
                <Link key={i} src={k.href} style={[...gaya, { textDecoration: 'none' }]}>
                  {k.teks}
                </Link>
              ) : (
                <Text key={i} style={gaya}>
                  {k.teks}
                </Text>
              );
            })}
          </View>
        ) : null}

        {skill.length > 0 && skill.length <= 16 ? (
          <DaftarSamping judul="Keterampilan">
            {skill.map((x, i) => (
              <View key={i} style={s.daftarBaris} wrap={false}>
                <View style={s.daftarTitik} />
                <Text style={s.daftarTeks}>{x}</Text>
              </View>
            ))}
          </DaftarSamping>
        ) : null}

        {bahasa.length > 0 ? (
          <DaftarSamping judul="Bahasa">
            {bahasa.map((b, i) => (
              <View key={i} style={s.daftarBaris} wrap={false}>
                <View style={s.daftarTitik} />
                <View style={{ flex: 1 }}>
                  <Text style={s.daftarTeks}>{b.nama}</Text>
                  {b.level ? <Text style={s.daftarLevel}>{b.level}</Text> : null}
                </View>
              </View>
            ))}
          </DaftarSamping>
        ) : null}
      </View>

      {/* Kolom utama: mengalir ke halaman berikutnya */}
      <View style={s.utama}>
        <View>
          <Text style={s.nama}>
            {besarkan(depan)}
            {belakang ? <Text style={s.namaBelakang}>{' ' + besarkan(belakang)}</Text> : null}
          </Text>
          {posisi ? <Text style={s.jabatan}>{besarkan(posisi)}</Text> : <View style={{ height: 14 }} />}
        </View>

        {ringkasan ? (
          <View wrap={false}>
            <View style={s.tentangLabel}>
              <Ikon nama="orang" ukuran={9} warna="#ffffff" />
              <Text style={s.tentangTeks}>TENTANG SAYA</Text>
            </View>
            <Text style={s.ringkasan}>{ringkasan}</Text>
          </View>
        ) : null}

        {bagian.map((b) => (
          <View key={b.kunci} style={s.bagian}>
            <JudulBagian s={s} sk={sk} judul={b.judul} ikon={b.ikon} />
            <View style={s.linimasa}>
              {b.entri.map((e, i) => (
                <ButirLinimasa key={i} s={s} sk={sk} e={e} pertama={i === 0} terakhir={i === b.entri.length - 1} />
              ))}
            </View>
          </View>
        ))}

        {/* Daftar yang sangat panjang dipindah ke kolom utama agar tidak terpotong di kolom samping. */}
        {skill.length > 16 ? (
          <View style={s.bagian}>
            <JudulBagian s={s} sk={sk} judul="Keterampilan" ikon="folder" />
            <Text style={s.ringkasan}>{skill.join(', ')}</Text>
          </View>
        ) : null}
      </View>

      {/* Halaman lanjutan: nama dan posisi di atas serta nomor halaman di bawah (tidak tampil pada CV satu halaman). */}
      <PenutupHalaman cv={cv} kiri={GESER_UTAMA} kanan={Math.round(9 * MM)} atas={14} bawah={12} warna={C.redup} />
      {watermark ? <Watermark /> : null}
    </Page>
  );
}
