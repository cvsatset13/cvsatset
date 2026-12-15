import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// Menyalin worker pdf.js ke /public agar preview CV bisa dirender di browser.
const src = resolve('node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.js');
const dest = resolve('public', 'pdf.worker.min.js');

if (!existsSync(src)) {
  console.warn('[cvsatset] pdf.worker.min.js belum ditemukan, lewati penyalinan.');
} else {
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  console.log('[cvsatset] pdf.worker.min.js disalin ke public/');
}
