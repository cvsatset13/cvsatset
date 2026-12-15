import type { MetadataRoute } from 'next';

// Isi NEXT_PUBLIC_SITE_URL di produksi (mis. https://cvsatset.com) supaya robots.txt menunjuk ke sitemap yang benar.
// Halaman pribadi (/admin, /bayar, /unduh) ditangani lewat meta noindex di layout masing-masing,
// bukan lewat robots.txt, karena halaman yang diblokir robots.txt tidak akan dibaca meta noindex-nya.
export default function robots(): MetadataRoute.Robots {
  const situs = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    ...(situs ? { sitemap: `${situs}/sitemap.xml` } : {}),
  };
}
