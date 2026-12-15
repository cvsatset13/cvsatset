// Halaman pembayaran bersifat pribadi per pengguna: jangan diindeks mesin pencari.
export const metadata = {
  title: 'Pembayaran | CVSatSet',
  robots: { index: false, follow: false },
};

export default function BayarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
