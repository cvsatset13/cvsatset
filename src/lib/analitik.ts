// Analitik produk anonim: nama peristiwa dan label sumber kunjungan (utm), tanpa isi CV atau data pribadi.
'use client';

const KUNCI_SUMBER = 'cvsatset_sumber';
const UMUR_SUMBER_MS = 7 * 24 * 3600_000;

const rapikan = (v: string | null) => (v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);

// Sumber kunjungan dari tautan iklan/konten, mis. ?utm_source=tiktok&utm_campaign=video1 -> "tiktok/video1".
// Diingat 7 hari di perangkat agar peristiwa bayar dan unduh tetap terhubung ke sumbernya.
function sumberKunjungan(): string {
  try {
    const q = new URLSearchParams(window.location.search);
    const asal = rapikan(q.get('utm_source'));
    if (asal) {
      const kampanye = rapikan(q.get('utm_campaign'));
      const nilai = kampanye ? `${asal}/${kampanye}` : asal;
      localStorage.setItem(KUNCI_SUMBER, JSON.stringify({ nilai, waktu: Date.now() }));
      return nilai;
    }
    const simpan = JSON.parse(localStorage.getItem(KUNCI_SUMBER) || 'null');
    return simpan && Date.now() - simpan.waktu < UMUR_SUMBER_MS ? String(simpan.nilai) : '';
  } catch {
    return '';
  }
}

export function catatEvent(nama: string) {
  if (typeof window === 'undefined') return;
  fetch('/api/event', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ nama, sumber: sumberKunjungan() }),
  }).catch(() => {
    // Analitik tidak boleh mengganggu pengalaman pengguna.
  });
}
