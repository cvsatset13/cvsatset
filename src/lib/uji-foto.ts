// Foto uji FIKTIF (siluet di atas latar gradien), dibuat sebagai PNG di server. Hanya untuk uji template.
// Tidak butuh berkas gambar atau paket tambahan: PNG disusun langsung dengan zlib bawaan Node.
import { deflateSync } from 'zlib';

const TABEL_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = TABEL_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bongkah(tipe: string, data: Buffer): Buffer {
  const panjang = Buffer.alloc(4);
  panjang.writeUInt32BE(data.length);
  const t = Buffer.from(tipe, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([panjang, t, data, crc]);
}

let cache: string | null = null;

/** Data URL PNG 200x200 yang lolos validasi foto aplikasi (data:image/png;base64,...). */
export function fotoUjiDataUrl(): string {
  if (cache) return cache;
  const W = 200;
  const H = 200;
  const mentah = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    const baris = y * (W * 3 + 1);
    mentah[baris] = 0; // filter: none
    for (let x = 0; x < W; x++) {
      let r = 120 + (y * 40) / H;
      let g = 150 + (y * 30) / H;
      let b = 175 + (x * 30) / W;
      const bx = (x - 100) / 72;
      const by = (y - 208) / 84;
      if (bx * bx + by * by < 1) {
        r = 40;
        g = 60;
        b = 90;
      }
      const kx = (x - 100) / 36;
      const ky = (y - 86) / 44;
      if (kx * kx + ky * ky < 1) {
        r = 224;
        g = 172;
        b = 140;
      }
      const p = baris + 1 + x * 3;
      mentah[p] = r;
      mentah[p + 1] = g;
      mentah[p + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // kedalaman bit
  ihdr[9] = 2; // RGB
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bongkah('IHDR', ihdr),
    bongkah('IDAT', deflateSync(mentah)),
    bongkah('IEND', Buffer.alloc(0)),
  ]);
  cache = 'data:image/png;base64,' + png.toString('base64');
  return cache;
}
