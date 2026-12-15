// Satu sumber bentuk logo CVSatSet (vektor). Dipakai komponen <Logo>, ikon aplikasi, dan gambar pratinjau tautan.

export type VarianLogo = 'mendatar' | 'tumpuk' | 'tanda';
export type NadaLogo = 'warna' | 'putih' | 'mono';

// Dokumen. Siluet orang dan dua garis adalah lubang (fill-rule evenodd), jadi warna latar tembus.
const DOKUMEN =
  'M150 14L240 16Q245 16 249 20L273 50Q277 54 276 59L270 86C250 96 232 108 213 122L162 126C148 127 140 136 146 144L173 179H118Q106 179 108 167L138 25Q141 14 150 14Z' +
  'M183 40a14.5 14.5 0 1 0 .1 0ZM153 100C153 83 165 73 180 73S207 83 207 100Q207 104 203 104H157Q153 104 153 100Z' +
  'M216 55H250a4 4 0 0 1 0 8H216a4 4 0 0 1 0-8ZM216 75H246a4 4 0 0 1 0 8H216a4 4 0 0 1 0-8Z';
const CENTANG = 'M150 136C160 130 170 133 178 140L199 155C228 122 262 93 300 84C268 111 236 149 206 190Q199 198 192 190Z';
const LAJU = 'M72 53H109a10 10 0 0 1 0 20H72a10 10 0 0 1 0-20ZM28 84H98a10 10 0 0 1 0 20H28a10 10 0 0 1 0-20ZM62 113H94a10 10 0 0 1 0 20H62a10 10 0 0 1 0-20Z';
const HURUF_S = 'M540 73C535 67 527 64.5 517 64.5C503 64.5 495 71 495 81C495 92 505 95 518 98C533 101 540 106 540 116C540 126 531 131.5 517 131.5C506 131.5 498 128 492 121';

// Huruf digambar tegak lalu dimiringkan bersama.
function kata(cv: string, biru: string, biruTua: string): string {
  const garis = (d: string, warna: string, geser = 0) => `<path d="${d}" fill="none" stroke="${warna}" stroke-width="23" transform="translate(${geser} 0)"/>`;
  const t = (geser: number) => `<path fill="${biru}" transform="translate(${geser} 0)" d="M638 57H661V116Q661 124 669 124H677L674 143H661Q638 143 638 120ZM627 75H679V94H627Z"/>`;
  return (
    '<g transform="matrix(1 0 -.176 1 25.2 0)">' +
    garis('M382 76A34.5 33.5 0 1 0 382 120', cv) +
    `<path fill="${cv}" d="M389 54H413L437.5 116L462 54H486L449 143H425Z"/>` +
    garis(HURUF_S, biru) +
    garis('M586.5 85a24 23.5 0 1 0 .1 0Z', biru) +
    `<path fill="${biru}" d="M599 75H622V143H599Z"/>` +
    t(0) +
    garis(HURUF_S, biruTua, 204) +
    `<path fill="none" stroke="${biru}" stroke-width="20" d="M822.5 110A24 24.5 0 1 0 815 126"/><path fill="${biru}" d="M778 103H832.5V116H778Z"/>` +
    t(201) +
    '</g>'
  );
}

/** Isi dan viewBox SVG logo. `id` membedakan gradien bila ada beberapa logo dalam satu halaman. */
export function bentukLogo(varian: VarianLogo = 'mendatar', nada: NadaLogo = 'warna', id = 'cvs'): { viewBox: string; isi: string } {
  const rata = nada === 'putih' ? '#ffffff' : nada === 'mono' ? 'currentColor' : null;
  const g = (nama: string, x1: number, y1: number, x2: number, y2: number, awal: string, akhir: string) =>
    `<linearGradient id="${id}-${nama}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${awal}"/><stop offset="1" stop-color="${akhir}"/></linearGradient>`;
  const defs = rata
    ? ''
    : `<defs>${g('d', 115, 180, 265, 20, '#0133dc', '#168aff')}${g('c', 185, 185, 300, 85, '#0143f5', '#41c2ff')}${g('l', 18, 0, 119, 0, '#8fe0ff', '#0759fa')}</defs>`;
  const tanda =
    `<path fill="${rata ?? `url(#${id}-d)`}" fill-rule="evenodd" d="${DOKUMEN}"/>` +
    `<path fill="${rata ?? `url(#${id}-c)`}" d="${CENTANG}"/>` +
    `<path fill="${rata ?? `url(#${id}-l)`}" d="${LAJU}"/>`;
  const tulisan = kata(rata ?? '#011b53', rata ?? '#0b6cfd', rata ?? '#0146f5');

  if (varian === 'tanda') return { viewBox: '16 10 288 188', isi: defs + tanda };
  if (varian === 'tumpuk') return { viewBox: '0 0 600 310', isi: `${defs}<g transform="translate(141 -10)">${tanda}</g><g transform="translate(-300 154)">${tulisan}</g>` };
  return { viewBox: '16 10 884 188', isi: defs + tanda + tulisan };
}

/** SVG utuh sebagai teks. */
export function svgLogo(varian: VarianLogo = 'mendatar', nada: NadaLogo = 'warna'): string {
  const { viewBox, isi } = bentukLogo(varian, nada);
  const [, , lebar, tinggi] = viewBox.split(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${tinggi}" viewBox="${viewBox}">${isi}</svg>`;
}

/** Ikon persegi: tanda putih di atas gradien biru. `bulat` = radius sudut dalam persen (0 untuk ikon Apple/maskable). */
export function svgIkon(ukuran: number, bulat = 22, isiTanda = 0.82): string {
  const { isi } = bentukLogo('tanda', 'putih');
  const skala = (100 * isiTanda) / 288;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ukuran}" height="${ukuran}" viewBox="0 0 100 100">` +
    `<defs><linearGradient id="latar" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0a7bff"/><stop offset="1" stop-color="#0145e0"/></linearGradient></defs>` +
    `<rect width="100" height="100" rx="${bulat}" fill="url(#latar)"/>` +
    `<g transform="translate(50 50) scale(${skala.toFixed(4)}) translate(-160 -104)">${isi}</g></svg>`
  );
}
