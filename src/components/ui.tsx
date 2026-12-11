// Piezas de interfaz compartidas por las secciones.
import { useEffect, type ReactNode } from 'react'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>
}

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`mb-4 flex items-center gap-3 font-brand text-[0.74rem] font-semibold uppercase tracking-[0.22em] ${light ? 'text-yolk-lt' : 'text-terra'}`}>
      <span className={`h-px w-8 ${light ? 'bg-yolk-lt' : 'bg-terra'}`} aria-hidden="true" />
      {children}
    </p>
  )
}

export function H2({ id, children, light = false, className = '' }: { id?: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <h2
      id={id}
      className={`font-display text-[clamp(2.3rem,5vw,3.9rem)] font-semibold leading-[1] tracking-[-0.015em] text-balance ${
        light ? 'text-cream-lt' : 'text-ink'
      } ${className}`}
    >
      {children}
    </h2>
  )
}

// Luz suave que sigue al cursor sobre los bloques con la clase .spot
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    const on = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('.spot') as HTMLElement | null
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', on, { passive: true })
    return () => document.removeEventListener('pointermove', on)
  }, [])
}

// Anima la entrada de los elementos con data-reveal al hacer scroll.
// Sin JavaScript todo se ve normal (la clase .js se agrega en index.html).
export function useRevealOnScroll() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }),
      // empieza un poco antes de que se vea, para que al bajar ya esté ahí
      { threshold: 0, rootMargin: '0px 0px 160px 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}
