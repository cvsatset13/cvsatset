// Layout khusus rute /buat. Hanya mengatur metadata; <html> dan <body> sudah disediakan root layout (src/app/layout.tsx).
export const metadata = {
  title: 'Buat CV | CVSatSet',
  description: 'Isi data CV langkah demi langkah dan lihat hasil A4-nya langsung. Tanpa akun.',
};

export default function BuatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
