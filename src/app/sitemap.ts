import type { MetadataRoute } from 'next';

// Hanya halaman publik yang layak diindeks. Tanpa NEXT_PUBLIC_SITE_URL sitemap dikosongkan,
// karena URL absolut yang salah domain lebih merugikan daripada tidak ada sitemap.
export default function sitemap(): MetadataRoute.Sitemap {
  const situs = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
  if (!situs) return [];
  const sekarang = new Date();
  return ['/', '/buat', '/paket', '/faq', '/refund', '/syarat', '/kontak', '/privasi'].map((jalur) => ({
    url: `${situs}${jalur === '/' ? '' : jalur}`,
    lastModified: sekarang,
  }));
}
