import type { Metadata, Viewport } from 'next';
import { Open_Sans } from 'next/font/google';
import './globals.css';

const openSans = Open_Sans({
  subsets: ['latin'],
  variable: '--font-open-sans',
  display: 'swap',
});

const JUDUL = 'CV SatSet: Bikin CV Profesional Tanpa Bingung Harus Menulis Apa';
const URAIAN = 'Buat CV langsung dari HP. Pilih posisi pekerjaan, gunakan contoh yang tersedia, isi data, dan lihat hasilnya secara langsung.';

// Nilai NEXT_PUBLIC_SITE_URL yang salah ketik (tanpa https://, ada spasi atau tanda kutip) tidak boleh menggagalkan build.
function alamatSitus(): URL | undefined {
  const s = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();
  if (!s) return undefined;
  try {
    return new URL(s);
  } catch {
    console.error('[layout] NEXT_PUBLIC_SITE_URL bukan URL valid, metadataBase dilewati:', JSON.stringify(s));
    return undefined;
  }
}

export const metadata: Metadata = {
  // Isi NEXT_PUBLIC_SITE_URL di produksi agar gambar pratinjau tautan (WhatsApp, dll.) memakai domain yang benar.
  metadataBase: alamatSitus(),
  title: JUDUL,
  description: URAIAN,
  applicationName: 'CVSatSet',
  icons: {
    icon: [
      { url: '/merek/ikon.svg', type: 'image/svg+xml' },
      { url: '/brand/ikon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/brand/apple-icon.png',
  },
  openGraph: { title: JUDUL, description: URAIAN, locale: 'id_ID', type: 'website', images: [{ url: '/brand/og.png', width: 1200, height: 630 }] },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a66f5',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={openSans.variable}>
      <body>{children}</body>
    </html>
  );
}
