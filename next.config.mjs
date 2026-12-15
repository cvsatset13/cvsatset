// CSP default-nya Report-Only: pelanggaran hanya muncul di console browser dan tidak memblokir apa pun.
// Setelah dites (editor, preview PDF, unduh PDF/JPEG, katalog template, halaman bayar, admin) dan console bersih,
// set CSP_ENFORCE=true di .env.local / environment hosting agar CSP ditegakkan (tanpa mengubah kode lagi).
// 'unsafe-inline' dibutuhkan skrip hidrasi Next.js.
// 'unsafe-eval' HANYA dipasang di development (hot reload Next.js membutuhkannya). Di build produksi sudah dihapus;
// sebagai gantinya dipasang 'wasm-unsafe-eval' karena pdf.js dapat memuat dekoder WebAssembly.
// Bila preview PDF rusak di build produksi dan console menunjukkan pelanggaran script-src, kembalikan 'unsafe-eval' di sini.
const isDev = process.env.NODE_ENV !== 'production';
const cspEnforce = process.env.CSP_ENFORCE === 'true';
const CSP = [
  "default-src 'self'",
  isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Sembunyikan header "X-Powered-By: Next.js".
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    // react-pdf harus dimuat sebagai paket eksternal di route handler server.
    serverComponentsExternalPackages: ['@react-pdf/renderer'],
  },
  webpack: (config) => {
    // pdf.js mencoba memuat modul "canvas" opsional (khusus Node); tidak dipakai di browser.
    config.resolve.alias.canvas = false;
    return config;
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Tahan clickjacking (terutama /admin). SAMEORIGIN, bukan DENY, karena halaman uji-desain (dev) membingkai PDF dari situs sendiri.
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Hanya berlaku lewat HTTPS; diabaikan browser di http://localhost. Tanpa includeSubDomains/preload agar aman.
          { key: 'Strict-Transport-Security', value: 'max-age=15552000' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          {
            key: cspEnforce ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only',
            value: CSP,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
