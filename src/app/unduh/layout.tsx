import { ProviderKonfirmasi } from '@/components/Konfirmasi';

// Halaman unduh bersifat pribadi per pengguna: jangan diindeks mesin pencari.
export const metadata = {
  title: 'Unduh CV | CVSatSet',
  robots: { index: false, follow: false },
};

export default function UnduhLayout({ children }: { children: React.ReactNode }) {
  return <ProviderKonfirmasi>{children}</ProviderKonfirmasi>;
}
