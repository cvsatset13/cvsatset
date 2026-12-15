// Layout rute /uji-desain (khusus development). <html> dan <body> sudah disediakan root layout.
export const metadata = {
  title: 'Uji template (development) | CVSatSet',
  robots: { index: false, follow: false },
};

export default function UjiDesainLayout({ children }: { children: React.ReactNode }) {
  return children;
}
