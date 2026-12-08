// Logo de Nidus: gallina dentro del círculo (trazo) + nombre.

export function LogoMark({ size = 40, color = '#8B2E1A' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size * 1.1}
      viewBox="0 0 100 110"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="50" cy="67" r="36" strokeWidth="5.5" />
      <path d="M14 82C26 64 40 84 50 67C60 50 74 70 86 56" strokeWidth="5.5" />
      <path d="M56 30C56 21 64 16 72 20C80 24 82 33 79 40C77 47 68 51 61 47C54 43 52 39 56 30Z" strokeWidth="5.5" />
      <path d="M57 26C55 16 60 11 62 18C64 11 68 13 67 22" strokeWidth="4.5" />
      <circle cx="72" cy="28" r="3.2" fill={color} stroke="none" />
      <path d="M80 34L89 37L80 41" strokeWidth="4.5" />
      <path d="M77 44C83 51 77 58 72 55" strokeWidth="4.5" />
    </svg>
  )
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={34} color={light ? '#FAF7F2' : '#8B2E1A'} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.35rem] font-black tracking-[-0.01em]">
          <span className={light ? 'text-cream-lt' : 'text-ink'}>N</span>
          <span className={light ? 'text-cream-lt' : 'text-terra'}>IDUS</span>
        </span>
        <span className={`mt-1 text-[0.62rem] font-medium uppercase tracking-[0.22em] ${light ? 'text-cream/70' : 'text-bark'}`}>
          Avícola · Mosquera
        </span>
      </span>
    </span>
  )
}
