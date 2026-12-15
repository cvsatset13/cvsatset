// Panel admin: jangan diindeks mesin pencari. Sengaja tidak dicantumkan di robots.txt agar alamatnya tidak diumumkan.
export const metadata = {
  title: 'Panel Admin | CVSatSet',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
