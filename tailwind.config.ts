import type { Config } from 'tailwindcss';

/**
 * Warna diambil dari CVSatSet Brand Asset Board: navy #011b53, biru #117cfd, biru muda #7fb7fe / #c9defd, ungu #6e50fb.
 * `brand` sedikit lebih gelap dari biru board agar teks putih di atasnya tetap terbaca (kontras 4,5:1).
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#011b53',
          50: '#f1f4fb',
          100: '#dfe8f8',
          200: '#bccbea',
          300: '#8ea4d2',
          400: '#5e79b3',
          500: '#3d5893',
          600: '#284178',
          700: '#173067',
          800: '#0a255f',
          900: '#011b53',
          950: '#001138',
        },
        brand: {
          DEFAULT: '#0a66f5',
          dark: '#0147c9',
          soft: '#eaf2ff',
          50: '#eaf2ff',
          100: '#c9defd',
          300: '#7fb7fe',
          500: '#117cfd',
          700: '#0147c9',
        },
        aksen: { DEFAULT: '#6e50fb', muda: '#ab91fd' },
        kertas: '#f6f9fe',
        tinta: '#0f172a',
        redup: '#5b6678',
        peringatan: '#b45309',
      },
      fontFamily: {
        sans: ['var(--font-open-sans)', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
