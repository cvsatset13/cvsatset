// Analitik produk anonim: hanya nama peristiwa, tanpa isi CV atau data pribadi.
'use client';

export function catatEvent(nama: string) {
  if (typeof window === 'undefined') return;
  fetch('/api/event', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ nama }),
  }).catch(() => {
    // Analitik tidak boleh mengganggu pengalaman pengguna.
  });
}
