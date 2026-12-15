import { useId } from 'react';
import { bentukLogo, type NadaLogo, type VarianLogo } from '@/lib/merek';

interface Props {
  varian?: VarianLogo;
  nada?: NadaLogo;
  // Atur ukuran lewat tinggi, mis. "h-8"; lebarnya mengikuti.
  className?: string;
}

export default function Logo({ varian = 'mendatar', nada = 'warna', className = 'h-8' }: Props) {
  // Id gradien harus unik per logo, kalau tidak gradien bisa hilang saat logo pertama disembunyikan.
  const id = `logo${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { viewBox, isi } = bentukLogo(varian, nada, id);
  return <svg viewBox={viewBox} role="img" aria-label="CVSatSet" className={`w-auto ${className}`} dangerouslySetInnerHTML={{ __html: isi }} />;
}
