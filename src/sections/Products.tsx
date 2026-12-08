import { useState } from 'react'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { Stepper, plural, useCart } from '@/components/Cart'
import { EggScale, EggShape, IconCheck } from '@/components/Icons'
import { RETAIL, ZONES } from '@/site'

// Escenario interactivo: al elegir un tamaño, el huevo crece o se encoge.
export default function Products() {
  const [sel, setSel] = useState('aa')
  const { qty } = useCart()
  const p = RETAIL.find((x) => x.id === sel)!
  const inCart = qty('detal', p.id)

  const move = (dir: number) => {
    const i = RETAIL.findIndex((x) => x.id === sel)
    const next = RETAIL[(i + dir + RETAIL.length) % RETAIL.length]
    setSel(next.id)
    document.getElementById(`tab-${next.id}`)?.focus()
  }

  return (
    <section id="productos" aria-labelledby="productos-titulo" className="scroll-mt-24 py-14 sm:py-20">
      <Container>
        <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
          <div>
            <Eyebrow>Nuestros huevos · al detal</Eyebrow>
            <H2 id="productos-titulo">Elige el tamaño perfecto para tu mesa</H2>
          </div>
          <p className="max-w-sm text-[1.05rem] leading-relaxed text-bark text-pretty">
            Toca un tamaño para verlo, agrégalo a tu pedido y te lo llevamos gratis a {ZONES.free.join(' o ')}.
          </p>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-[2.2rem] bg-cream lg:grid-cols-[1.05fr_1fr]" data-reveal>
          {/* Escenario */}
          <div className="stage relative grid min-h-[270px] place-items-center overflow-hidden p-6 sm:min-h-[460px] sm:p-8">
            <span
              aria-hidden="true"
              key={`bg-${p.id}`}
              className="fade-swap pointer-events-none absolute inset-0 grid select-none place-items-center font-display text-[clamp(7rem,20vw,16rem)] font-black leading-none tracking-[-0.04em] text-terra/[0.08]"
            >
              {p.short}
            </span>

            <div className="relative -mt-4 h-48 w-48 sm:mt-0 sm:h-72 sm:w-72">
              <div className="egg-size h-full w-full" style={{ transform: `scale(${0.5 + p.sizeRank * 0.1})` }}>
                <div key={`${p.id}-${inCart}`} className="egg-pop h-full w-full">
                  <EggShape shell={p.shell} className="h-full w-full drop-shadow-[0_30px_30px_rgba(139,46,26,0.25)]" />
                </div>
              </div>
            </div>

            {/* Regla de tamaño */}
            <div className="absolute bottom-4 left-1/2 flex sm:bottom-6 -translate-x-1/2 items-end gap-2.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((r) => (
                <span
                  key={r}
                  className={`w-2 rounded-full transition-all duration-500 ${r <= p.sizeRank ? 'bg-terra' : 'bg-terra/15'}`}
                  style={{ height: 8 + r * 7 }}
                />
              ))}
            </div>

            {inCart > 0 && (
              <span className="absolute right-5 top-5 rounded-full bg-terra px-3 py-1.5 text-sm font-semibold text-cream-lt">
                {plural(inCart)} en tu pedido
              </span>
            )}
          </div>

          {/* Selector + detalle */}
          <div className="flex min-w-0 flex-col p-6 sm:p-10">
            <div
              role="tablist"
              aria-label="Tamaños de huevo"
              className="grid grid-cols-3 gap-2"
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') move(1)
                if (e.key === 'ArrowLeft') move(-1)
              }}
            >
              {RETAIL.map((x) => {
                const on = x.id === sel
                const q = qty('detal', x.id)
                return (
                  <button
                    key={x.id}
                    id={`tab-${x.id}`}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    aria-controls={`panel-${x.id}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setSel(x.id)}
                    className={`btn-press relative flex min-w-0 flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-center transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-left ${
                      on ? 'bg-ink text-cream-lt' : 'bg-cream-lt text-ink hover:bg-cream-dk'
                    }`}
                  >
                    <span className="h-9 w-9 shrink-0">
                      <EggScale rank={x.sizeRank} shell={x.shell} />
                    </span>
                    <span className="min-w-0 leading-tight">
                      <span className="block font-semibold">{x.short}</span>
                      <span className={`hidden truncate text-xs sm:block ${on ? 'text-cream/70' : 'text-bark'}`}>{x.size}</span>
                    </span>
                    {q > 0 && (
                      <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-yolk px-1 text-[0.68rem] font-bold text-coal">
                        {q}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {RETAIL.map((x) => (
              <div
                key={x.id}
                id={`panel-${x.id}`}
                role="tabpanel"
                aria-labelledby={`tab-${x.id}`}
                hidden={x.id !== sel}
                className="fade-swap mt-6 flex flex-1 flex-col sm:mt-8"
              >
                <div className="flex items-center gap-3">
                  <h3 className="font-display text-[2.2rem] font-semibold leading-none tracking-[-0.02em] text-ink">
                    {x.name}
                  </h3>
                  {x.badge && (
                    <span className="rounded-md bg-yolk/15 px-2.5 py-1 text-xs font-semibold text-[#8a5600]">{x.badge}</span>
                  )}
                </div>
                <p className="mt-2 text-sm font-medium text-terra">Tamaño {x.size.toLowerCase()} · Cubeta de 30 huevos</p>
                <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-bark">{x.desc}</p>

                <ul className="mt-5 grid gap-2 text-[0.95rem] text-ink">
                  {[`Domicilio gratis en ${ZONES.free.join(' y ')}`, 'Desde 1 cubeta, sin pedido mínimo', 'Precio del día confirmado por WhatsApp'].map(
                    (t) => (
                      <li key={t} className="flex items-center gap-2.5">
                        <IconCheck size={16} className="text-terra" /> {t}
                      </li>
                    ),
                  )}
                </ul>

                <div className="mt-auto pt-8 sm:max-w-xs">
                  <Stepper line="detal" product={x} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-bark" data-reveal>
          ¿Necesitas más de 5 cubetas para tu negocio?{' '}
          <a href="#mayoristas" className="font-semibold text-terra underline underline-offset-4">
            Mira las opciones al por mayor
          </a>
        </p>
      </Container>
    </section>
  )
}
