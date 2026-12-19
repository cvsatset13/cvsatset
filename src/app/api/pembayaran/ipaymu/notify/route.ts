// Webhook iPaymu: pemberitahuan bahwa pembeli sudah membayar QRIS dinamis.
// Alur: baca badan mentah -> verifikasi X-Signature (kunci = VA) -> cocokkan referensi dan nominal dengan database ->
// ubahStatus('berhasil') secara idempoten. Pesanan TIDAK disetujui bila salah satu pemeriksaan gagal.
// Balasan: 400 untuk tanda tangan tidak sah; 503 bila database bermasalah (iPaymu akan mengulang callback);
// 200 untuk callback sah (diproses atau sengaja diabaikan, supaya iPaymu berhenti mengulang).
import { NextRequest, NextResponse } from 'next/server';
import { GalatToko, ambilPesanan, lingkunganIpaymu, ubahStatus } from '@/lib/toko';
import { idPesananDariReferensi, statusSukses } from '@/lib/ipaymu';
import { uraiCallback, verifikasiTandaTangan } from '@/lib/ipaymuCallback';
import { batasi, ipKlien, tolakLaju } from '@/lib/batasLaju';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BATAS_BADAN = 20_000; // callback asli hanya ~1-2 KB

function teks(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return '';
}

function diabaikan(sebab: string) {
  return NextResponse.json({ status: 'diabaikan', sebab });
}

export async function POST(req: NextRequest) {
  // Longgar: callback sah datang dari sedikit alamat iPaymu, dan penolakan palsu hanya memicu pengulangan.
  const laju = await batasi(`ipaymu-notify:${ipKlien(req)}`, 300, 60);
  if (!laju.ok) return tolakLaju(laju.ulangiDetik);

  const va = (process.env.IPAYMU_VA || '').trim();
  const lingkungan = lingkunganIpaymu();
  if (!va || !lingkungan) {
    return NextResponse.json({ error: 'iPaymu belum dikonfigurasi.' }, { status: 503 });
  }

  const panjang = Number(req.headers.get('content-length') || 0);
  if (panjang > BATAS_BADAN) return NextResponse.json({ error: 'Badan terlalu besar.' }, { status: 413 });
  const mentah = await req.text();
  if (mentah.length > BATAS_BADAN) return NextResponse.json({ error: 'Badan terlalu besar.' }, { status: 413 });

  const uraian = uraiCallback(mentah, req.headers.get('content-type') || '');
  if (!uraian) return NextResponse.json({ error: 'Badan callback tidak terbaca.' }, { status: 400 });
  const { data, format } = uraian;

  const tandaTangan = req.headers.get('x-signature') || teks(data.signature);
  const verifikasi = verifikasiTandaTangan(data, tandaTangan, va);
  if (!verifikasi.sah) {
    // Jangan catat nilai kunci. Badan mentah (terpotong) dicatat di semua lingkungan supaya format tanda tangan bisa
    // dibandingkan saat uji pertama; isinya data transaksi, bukan rahasia (kunci HMAC adalah VA, tidak ada di badan).
    console.error('[ipaymu-notify] tanda tangan tidak sah; format:', format, 'kunci:', Object.keys(data).sort().join(','), 'header x-signature:', tandaTangan ? `ada(${tandaTangan.length})` : 'kosong', 'lingkungan:', lingkungan);
    console.error('[ipaymu-notify] badan mentah:', mentah.slice(0, 1500));
    return NextResponse.json({ error: 'Invalid Signature' }, { status: 400 });
  }
  console.log('[ipaymu-notify] tanda tangan sah; format:', format, 'varian:', verifikasi.varian);

  // Callback sandbox tidak boleh menyetujui pesanan di production (dan sebaliknya tidak memindahkan uang nyata).
  const dariSandbox = teks(data.is_sandbox).toLowerCase() === 'true';
  if (lingkungan === 'production' && dariSandbox) {
    console.error('[ipaymu-notify] callback sandbox diterima di production; diabaikan');
    return diabaikan('sandbox');
  }

  const referensi = teks(data.reference_id) || teks(data.referenceId);
  const kode = idPesananDariReferensi(referensi);
  if (!kode) {
    console.error('[ipaymu-notify] referensi tidak dikenali:', referensi.slice(0, 60));
    return diabaikan('referensi');
  }

  // Hanya pembayaran sukses (1) atau sukses belum settle (6) yang diproses; status lain (menunggu, kedaluwarsa) tidak
  // mengubah pesanan. Kedaluwarsa pesanan ditentukan waktu, dan percobaan QR lain bisa saja masih hidup.
  const statusKode = Number(teks(data.status_code) || teks(data.transaction_status_code));
  if (!Number.isFinite(statusKode) || !statusSukses(statusKode)) {
    console.log('[ipaymu-notify] status bukan sukses:', teks(data.status_code), 'pesanan', kode.idPesanan);
    return diabaikan('status');
  }

  try {
    const pesanan = await ambilPesanan(kode.idPesanan);
    if (!pesanan) {
      console.error('[ipaymu-notify] pesanan tidak ditemukan:', kode.idPesanan);
      return diabaikan('pesanan');
    }
    if (pesanan.penyedia !== 'ipaymu') {
      console.error('[ipaymu-notify] pesanan bukan jalur iPaymu:', pesanan.id, pesanan.penyedia);
      return diabaikan('penyedia');
    }

    // Nominal dari database (harga paket, ditentukan server) harus sama dengan yang dibayar.
    const nominal = Number(teks(data.amount));
    if (!Number.isFinite(nominal) || nominal !== pesanan.jumlah) {
      console.error('[ipaymu-notify] NOMINAL TIDAK COCOK pesanan', pesanan.id, 'dibayar', teks(data.amount), 'seharusnya', pesanan.jumlah);
      return diabaikan('nominal');
    }

    const baru = await ubahStatus(pesanan.id, 'berhasil', ['menunggu', 'kedaluwarsa']);
    if (baru?.status !== 'berhasil') {
      // Sudah dibayar tetapi pesanan berstatus lain (mis. gagal atau dibatalkan): perlu ditangani admin.
      console.error('[ipaymu-notify] DIBAYAR tetapi status pesanan', pesanan.id, 'adalah', baru?.status, 'trx', teks(data.trx_id));
    } else {
      console.log(
        '[ipaymu-notify] pesanan berhasil:', pesanan.id,
        'percobaan', kode.percobaan, 'trx', teks(data.trx_id),
        'fee', teks(data.fee), 'paid_off', teks(data.paid_off), 'channel', teks(data.channel)
      );
    }
    return NextResponse.json({ status: 'OK' });
  } catch (e) {
    if (e instanceof GalatToko) {
      // Database bermasalah: balas non-200 agar iPaymu mengulang callback.
      return NextResponse.json({ error: 'Penyimpanan bermasalah.' }, { status: 503 });
    }
    console.error('[ipaymu-notify] galat tak terduga:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan di server.' }, { status: 500 });
  }
}
