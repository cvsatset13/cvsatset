// Ilustrasi hero bersifat statis. Tetap sebagai server component agar tidak
// menambah JavaScript/hidrasi pada bagian pertama yang dilihat pengunjung.
export default function IlustrasiMerek({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto aspect-[5/4] w-full max-w-md ${className}`}>
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="ilus-biru" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#2b9bff" />
            <stop offset="1" stopColor="#0145f0" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="165" r="150" fill="#e8f1ff" />
        <g>
          <g transform="rotate(4 285 135)">
            <rect x="222" y="42" width="130" height="172" rx="14" fill="#ffffff" stroke="#c9defd" strokeWidth="2" />
            <circle cx="252" cy="80" r="17" fill="#c9defd" />
            <circle cx="252" cy="74" r="6.5" fill="#0a66f5" />
            <path d="M240 91q0-10 12-10t12 10z" fill="#0a66f5" />
            <path d="M280 72h52M280 89h34M242 121h88M242 141h88M242 161h66M242 181h46" stroke="#7fb7fe" strokeWidth="8" strokeLinecap="round" />
          </g>
          <circle cx="340" cy="208" r="42" fill="url(#ilus-biru)" />
          <path d="m320 209 14 14 27-28" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/maskot.webp"
        alt=""
        width={722}
        height={868}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute bottom-0 left-0 h-[94%] w-auto"
      />
    </div>
  );
}
