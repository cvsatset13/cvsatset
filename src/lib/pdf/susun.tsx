import React from 'react';
import { View } from '@react-pdf/renderer';
import type { BagianUtama } from '../cv-utils';

/** Blok pendek (keahlian, bahasa, pendidikan, sertifikasi) yang bisa ditaruh di kolom samping atau pita bawah. */
export interface BlokInfo {
  kunci: string;
  judul: string;
  /** Perkiraan tinggi (pt) untuk menyeimbangkan kolom. */
  tinggi: number;
  isi: React.ReactNode;
}

/**
 * Memisahkan bagian yang dipindah ke samping (mis. pendidikan, sertifikasi) dari bagian utama.
 * Bila bagian utama kosong (mis. pelamar tanpa pengalaman), bagian samping tetap di utama supaya halaman tidak kosong.
 */
export function pisahBagian(bagian: BagianUtama[], kunciSamping: string[]): { utama: BagianUtama[]; samping: BagianUtama[] } {
  const utama = bagian.filter((b) => !kunciSamping.includes(b.kunci));
  if (utama.length === 0) return { utama: bagian, samping: [] };
  return { utama, samping: bagian.filter((b) => kunciSamping.includes(b.kunci)) };
}

/** Membagi blok ke n kolom dengan menaruh blok berikutnya di kolom yang paling pendek. */
export function bagiKolom(blok: BlokInfo[], n: number): BlokInfo[][] {
  const jumlah = Math.max(1, Math.min(n, blok.length));
  const kolom: BlokInfo[][] = Array.from({ length: jumlah }, () => []);
  const tinggi = new Array<number>(jumlah).fill(0);
  for (const b of blok) {
    let t = 0;
    for (let i = 1; i < jumlah; i++) if (tinggi[i] < tinggi[t]) t = i;
    kolom[t].push(b);
    tinggi[t] += b.tinggi;
  }
  return kolom;
}

/** Pita berkolom: jumlah kolom menyesuaikan banyak blok (1 sampai maks). Tidak terbelah di antara halaman. */
export function PitaKolom({
  blok,
  maks = 3,
  jarak = 18,
  render,
}: {
  blok: BlokInfo[];
  maks?: number;
  jarak?: number;
  render: (b: BlokInfo) => React.ReactNode;
}) {
  if (blok.length === 0) return null;
  const kolom = bagiKolom(blok, maks);
  return (
    <View wrap={false} style={{ flexDirection: 'row' }}>
      {kolom.map((isi, i) => (
        <View key={i} style={{ flex: 1, marginRight: i < kolom.length - 1 ? jarak : 0 }}>
          {isi.map((b) => (
            <View key={b.kunci}>{render(b)}</View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Perkiraan jumlah baris teks. */
export const barisTeks = (teks: string, lebarKarakter: number): number => Math.max(1, Math.ceil(teks.length / lebarKarakter));
