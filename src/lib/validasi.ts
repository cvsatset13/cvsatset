// Validasi & pembersihan data CV. Dipakai di server (sebelum render PDF) dan di browser
// (saat memuat dari penyimpanan lokal / file cadangan). Tidak boleh mengimpor modul Node.
import { BagianKunci, CvData, PendidikanItem, RiwayatItem, TemplateId, UID, cvKosong } from './tipe';
import { normalisasiIdTemplate, templateSah } from './templates';
import { ID_PROFIL } from './profesi';

const BAGIAN_UTAMA = ['pengalaman', 'magang', 'organisasi', 'proyek', 'pendidikan', 'sertifikasi'];

const BAGIAN: BagianKunci[] = [
  'ringkasan',
  'pengalaman',
  'magang',
  'organisasi',
  'proyek',
  'pendidikan',
  'keterampilan',
  'sertifikasi',
  'bahasa',
];

const FOTO_REGEX = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const FOTO_MAKS = 700_000; // karakter

function str(v: unknown, maks: number): string {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, maks);
}

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
}

function daftar<T>(v: unknown, maks: number, f: (x: Record<string, unknown>) => T): T[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(0, maks)
    .filter((x) => x && typeof x === 'object')
    .map((x) => f(x as Record<string, unknown>));
}

function riwayat(x: Record<string, unknown>): RiwayatItem {
  return {
    id: str(x.id, 24) || UID(),
    posisi: str(x.posisi, 120),
    tempat: str(x.tempat, 120),
    periode: str(x.periode, 40),
    butir: Array.isArray(x.butir) ? x.butir.slice(0, 30).map((b) => str(b, 400)) : [],
  };
}

function pendidikan(x: Record<string, unknown>): PendidikanItem {
  return {
    id: str(x.id, 24) || UID(),
    jenjang: str(x.jenjang, 120),
    institusi: str(x.institusi, 120),
    tahun: str(x.tahun, 40),
    detail: str(x.detail, 200),
  };
}

// Mengembalikan CvData yang aman dan lengkap, atau null bila masukan bukan objek.
export function sanitasiCv(raw: unknown): CvData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = obj(raw);
  const id = obj(r.identitas);
  const dasar = cvKosong();

  const foto = typeof id.foto === 'string' && id.foto.length <= FOTO_MAKS && FOTO_REGEX.test(id.foto) ? id.foto : undefined;
  // Daftar template mengikuti katalog (templates.ts), jadi template baru otomatis lolos validasi.
  // Id template lama (modern, ats-editorial) dipetakan ke desain penggantinya, bukan diam-diam menjadi ATS.
  const idMasuk = normalisasiIdTemplate(r.template);
  const templateId: TemplateId = templateSah(idMasuk) ? idMasuk : 'ats';

  return {
    ...dasar,
    identitas: {
      nama: str(id.nama, 80),
      posisi: str(id.posisi, 80),
      telepon: str(id.telepon, 30),
      email: str(id.email, 100),
      kota: str(id.kota, 60),
      ...(foto ? { foto } : {}),
      ...(typeof id.tampilFoto === 'boolean' ? { tampilFoto: id.tampilFoto } : {}),
    },
    ringkasan: str(r.ringkasan, 1500),
    pengalaman: daftar(r.pengalaman, 20, riwayat),
    magang: daftar(r.magang, 20, riwayat),
    organisasi: daftar(r.organisasi, 20, riwayat),
    proyek: daftar(r.proyek, 20, riwayat),
    pendidikan: daftar(r.pendidikan, 20, pendidikan),
    keterampilan: Array.isArray(r.keterampilan) ? r.keterampilan.slice(0, 40).map((k) => str(k, 60)).filter(Boolean) : [],
    sertifikasi: daftar(r.sertifikasi, 20, (x) => ({
      id: str(x.id, 24) || UID(),
      nama: str(x.nama, 120),
      penerbit: str(x.penerbit, 120),
      tahun: str(x.tahun, 20),
    })),
    bahasa: daftar(r.bahasa, 10, (x) => ({
      id: str(x.id, 24) || UID(),
      nama: str(x.nama, 60),
      level: str(x.level, 60),
    })),
    sembunyikan: Array.isArray(r.sembunyikan) ? r.sembunyikan.filter((k): k is BagianKunci => BAGIAN.includes(k as BagianKunci)) : [],
    template: templateId,
    contoh: r.contoh === true,
    tanpaPengalaman: r.tanpaPengalaman === true,
    profesiId: typeof r.profesiId === 'string' && (ID_PROFIL as string[]).includes(r.profesiId) ? r.profesiId : null,
    urutanBagian: Array.isArray(r.urutanBagian)
      ? r.urutanBagian.filter((k): k is string => typeof k === 'string' && BAGIAN_UTAMA.includes(k)).slice(0, 6)
      : [],
  };
}

export function cvKosongAtauLama(raw: unknown): CvData {
  return sanitasiCv(raw) ?? cvKosong();
}

// Apakah CV masih "kosong" (belum ada isi yang berarti dari pengguna).
export function cvKosongIsi(cv: CvData): boolean {
  return (
    !cv.identitas.nama.trim() &&
    !cv.identitas.posisi.trim() &&
    !cv.ringkasan.trim() &&
    cv.pengalaman.length + cv.magang.length + cv.organisasi.length + cv.proyek.length === 0 &&
    cv.pendidikan.length === 0 &&
    cv.keterampilan.length === 0
  );
}
