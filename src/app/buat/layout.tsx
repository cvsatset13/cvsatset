// Layout khusus rute /buat. Mengatur metadata dan memasang pembungkus toast + dialog konfirmasi untuk editor.
// <html> dan <body> sudah disediakan root layout (src/app/layout.tsx).
import { ProviderKonfirmasi } from '@/components/Konfirmasi';
import { ProviderToast } from '@/components/Toast';

export const metadata = {
  title: 'Buat CV | CVSatSet',
  description: 'Isi data CV langkah demi langkah dan lihat hasil A4-nya langsung. Tanpa akun.',
};

export default function BuatLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProviderToast>
      <ProviderKonfirmasi>{children}</ProviderKonfirmasi>
    </ProviderToast>
  );
}
