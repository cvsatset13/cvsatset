import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CVSatSet',
    short_name: 'CVSatSet',
    description: 'Buat CV profesional, lebih cepat.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6f9fe',
    theme_color: '#0a66f5',
    icons: [
      { src: '/merek/ikon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/brand/ikon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/ikon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/brand/ikon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
