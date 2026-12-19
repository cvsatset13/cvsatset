// Panel admin: lihat pesanan (GET), setujui/tolak pembayaran manual, dan cek ulang pembayaran iPaymu (POST).
// Autentikasi memakai kata sandi dari environment (header x-admin-password).
import { NextRequest, NextResponse } from 'next/server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { GalatToko, ambilPesanan, daftarPesanan, penyediaAktif, ubahStatus, StatusPesanan } from '@/lib/toko';
import { GalatIpaymu, KodeGalatIpaymu, cekTransaksi, idPesananDariReferensi } from '@/lib/ipaymu';
import { periksaKonfigurasi } from '@/lib/konfigurasiBayar';
import { batasi, ipKlien, sisaBlokir, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function sandiBenar(masukan: string | null): boolean {
  const benar = process.env.ADMIN_PASSWORD || '';
  if (benar.length < 8 || !masukan) return false;
  // Bandingkan hash agar panjang selalu sama dan waktu perbandingan konstan.
  const a = createHash('sha256').update(masukan).digest();
  const b = createHash('sha256').update(benar).digest();
  return timingSafeEqual(a, b);
}

async function tolakAkses() {
  // Perlambat tebakan sandi berulang.
  await new Promise((r) => setTimeout(r, 700));
  return NextResponse.json({ error: 'Kata sandi salah atau panel belum dikonfigurasi (ADMIN_PASSWORD minimal 8 karakter).' }, { status: 401 });
}

// Batas percobaan: 8 sandi salah per 15 menit per IP, lalu diblokir sementara (sandi benar pun ditolak selama blokir).
const MAKS_GAGAL = 8;
const JENDELA_GAGAL = 900;

async function periksaAdmin(req: NextRequest): Promise<NextResponse | null> {
  const ip = ipKlien(req);
  const sisa = await sisaBlokir(`admin-gagal:${ip}`, MAKS_GAGAL);
  if (sisa > 0) return tolakLaju(sisa, 'Terlalu banyak percobaan sandi. Coba lagi beberapa menit lagi.');
  if (sandiBenar(req.headers.get('x-admin-password'))) return null;
  await batasi(`admin-gagal:${ip}`, MAKS_GAGAL, JENDELA_GAGAL);
  return tolakAkses();
}

// Pesan untuk admin (bukan pembeli): kode galat iPaymu diterjemahkan menjadi langkah yang bisa dilakukan.
function pesanGalatIpaymu(kode: string): string {
  switch (kode as KodeGalatIpaymu) {
    case 'ip_domain':
      return 'iPaymu menolak: IP server atau domain belum terdaftar (Invalid IP / Invalid Domain). Daftarkan di my.ipaymu.com/ip dan /domain, atau arahkan IPAYMU_BASE_URL ke relay ber-IP tetap.';
    case 'tanda_tangan':
      return 'iPaymu menolak tanda tangan. Periksa IPAYMU_VA dan IPAYMU_API_KEY (kredensial sandbox dan production berbeda) serta IPAYMU_ENV.';
    case 'jaringan':
      return 'iPaymu tidak terjangkau dari server. Coba lagi sebentar lagi.';
    case 'konfigurasi':
      return 'iPaymu belum dikonfigurasi di server (IPAYMU_VA, IPAYMU_API_KEY, IPAYMU_ENV).';
    default:
      return 'iPaymu menolak atau membalas tidak terduga. Lihat log server untuk rinciannya.';
  }
}

// Jaring pengaman bila webhook terlewat: tanyakan status ke API iPaymu untuk SEMUA transaksi QR pesanan ini
// (QR sekarang dan QR sebelumnya, karena pembeli bisa saja membayar QR lama), lalu setujui bila ada yang sukses.
async function cekUlangIpaymu(id: string): Promise<NextResponse> {
  const pesanan = await ambilPesanan(id);
  if (!pesanan) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
  if (pesanan.penyedia !== 'ipaymu') return NextResponse.json({ error: 'Pesanan ini bukan jalur iPaymu.' }, { status: 400 });
  if (pesanan.status === 'berhasil') {
    return NextResponse.json({ id: pesanan.id, status: pesanan.status, ringkasan: 'Pesanan sudah berstatus berhasil.' });
  }

  const daftarTrx = [...new Set([...(pesanan.info_bayar?.riwayat ?? []), ...(pesanan.ref_gateway ? [pesanan.ref_gateway] : [])])];
  if (daftarTrx.length === 0) {
    return NextResponse.json({ error: 'Pesanan ini belum punya transaksi iPaymu (QR belum pernah berhasil dibuat).' }, { status: 400 });
  }

  const hasil = await Promise.allSettled(daftarTrx.map((t) => cekTransaksi(t)));
  const status = hasil.flatMap((h) => (h.status === 'fulfilled' ? [h.value] : []));
  if (status.length === 0) {
    const gagal = hasil.find((h): h is PromiseRejectedResult => h.status === 'rejected');
    const kode = gagal?.reason instanceof GalatIpaymu ? gagal.reason.kode : 'tak_dikenal';
    return NextResponse.json({ error: pesanGalatIpaymu(kode), sebab: kode }, { status: 502 });
  }

  const dibayar = status.find((s) => s.sukses);
  if (!dibayar) {
    return NextResponse.json({
      id: pesanan.id,
      status: pesanan.status,
      ringkasan: `Belum ada pembayaran di iPaymu (${status.length} transaksi dicek, kode status: ${status.map((s) => s.status).join(', ')}).`,
    });
  }

  // Transaksi yang dilaporkan sukses harus milik pesanan ini dan bernominal sama dengan database.
  const ref = dibayar.referensi ? idPesananDariReferensi(dibayar.referensi) : null;
  if (ref && ref.idPesanan !== pesanan.id) {
    console.error('[admin] cek ulang: referensi transaksi tidak cocok', pesanan.id, dibayar.transaksiId);
    return NextResponse.json({ error: 'Referensi transaksi di iPaymu tidak cocok dengan pesanan ini. Periksa manual di dashboard iPaymu.' }, { status: 409 });
  }
  // iPaymu harus melaporkan nominal transaksi yang valid (bilangan bulat positif). Tanpa nominal, jangan setujui.
  if (!Number.isInteger(dibayar.jumlah) || dibayar.jumlah <= 0) {
    console.error('[admin] cek ulang: iPaymu tidak mengirim nominal transaksi', pesanan.id, dibayar.transaksiId);
    return NextResponse.json({ error: 'iPaymu tidak mengirim nominal transaksi. Periksa manual di dashboard iPaymu.' }, { status: 409 });
  }
  if (dibayar.jumlah !== pesanan.jumlah) {
    console.error('[admin] cek ulang: nominal tidak cocok', pesanan.id, 'iPaymu', dibayar.jumlah, 'database', pesanan.jumlah);
    return NextResponse.json({ error: 'Nominal di iPaymu berbeda dari pesanan. Periksa manual di dashboard iPaymu.' }, { status: 409 });
  }

  const baru = await ubahStatus(pesanan.id, 'berhasil' as StatusPesanan, ['menunggu', 'kedaluwarsa']);
  console.log('[admin] cek ulang iPaymu:', pesanan.id, 'trx', dibayar.transaksiId, 'fee', dibayar.biaya, 'status akhir', baru?.status);
  return NextResponse.json({
    id: pesanan.id,
    status: baru?.status ?? pesanan.status,
    ringkasan:
      baru?.status === 'berhasil'
        ? 'Pembayaran ditemukan di iPaymu. Pesanan disetujui.'
        : `Pembayaran ditemukan di iPaymu, tetapi status pesanan tetap ${baru?.status ?? pesanan.status}. Periksa manual.`,
  });
}

export async function GET(req: NextRequest) {
  const ditolak = await periksaAdmin(req);
  if (ditolak) return ditolak;
  // Laporan kesiapan dihitung lebih dulu agar tetap tampil walau penyimpanan transaksi bermasalah.
  const konfigurasi = await periksaKonfigurasi(req.nextUrl.origin);
  try {
    const daftar = await daftarPesanan();
    // Isi QR dan riwayat transaksi tidak perlu sampai ke browser admin.
    const aman = daftar.map(({ info_bayar: _infoBayar, ...sisa }) => sisa);
    return NextResponse.json({ penyedia: penyediaAktif(), konfigurasi, pesanan: aman });
  } catch (e) {
    if (e instanceof GalatToko) {
      return NextResponse.json({
        penyedia: penyediaAktif(),
        konfigurasi,
        pesanan: [],
        peringatan: 'Daftar pesanan tidak bisa dimuat karena penyimpanan transaksi bermasalah. Periksa SUPABASE_URL, kunci service role, dan apakah supabase/skema.sql sudah dijalankan.',
      });
    }
    throw e;
  }
}

export async function POST(req: NextRequest) {
  const ditolak = await periksaAdmin(req);
  if (ditolak) return ditolak;
  let body: { id?: string; aksi?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const aksi = body.aksi;
  if (aksi !== 'setujui' && aksi !== 'tolak' && aksi !== 'cek-ulang') {
    return NextResponse.json({ error: 'Aksi tidak dikenal.' }, { status: 400 });
  }
  try {
    if (aksi === 'cek-ulang') return await cekUlangIpaymu(body.id || '');
    // Persetujuan idempoten: pesanan yang sudah berhasil tidak berubah lagi, dan pesanan berhasil tidak bisa ditolak.
    const p =
      aksi === 'setujui'
        ? await ubahStatus(body.id || '', 'berhasil' as StatusPesanan, ['menunggu', 'kedaluwarsa'])
        : await ubahStatus(body.id || '', 'gagal' as StatusPesanan, ['menunggu']);
    if (!p) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    return NextResponse.json({ id: p.id, status: p.status });
  } catch (e) {
    if (e instanceof GalatToko) return NextResponse.json({ error: 'Penyimpanan transaksi bermasalah.' }, { status: 503 });
    throw e;
  }
}
