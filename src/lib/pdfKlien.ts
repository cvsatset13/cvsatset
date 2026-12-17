// Util PDF sisi browser: ambil PDF dari server dan gambar ke canvas / JPEG dengan pdf.js.
'use client';

// Impor statis sengaja dipakai di sini. `import('pdfjs-dist')` membuat Next (mode
// development) meminta chunk dengan nama turunan paket yang kadang tidak ditulis
// ke folder `/_next/static/chunks`, sehingga preview mendapat 404. Karena modul
// ini hanya dipakai oleh komponen klien yang menampilkan preview/unduhan, bundler
// tetap menaruhnya di bundle klien dan alamatnya konsisten.
import * as pdfjs from 'pdfjs-dist/build/pdf';

export interface HasilPdf {
  data: ArrayBuffer;
  watermark: boolean;
  // true bila foto bermasalah sehingga PDF dibuat tanpa foto.
  fotoDilewati: boolean;
  // true bila watermark muncul karena masa akses (token sah) sudah habis, bukan karena token palsu.
  aksesBerakhir: boolean;
}

export async function muatPdfJs() {
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
  return pdfjs;
}

// Minta PDF ke /api/render. Watermark ditentukan server; nilainya dilaporkan lewat header.
export async function ambilPdf(body: unknown, signal?: AbortSignal): Promise<HasilPdf> {
  const res = await fetch('/api/render', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    let pesan = 'Gagal membuat dokumen.';
    try {
      const j = await res.json();
      if (j?.error) pesan = String(j.error);
      if (j?.detail) pesan += ` [${String(j.detail)}]`; // hanya ada saat development
    } catch {}
    throw new Error(pesan);
  }
  return {
    data: await res.arrayBuffer(),
    watermark: res.headers.get('x-watermark') === '1',
    fotoDilewati: res.headers.get('x-foto-dilewati') === '1',
    aksesBerakhir: res.headers.get('x-akses-berakhir') === '1',
  };
}

// Render tiap halaman PDF menjadi JPEG beresolusi tinggi (latar putih, proporsi A4).
export async function pdfKeJpeg(data: ArrayBuffer, skala = 3): Promise<Blob[]> {
  const pdfjs = await muatPdfJs();
  const dok = await pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) }).promise;
  const hasil: Blob[] = [];
  for (let i = 1; i <= dok.numPages; i++) {
    const halaman = await dok.getPage(i);
    const viewport = halaman.getViewport({ scale: skala });
    const kanvas = document.createElement('canvas');
    kanvas.width = Math.floor(viewport.width);
    kanvas.height = Math.floor(viewport.height);
    const ctx = kanvas.getContext('2d');
    if (!ctx) throw new Error('Canvas tidak tersedia di browser ini.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    await halaman.render({ canvasContext: ctx, viewport, background: '#ffffff' }).promise;
    const blob: Blob | null = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', 0.95));
    if (!blob) throw new Error('Gagal membuat gambar JPEG.');
    hasil.push(blob);
  }
  return hasil;
}

export function simpanBlob(blob: Blob, namaBerkas: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaBerkas;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
