// Route handler PDF — satu-satunya sumber dokumen untuk PREVIEW maupun UNDUHAN.
// - Template FREE dapat diunduh tanpa watermark.
// - Template berbayar tanpa token hak akses yang sah diberi watermark "PREVIEW - BELUM LUNAS".
// - Dengan token sah (ditandatangani HMAC di server): tanpa watermark sesuai paket.
// Watermark ditentukan di server, bukan oleh nilai yang dikirim browser.
import { NextRequest, NextResponse } from 'next/server';
import { CvData, TemplateId } from '@/lib/tipe';
import { tokenKedaluwarsa, verifikasiToken } from '@/lib/hakAkses';
import { sanitasiCv } from '@/lib/validasi';
import { ambilPreset } from '@/lib/preset';
import { bolehPakaiTemplate, infoTemplate, templateSah } from '@/lib/templates';
import { contohKatalog } from '@/lib/katalog-contoh';
import { ID_PROFIL } from '@/lib/profesi';
import { renderCvPdf, renderSuratPdf } from '@/lib/pdf/renderCv';
import { batasi, ipKlien, tolakLaju } from '@/lib/batasLaju';

// Preview katalog bersifat statis (data contoh tetap), jadi hasilnya disimpan di memori server.
const CACHE_KATALOG = new Map<string, Buffer>();

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Render react-pdf berat; beri batas waktu eksplisit supaya fungsi serverless tidak menggantung dan menagih lama.
export const maxDuration = 30;

const MAKS_BODY = 1_500_000; // byte
// Penjaga kasar terhadap banjir permintaan dari satu sumber. Sengaja longgar: preview editor memanggil route ini berulang,
// dan banyak pengguna seluler Indonesia berbagi satu IP publik (CGNAT).
const MAKS_RENDER_PER_MENIT = 120;
const MAKS_KATALOG_PER_MENIT = 240;

interface Body {
  cv?: unknown;
  jenis?: 'cv' | 'surat';
  surat?: { perusahaan?: unknown; paragraf?: unknown };
  token?: unknown;
  // true hanya dari preview di editor: izinkan siluet foto contoh (tidak pernah ada di unduhan).
  pratinjau?: unknown;
  sampel?: { id?: unknown; template?: unknown };
  // Id template: render dengan data contoh lengkap untuk halaman katalog.
  katalog?: unknown;
  // Id profil profesi (opsional): contoh katalog memakai isi profesi ini supaya relevan dengan pengguna.
  profil?: unknown;
}

function galat(pesan: string, status: number, detail?: string) {
  return NextResponse.json({ error: pesan, ...(detail ? { detail } : {}) }, { status });
}

function kirimPdf(buffer: Buffer, nama: string, watermark: boolean, fotoDilewati = false, aksesBerakhir = false): NextResponse {
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${nama}.pdf"`,
      'cache-control': 'no-store',
      'x-watermark': watermark ? '1' : '0',
      ...(fotoDilewati ? { 'x-foto-dilewati': '1' } : {}),
      ...(aksesBerakhir ? { 'x-akses-berakhir': '1' } : {}),
    },
  });
}

function namaBerkas(cv: CvData, awal: string): string {
  const n = cv.identitas.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return n ? `${awal}-${n}` : awal;
}

// Render CV; bila foto bermasalah (format rusak), coba lagi tanpa foto agar tidak gagal total.
async function renderAman(cv: CvData, watermark: boolean, contohFoto = false): Promise<{ buffer: Buffer; fotoDilewati: boolean }> {
  try {
    return { buffer: await renderCvPdf(cv, watermark, contohFoto), fotoDilewati: false };
  } catch (e) {
    if (!cv.identitas.foto) throw e;
    const tanpaFoto: CvData = { ...cv, identitas: { ...cv.identitas, foto: undefined } };
    return { buffer: await renderCvPdf(tanpaFoto, watermark, contohFoto), fotoDilewati: true };
  }
}

export async function POST(req: NextRequest) {
  const panjang = Number(req.headers.get('content-length') || 0);
  if (panjang > MAKS_BODY) return galat('Data terlalu besar.', 413);

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return galat('Permintaan tidak valid.', 400);
  }

  const untukKatalog = typeof body.katalog === 'string';
  const laju = await batasi(
    `${untukKatalog ? 'render-katalog' : 'render'}:${ipKlien(req)}`,
    untukKatalog ? MAKS_KATALOG_PER_MENIT : MAKS_RENDER_PER_MENIT,
    60
  );
  if (!laju.ok) return tolakLaju(laju.ulangiDetik);

  try {
    // 0) Katalog template: data contoh lengkap milik server (bukan data pengguna), tanpa watermark.
    if (typeof body.katalog === 'string') {
      if (!templateSah(body.katalog)) return galat('Template tidak dikenal.', 404);
      // Profil yang tidak dikenal diabaikan (dipakai contoh bawaan template), bukan dianggap galat.
      const profil = typeof body.profil === 'string' && (ID_PROFIL as string[]).includes(body.profil) ? body.profil : null;
      const kunciCache = `${body.katalog}|${profil ?? ''}`;
      let buf = CACHE_KATALOG.get(kunciCache);
      if (!buf) {
        buf = (await renderAman(contohKatalog(body.katalog, profil), false)).buffer;
        CACHE_KATALOG.set(kunciCache, buf);
      }
      return kirimPdf(buf, `katalog-${body.katalog}`, false);
    }

    // 1) Contoh untuk landing page: data preset milik server, tanpa watermark, tanpa data pengguna.
    if (body.sampel && typeof body.sampel.id === 'string') {
      const preset = ambilPreset(body.sampel.id);
      if (!preset) return galat('Contoh tidak ditemukan.', 404);
      const t = body.sampel.template;
      const template: TemplateId = templateSah(t) ? t : preset.data().template;
      const { buffer } = await renderAman({ ...preset.data(), template }, false);
      return kirimPdf(buffer, 'contoh-cv', false);
    }

    const cv = sanitasiCv(body.cv);
    if (!cv) return galat('Data CV tidak ada.', 400);
    const hak = verifikasiToken(typeof body.token === 'string' ? body.token : null);

    // 2) Surat lamaran: hanya Paket Siap Melamar ke atas.
    if (body.jenis === 'surat') {
      if (!hak && tokenKedaluwarsa(typeof body.token === 'string' ? body.token : null)) {
        return galat('Masa akses sudah berakhir.', 403);
      }
      if (!hak || (hak.p !== 'siap_melamar' && hak.p !== 'profesional')) {
        return galat('Surat lamaran termasuk Paket Siap Melamar.', 403);
      }
      const paragraf = Array.isArray(body.surat?.paragraf)
        ? (body.surat!.paragraf as unknown[])
            .filter((p): p is string => typeof p === 'string')
            .map((p) => p.slice(0, 1500))
            .filter((p) => p.trim())
            .slice(0, 20)
        : [];
      if (paragraf.length === 0) return galat('Isi surat kosong.', 400);
      const perusahaan = typeof body.surat?.perusahaan === 'string' ? body.surat.perusahaan.trim().slice(0, 120) : '';
      const buffer = await renderSuratPdf(
        {
          nama: cv.identitas.nama || 'Nama Anda',
          posisi: cv.identitas.posisi || 'Posisi yang dituju',
          kontak: [cv.identitas.telepon, cv.identitas.email].filter(Boolean).join('  |  '),
          paragraf,
          kepada: perusahaan ? `Bapak/Ibu HRD ${perusahaan}` : undefined,
        },
        false
      );
      return kirimPdf(buffer, namaBerkas(cv, 'surat-lamaran'), false);
    }

    // 3) CV: template FREE bersih tanpa token; STANDARD butuh token sah; PREMIUM butuh token paket Siap Melamar.
    //    Selain itu diberi watermark. Paket dibaca dari token yang ditandatangani server, bukan dari browser.
    const watermark = !bolehPakaiTemplate(infoTemplate(cv.template), hak?.p);
    const { buffer, fotoDilewati } = await renderAman(cv, watermark, body.pratinjau === true);
    // Bedakan token yang sah-tetapi-kedaluwarsa dari token palsu agar UI memberi pesan yang tepat.
    const aksesBerakhir = watermark && !hak && tokenKedaluwarsa(typeof body.token === 'string' ? body.token : null);
    return kirimPdf(buffer, namaBerkas(cv, 'cv'), watermark, fotoDilewati, aksesBerakhir);
  } catch (e) {
    console.error('[render] gagal membuat PDF:', e);
    // Rincian teknis hanya dikirim saat development, supaya penyebab gagal terlihat tanpa membuka terminal.
    const detail = process.env.NODE_ENV !== 'production' && e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 300) : undefined;
    return galat('Gagal membuat dokumen. Coba lagi.', 500, detail);
  }
}
