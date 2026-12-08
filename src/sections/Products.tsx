import { useEffect, useState } from 'react'
import { Container, Eyebrow, H2 } from '@/components/ui'
import { plural, useCart } from '@/components/Cart'
import { trayFor } from '@/components/trays'
import { EggScale, EggShape, IconBag, IconCheck, IconMinus, IconPlus, IconWhatsApp } from '@/components/Icons'
import { RETAIL, ZONES, waLink, type Product } from '@/site'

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
            <H2 id="productos-titulo">
              Elige el tamaño perfecto <em className="italic text-terra">para tu mesa</em>
            </H2>
          </div>
          <p className="max-w-sm text-[1.05rem] leading-relaxed text-bark text-pretty">
            Toca un tamaño para verlo, agrégalo a tu pedido y te lo llevamos gratis a {ZONES.free.join(' o ')}.
          </p>
        </div>

        <div className="luxe-card grid grid-cols-1 overflow-hidden rounded-[2.2rem] bg-cream-lt lg:grid-cols-[1.05fr_1fr]" data-reveal>
          {/* Escenario */}
          <div className="stage relative grid min-h-[270px] place-items-center overflow-hidden p-6 sm:min-h-[460px] sm:p-8">
            <span
              aria-hidden="true"
              key={`bg-${p.id}`}
              className="fade-swap pointer-events-none absolute inset-0 grid select-none place-items-center font-display text-[clamp(7rem,20vw,16rem)] font-black leading-none tracking-[-0.04em] text-terra/[0.08]"
            >
              {p.short}
            </span>

            <div className="relative -mt-7 h-48 w-48 sm:-mt-10 sm:h-72 sm:w-72">
              <div className="egg-size h-full w-full" style={{ transform: `scale(${0.5 + p.sizeRank * 0.1})` }}>
                {/* sombra sobre el pedestal */}
                <span className="absolute -bottom-[2%] left-1/2 h-[10%] w-[62%] -translate-x-1/2 rounded-[50%] bg-coal/30 blur-lg" />
                <div key={`${p.id}-${inCart}`} className="egg-pop relative h-full w-full">
                  <EggShape
                    shell={p.shell}
                    className="h-full w-full drop-shadow-[0_14px_14px_rgba(26,21,16,0.22)]"
                  />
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
              <span className="seal absolute right-5 top-5 rounded-full px-3 py-1.5 text-sm font-bold">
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
                      on ? 'bg-ink text-cream-lt shadow-[0_10px_22px_-12px_rgba(26,21,16,0.7)]' : 'bg-cream text-ink ring-1 ring-[rgb(201_160_92/0.25)] hover:bg-cream-dk'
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
                    <span className="seal rounded-full px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em]">{x.badge}</span>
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

                <BuyBox p={x} />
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

// ─── Caja de compra: cantidad, unidades y botones ────────────────────────────

const PRESETS = [1, 2, 3, 5]

function BuyBox({ p }: { p: Product }) {
  const { add, qty, setOpen } = useCart()
  const [n, setN] = useState(1)
  const inCart = qty('detal', p.id)
  useEffect(() => setN(1), [p.id])

  return (
    <div className="mt-auto pt-7">
      <div className="rounded-[1.6rem] bg-cream p-4 ring-1 ring-[rgb(201_160_92/0.3)] sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-terra">Cantidad</span>
          <span className="text-xs text-bark">Cubeta de 30 huevos</span>
        </div>

        <div role="radiogroup" aria-label="Cubetas" className="mt-3 grid grid-cols-4 gap-2">
          {PRESETS.map((c) => {
            const on = n === c
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setN(c)}
                className={`btn-press flex flex-col items-center rounded-2xl py-2 transition-all ${
                  on ? 'bg-ink text-cream-lt shadow-[0_10px_22px_-12px_rgba(26,21,16,0.8)] ring-1 ring-yolk-lt/40' : 'bg-cream-lt text-ink ring-1 ring-terra/10 hover:ring-terra/30'
                }`}
              >
                <span className="font-display text-xl font-semibold leading-none">{c}</span>
                <span className={`mt-1 text-[0.65rem] font-medium ${on ? 'text-yolk-lt' : 'text-bark'}`}>{c * 30} und</span>
              </button>
            )
          })}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-12 shrink-0 items-center rounded-full bg-cream-lt ring-1 ring-terra/15">
            <button
              type="button"
              onClick={() => setN((v) => Math.max(1, v - 1))}
              disabled={n <= 1}
              className="btn-press grid h-full w-11 place-items-center rounded-full text-terra hover:bg-terra/10 disabled:opacity-30"
              aria-label="Una cubeta menos"
            >
              <IconMinus size={17} />
            </button>
            <span className="w-9 text-center font-display text-xl font-semibold tabular-nums text-ink" aria-live="polite">
              {n}
            </span>
            <button
              type="button"
              onClick={() => setN((v) => Math.min(99, v + 1))}
              className="btn-press grid h-full w-11 place-items-center rounded-full text-terra hover:bg-terra/10"
              aria-label="Una cubeta más"
            >
              <IconPlus size={17} />
            </button>
          </div>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="vitrine hidden h-11 w-14 shrink-0 place-items-center overflow-hidden rounded-xl min-[400px]:grid">
              <img src={trayFor(p)} alt="" width={800} height={440} loading="lazy" className="w-[94%]" />
            </span>
            <span className="min-w-0 leading-tight">
              <strong className="block text-sm font-semibold text-ink">{plural(n)}</strong>
              <span className="text-xs text-bark">= {(n * 30).toLocaleString('es-CO')} huevos {p.short}</span>
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => add('detal', p, n)}
        className="btn-press shine relative mt-3 inline-flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-terra px-6 text-[1.02rem] font-semibold text-cream-lt shadow-[0_18px_34px_-16px_rgba(139,46,26,0.85)] hover:bg-terra-br"
      >
        <IconBag size={19} /> Agregar {plural(n)} al carrito
      </button>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
        {inCart > 0 ? (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 font-semibold text-terra hover:underline">
            <IconCheck size={15} /> {plural(inCart)} en tu carrito · Ver carrito
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-bark">
            <IconCheck size={15} className="text-wa" /> No pagas nada ahora
          </span>
        )}
        <a
          href={waLink(`Hola Nidus, quiero pedir ${plural(n)} de ${p.name} (${n * 30} huevos) a domicilio. ¿Me confirman precio y disponibilidad?`)}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1.5 font-semibold text-wa hover:underline"
        >
          <IconWhatsApp size={16} /> Pedir directo
        </a>
      </div>
    </div>
  )
}
