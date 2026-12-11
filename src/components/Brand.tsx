// Logo de Nidus: gallina dentro del huevo (trazo) + nombre «NIDUS°».
// Trazado a partir del manual de marca (borgoña #6B0F1A sobre crema #F7F2E8).

export const BRAND = { burgundy: '#6B0F1A', cream: '#F7F2E8' }

export function LogoMark({ size = 40, color = BRAND.burgundy, className = '' }: { size?: number; color?: string; className?: string }) {
  return (
    <svg
      width={size * (420 / 580)}
      height={size}
      viewBox="335 420 420 580"
      fill="none"
      stroke={color}
      strokeWidth="24"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M636 577C700 632 739 708 739 782C739 902 655 985 545 985C435 985 351 902 351 782C351 652 440 549 545 549C584 549 612 555 640 566" />
      <path d="M501 521L488 446C526 438 553 458 568 500L585 433C621 452 641 482 641 513C682 521 709 541 723 568L630 583" />
      <circle cx="570" cy="605" r="18" fill={color} stroke="none" />
      <path d="M641 600C614 640 596 682 604 708C612 738 652 737 656 706C660 682 650 645 646 618" />
      <path d="M379 719C482 712 530 762 573 815C612 862 650 885 690 898" />
      <path d="M361 736C410 822 480 868 548 870C630 872 692 822 719 736" />
    </svg>
  )
}

/** Nombre con el grado de la marca: NIDUS° */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-brand font-semibold tracking-[0.04em] ${className}`}>
      NIDUS<span className="relative -top-[0.55em] ml-[0.04em] text-[0.5em] font-medium">°</span>
    </span>
  )
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={40} color={light ? BRAND.cream : BRAND.burgundy} />
      <span className={`flex flex-col leading-none ${light ? 'text-cream-lt' : 'text-terra'}`}>
        <Wordmark className="text-[1.45rem]" />
        <span className={`mt-1 font-brand text-[0.6rem] font-semibold tracking-[0.42em] ${light ? 'text-cream/70' : 'text-terra/70'}`}>
          MOSQUERA
        </span>
      </span>
    </span>
  )
}
