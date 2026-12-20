// Kontak publik CVSatSet (email dan WhatsApp). Satu sumber untuk halaman Kontak, Refund, Syarat, Privasi, FAQ, dan tombol WhatsApp di halaman bayar.
// Env NEXT_PUBLIC_KONTAK_EMAIL dan NEXT_PUBLIC_WA_ADMIN (dibaca saat build) menimpa nilai bawaan di bawah.
// Nilai bawaan sengaja ada supaya halaman hukum tidak pernah tampil tanpa kontak bila env lupa diisi di hosting.
export const KONTAK_EMAIL = (process.env.NEXT_PUBLIC_KONTAK_EMAIL || 'fazafastudio@gmail.com').trim();

// Format internasional tanpa tanda + (6285966189998 = 0859-6618-9998).
export const KONTAK_WA = (process.env.NEXT_PUBLIC_WA_ADMIN || '6285966189998').replace(/\D/g, '');
