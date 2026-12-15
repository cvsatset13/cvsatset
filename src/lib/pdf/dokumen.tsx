import React from 'react';
import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvData as CvAplikasi } from '../tipe';
import type { CvData } from '../types';
import { bersihkanCv } from '../cv-utils';
import { HalamanAts } from './ats';
import { HalamanItDigital } from './itDigital';
import { HalamanAtsSignature } from './atsSignature';
import { HalamanCreativeFolio } from './creativeFolio';
import { HalamanElegan } from './elegan';
import { HalamanFreshStart } from './freshStart';
import { HalamanKreatif } from './kreatif';
import { HalamanOfficeAdmin } from './officeAdmin';
import { HalamanFinanceAccounting } from './financeAccounting';
import { HalamanGovernmentBumn } from './governmentBumn';
import { HalamanCreativePortfolio } from './creativePortfolio';
import { HalamanOfficePro } from './officePro';
import { HalamanServiceStudio } from './serviceStudio';
import { HalamanSalesImpact } from './salesImpact';
import { HalamanIndustrialOperator } from './industrialOperator';
import { HalamanLogisticsTransport } from './logisticsTransport';
import { HalamanEngineeringTechnical } from './engineeringTechnical';
import { HalamanEducationProfessional } from './educationProfessional';
import { HalamanHealthcareProfessional } from './healthcareProfessional';
import { Watermark } from './umum';

// Jangan memenggal kata dengan tanda hubung otomatis.
Font.registerHyphenationCallback((kata) => [kata]);

/**
 * Menjembatani skema aplikasi (src/lib/tipe.ts) ke skema template PDF (src/lib/types.ts).
 * Lewat pembersih yang sama dengan impor cadangan, sehingga bentuk data selalu valid.
 */
export function keSkemaPdf(cv: CvAplikasi): CvData {
  const hasil = bersihkanCv({
    ...cv,
    identitas: {
      ...cv.identitas,
      foto: cv.identitas.foto ?? '',
      // Sama dengan pilihan di editor: bingkai foto hanya tampil bila pengguna memilih "Pakai foto" atau sudah ada fotonya.
      tampilFoto: cv.identitas.tampilFoto === true || (!!cv.identitas.foto && cv.identitas.tampilFoto !== false),
    },
  });
  if (!hasil) throw new Error('Data CV tidak valid.');
  return hasil;
}

/** Dokumen CV A4 sesuai template terpilih (skema template PDF). */
export function DokumenCv({ cv, watermark }: { cv: CvData; watermark: boolean }) {
  const nama = cv.identitas.nama.trim() || 'Nama Anda';
  let halaman: React.ReactNode;
  switch (cv.template) {
    case 'sales-impact':
      halaman = <HalamanSalesImpact cv={cv} watermark={watermark} />;
      break;
    case 'industrial-operator':
      halaman = <HalamanIndustrialOperator cv={cv} watermark={watermark} />;
      break;
    case 'logistics-transport':
      halaman = <HalamanLogisticsTransport cv={cv} watermark={watermark} />;
      break;
    case 'engineering-technical':
      halaman = <HalamanEngineeringTechnical cv={cv} watermark={watermark} />;
      break;
    case 'education-professional':
      halaman = <HalamanEducationProfessional cv={cv} watermark={watermark} />;
      break;
    case 'healthcare-professional':
      halaman = <HalamanHealthcareProfessional cv={cv} watermark={watermark} />;
      break;
    case 'service-studio':
      halaman = <HalamanServiceStudio cv={cv} watermark={watermark} />;
      break;
    case 'creative-folio':
      halaman = <HalamanCreativeFolio cv={cv} watermark={watermark} />;
      break;
    case 'fresh-start':
      halaman = <HalamanFreshStart cv={cv} watermark={watermark} />;
      break;
    case 'office-pro':
      halaman = <HalamanOfficePro cv={cv} watermark={watermark} />;
      break;
    case 'it-digital':
      halaman = <HalamanItDigital cv={cv} watermark={watermark} />;
      break;
    case 'finance-accounting':
      halaman = <HalamanFinanceAccounting cv={cv} watermark={watermark} />;
      break;
    case 'government-bumn':
      halaman = <HalamanGovernmentBumn cv={cv} watermark={watermark} />;
      break;
    case 'creative-portfolio':
      halaman = <HalamanCreativePortfolio cv={cv} watermark={watermark} />;
      break;
    case 'ats-signature':
      halaman = <HalamanAtsSignature cv={cv} watermark={watermark} />;
      break;
    case 'elegan':
      halaman = <HalamanElegan cv={cv} watermark={watermark} />;
      break;
    case 'office-admin':
      halaman = <HalamanOfficeAdmin cv={cv} watermark={watermark} />;
      break;
    case 'creative':
      halaman = <HalamanKreatif cv={cv} watermark={watermark} />;
      break;
    default:
      halaman = <HalamanAts cv={cv} watermark={watermark} />;
  }
  return (
    <Document title={`CV ${nama}`} author={nama} creator="CV SatSet" producer="CV SatSet">
      {halaman}
    </Document>
  );
}

/**
 * Dipakai oleh renderCv.tsx. `contohFoto` diterima agar kontrak lama tetap berlaku;
 * template saat ini menampilkan inisial bila foto kosong, sehingga tidak perlu siluet khusus.
 */
export function CvPdf({
  cv,
  watermark,
}: {
  cv: CvAplikasi;
  watermark: boolean;
  contohFoto?: boolean;
}) {
  return DokumenCv({ cv: keSkemaPdf(cv), watermark });
}

/* ------------------------------------------------------------------ */
/* Surat lamaran                                                        */
/* ------------------------------------------------------------------ */

const sr = StyleSheet.create({
  halaman: {
    paddingTop: 56,
    paddingBottom: 56,
    paddingHorizontal: 64,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#111827',
    lineHeight: 1.5,
  },
  nama: { fontFamily: 'Helvetica-Bold', fontSize: 16 },
  posisi: { fontSize: 11, color: '#374151', marginTop: 2 },
  kontak: { fontSize: 10, color: '#4b5563', marginTop: 2 },
  garis: { borderBottomWidth: 0.9, borderBottomColor: '#111827', marginTop: 10, marginBottom: 18 },
  tanggal: { marginBottom: 14 },
  paragraf: { marginBottom: 9 },
});

function tanggalSekarang(): string {
  try {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function SuratPdf({
  nama,
  posisi,
  kontak,
  isi,
  kepada,
  watermark,
}: {
  nama: string;
  posisi: string;
  kontak: string;
  isi: string[];
  kepada?: string;
  watermark: boolean;
}) {
  return (
    <Document title={`Surat Lamaran ${nama}`} author={nama} creator="CV SatSet" producer="CV SatSet">
      <Page size="A4" style={sr.halaman}>
        <View>
          <Text style={sr.nama}>{nama}</Text>
          <Text style={sr.posisi}>{posisi}</Text>
          {kontak ? <Text style={sr.kontak}>{kontak}</Text> : null}
          <View style={sr.garis} />
        </View>

        <Text style={sr.tanggal}>{tanggalSekarang()}</Text>
        <Text>Kepada Yth.</Text>
        <Text style={{ marginBottom: 10 }}>{kepada || 'Bapak/Ibu HRD'}</Text>
        <Text style={{ fontFamily: 'Helvetica-Bold', marginBottom: 12 }}>
          Perihal: Lamaran Pekerjaan sebagai {posisi}
        </Text>

        {isi.map((p, i) => (
          <Text key={i} style={sr.paragraf}>
            {p}
          </Text>
        ))}

        <View wrap={false} style={{ marginTop: 14 }}>
          <Text>Hormat saya,</Text>
          <Text style={{ fontFamily: 'Helvetica-Bold', marginTop: 40 }}>{nama}</Text>
        </View>

        {watermark ? <Watermark /> : null}
      </Page>
    </Document>
  );
}
