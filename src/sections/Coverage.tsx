import { useState } from 'react'
import bodega720 from '@/assets/img/bodega-nidus-mosquera-720.webp'
import bodega1152 from '@/assets/img/bodega-nidus-mosquera-1152.webp'
import { Container, Eyebrow, H2 } from '@/components/ui'
import useOpenStatus from '@/components/useOpenStatus'
import { EggScale, IconArrow, IconBag, IconCheck, IconClock, IconHome, IconPin, IconWhatsApp } from '@/components/Icons'
import { SITE, ZONES, waLink } from '@/site'

type Kind = 'free' | 'mayor' | 'other'

// Posiciones aproximadas según coordenadas reales (mapa ilustrativo).
const PLACES: Record<string, { x: number; y: number; lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }> = {
  Madrid: { x: 98, y: 128, lx: -12, ly: -14, anchor: 'end' },
  Mosquera: { x: 171, y: 190, lx: 0, ly: 42, anchor: 'middle' },
  Funza: { x: 214, y: 160, lx: 14, ly: -14, anchor: 'start' },
  'Bogotá': { x: 500, y: 176, lx: 0, ly: 42, anchor: 'middle' },
}
const BASE = PLACES[SITE.address.locality] ?? PLACES.Mosquera

const OPTIONS: { name: string; kind: Kind }[] = [
  ...ZONES.free.map((name) => ({ name, kind: 'free' as const })),
  ...ZONES.wholesale.map((name) => ({ name, kind: 'mayor' as const })),
  { name: 'Otro municipio', kind: 'other' },
]

const STEPS = [
  { icon: IconBag, t: 'Elige', d: 'Tamaño y número de cubetas.' },
  { icon: IconWhatsApp, t: 'Envía', d: 'Tu pedido sale listo por WhatsApp.' },
  { icon: IconHome, t: 'Recibe', d: 'Te lo llevamos hasta la puerta.' },
]

export default function Coverage() {
  const [sel, setSel] = useState(OPTIONS[0].name)
  const status = useOpenStatus()
  const opt = OPTIONS.find((o) => o.name === sel)!

  return (
    <section id="cobertura" aria-labelledby="cobertura-titulo" className="scroll-mt-24 py-14 sm:py-20">
      <Container>
        <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
          <div>
            <Eyebrow>Domicilios</Eyebrow>
            <H2 id="cobertura-titulo">
              Domicilio gratis en <em className="italic text-terra">{ZONES.free.join(' y ')}</em>
            </H2>
          </div>
          <p className="max-w-sm text-[1.05rem] leading-relaxed text-bark text-pretty">
            Sin pedido mínimo, desde una cubeta. Para negocios, también llegamos a {ZONES.wholesale.join(' y ')}.
          </p>
        </div>

        {/* ── Mapa + consulta de zona ───────────────────────────────────── */}
        <div className="map-dark relative isolate overflow-hidden rounded-[2.4rem] text-cream-lt shadow-[0_50px_90px_-50px_rgba(26,21,16,0.8)]" data-reveal>
          <div aria-hidden="true" className="gold-line absolute inset-x-10 top-0" />
          <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
            <div className="relative flex flex-col p-5 sm:p-8">
              <p className="inline-flex w-fit items-center gap-2 rounded-full bg-cream-lt/[0.07] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-yolk-lt ring-1 ring-yolk-lt/20">
                <IconPin size={14} /> Despachamos desde {SITE.address.locality}
              </p>
              <div className="grid flex-1 place-items-center">
                <CoverageMap sel={sel} onPick={setSel} />
              </div>
              <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cream/75">
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-yolk-lt shadow-[0_0_0_4px_rgb(242_182_90/0.18)]" />
                  Domicilio gratis
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-cream-lt/70 shadow-[0_0_0_4px_rgb(250_247_242/0.1)]" />
                  Envíos al por mayor
                </li>
              </ul>
            </div>

            <div className="relative border-t border-cream-lt/10 p-5 sm:p-8 lg:border-l lg:border-t-0">
              <h3 className="font-display text-[1.7rem] font-semibold leading-tight">¿Dónde recibes tu pedido?</h3>
              <p className="mt-1 text-sm text-cream/70">Elige tu municipio y mira las condiciones.</p>

              <div role="radiogroup" aria-label="Municipio de entrega" className="mt-5 grid grid-cols-2 gap-2">
                {OPTIONS.map((o) => {
                  const on = o.name === sel
                  return (
                    <button
                      key={o.name}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setSel(o.name)}
                      className={`btn-press flex h-12 items-center justify-center gap-2 rounded-2xl px-3 text-[0.95rem] font-semibold transition-colors ${
                        o.kind === 'other' ? 'col-span-2' : ''
                      } ${on ? 'bg-cream-lt text-ink shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)]' : 'bg-cream-lt/[0.06] text-cream-lt ring-1 ring-cream-lt/10 hover:bg-cream-lt/[0.12]'}`}
                    >
                      {o.kind !== 'other' && (
                        <span className={`h-2 w-2 rounded-full ${o.kind === 'free' ? 'bg-yolk' : on ? 'bg-ink/60' : 'bg-cream-lt/60'}`} aria-hidden="true" />
                      )}
                      {o.name}
                    </button>
                  )
                })}
              </div>

              <ZoneResult key={opt.name} name={opt.name} kind={opt.kind} />

              <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cream/70">
                <span className="inline-flex items-center gap-2">
                  <IconClock size={16} className="text-yolk-lt" /> {SITE.hoursText}
                </span>
                {status && (
                  <span className={`inline-flex items-center gap-1.5 font-semibold ${status.open ? 'text-[#7fd9a4]' : 'text-yolk-lt'}`}>
                    {status.open && <span className="live-dot" aria-hidden="true" />}
                    {status.short}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* ── Pasos + bodega ───────────────────────────────────────────── */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-12">
          <div className="luxe-card rounded-[2rem] bg-cream-lt p-6 sm:p-8 lg:col-span-7" data-reveal>
            <h3 className="font-display text-[1.7rem] font-semibold text-ink">Pide en 3 pasos</h3>
            <p className="mt-1 text-sm text-bark">Sin registrarte, sin pagar por adelantado.</p>
            <ol className="relative mt-7 grid gap-6 sm:grid-cols-3 sm:gap-4">
              {/* hilo dorado que une los pasos */}
              <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-px bg-[linear-gradient(180deg,rgb(201_160_92/0.7),rgb(201_160_92/0.15))] sm:hidden" />
              <span aria-hidden="true" className="gold-line absolute left-[16%] right-[16%] top-6 hidden sm:block" />
              {STEPS.map((s, i) => (
                <li key={s.t} className="relative flex items-start gap-4 sm:flex-col sm:items-center sm:text-center">
                  <span className="seal relative grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-xl font-bold">
                    {i + 1}
                  </span>
                  <div>
                    <p className="flex items-center gap-2 font-display text-xl font-semibold text-ink sm:justify-center">
                      <s.icon size={18} className="text-terra" /> {s.t}
                    </p>
                    <p className="mt-0.5 text-sm text-bark">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <figure className="group relative isolate min-h-[300px] overflow-hidden rounded-[2rem] lg:col-span-5" data-reveal>
            <img
              src={bodega720}
              srcSet={`${bodega720} 720w, ${bodega1152} 1152w`}
              sizes="(min-width: 1024px) 500px, 92vw"
              width={1152}
              height={822}
              loading="lazy"
              decoding="async"
              alt="Bodega de Avícola Nidus en Mosquera con estantes llenos de cubetas de huevos"
              className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_35%,rgb(26_21_16/0.75))]" />
            <figcaption className="absolute inset-x-3 bottom-3 rounded-[1.4rem] bg-coal/45 p-4 text-cream-lt ring-1 ring-yolk-lt/20 backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-5">
              <p className="font-display text-xl font-semibold">Nuestra bodega en {SITE.address.locality}</p>
              <p className="mt-0.5 text-sm text-cream/80">Inventario constante, listo para despachar.</p>
              {SITE.googleMapsUrl && (
                <a
                  href={SITE.googleMapsUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-yolk-lt hover:text-cream-lt"
                >
                  <IconPin size={15} /> Ver en Google Maps <IconArrow size={15} />
                </a>
              )}
            </figcaption>
          </figure>
        </div>

        {/* ── Promesas ──────────────────────────────────────────────────── */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-4">
          <div className="relative isolate flex flex-col justify-between overflow-hidden rounded-[2rem] bg-terra p-6 text-cream-lt sm:p-7" data-reveal>
            <div aria-hidden="true" className="absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(242,182,90,0.45),transparent)]" />
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/70">Sin pedido mínimo</p>
            <p className="mt-4 flex items-end gap-3">
              <span className="gold-text font-display text-7xl font-semibold leading-[0.8]">1</span>
              <span className="pb-1 font-display text-2xl font-semibold leading-none">cubeta basta</span>
            </p>
            <p className="mt-3 text-sm text-cream/80">Te la llevamos gratis en {ZONES.free.join(' o ')}.</p>
          </div>

          <div className="luxe-card rounded-[2rem] bg-cream-lt p-6 sm:p-7" data-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terra">Clasificados por tamaño</p>
            <p className="mt-2 text-sm text-bark">Cada cubeta llega pareja, del tamaño que pediste.</p>
            <div className="mt-4 flex items-end justify-between gap-1">
              {(['B', 'A', 'AA', 'EX', 'Jumbo'] as const).map((l, i) => (
                <div key={l} className="flex flex-1 flex-col items-center">
                  <span className="egg-hover h-14 w-14">
                    <EggScale rank={(i + 1) as 1 | 2 | 3 | 4 | 5} />
                  </span>
                  <span className="text-xs font-semibold text-ink">{l}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative isolate flex flex-col justify-between overflow-hidden rounded-[2rem] bg-ink p-6 text-cream-lt sm:p-7" data-reveal>
            <div aria-hidden="true" className="absolute -bottom-20 -left-10 -z-10 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(212,137,10,0.3),transparent)]" />
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/70">Sin sorpresas</p>
            <p className="mt-4 font-display text-[1.9rem] font-semibold leading-[1.02]">
              Precio del día <em className="italic text-yolk-lt">por WhatsApp</em>
            </p>
            <p className="mt-3 text-sm text-cream/75">Te confirmamos el valor antes de despachar. Tú decides.</p>
          </div>
        </div>
      </Container>
    </section>
  )
}

// ─── Resultado de la consulta de zona ─────────────────────────────────────────

function ZoneResult({ name, kind }: { name: string; kind: Kind }) {
  const info = {
    free: {
      tag: 'Gratis',
      title: `Domicilio gratis en ${name}`,
      points: ['Sin pedido mínimo: desde 1 cubeta', 'Hasta la puerta de tu casa o negocio', 'Precio del día confirmado por WhatsApp'],
      cta: `Pedir en ${name}`,
      msg: `Hola Nidus, estoy en ${name} y quiero pedir huevos a domicilio. ¿Me ayudan con precio y disponibilidad?`,
    },
    mayor: {
      tag: 'Por mayor',
      title: `Envíos al por mayor a ${name}`,
      points: ['Para tiendas, restaurantes y distribuidores', 'Mínimo según la referencia, desde 5 cubetas', 'Fecha de entrega acordada contigo'],
      cta: `Cotizar para ${name}`,
      msg: `Hola Nidus, tengo un negocio en ${name} y quiero cotizar huevos al por mayor.`,
    },
    other: {
      tag: 'Consulta',
      title: 'Cuéntanos dónde estás',
      points: [
        `Hoy entregamos en ${[...ZONES.free, ...ZONES.wholesale].join(', ')}`,
        'Escríbenos y te contamos las opciones',
      ],
      cta: 'Preguntar por WhatsApp',
      msg: 'Hola Nidus, quiero pedir huevos pero no estoy en Mosquera ni Funza. ¿Qué opciones tienen?',
    },
  }[kind]

  return (
    <div className="fade-swap luxe-dark mt-4 rounded-[1.6rem] p-5" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-[1.35rem] font-semibold leading-tight">{info.title}</p>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-[0.1em] ${
            kind === 'free' ? 'seal' : 'bg-cream-lt/10 text-cream-lt ring-1 ring-cream-lt/15'
          }`}
        >
          {info.tag}
        </span>
      </div>
      <ul className="mt-3 grid gap-1.5 text-sm text-cream/80">
        {info.points.map((t) => (
          <li key={t} className="flex items-start gap-2">
            <IconCheck size={15} className="mt-0.5 shrink-0 text-yolk-lt" /> {t}
          </li>
        ))}
      </ul>
      <a
        href={waLink(info.msg)}
        target="_blank"
        rel="noopener"
        className="btn-press shine relative mt-4 inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-wa px-5 text-[0.95rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(18,140,72,0.9)] hover:brightness-110"
      >
        <IconWhatsApp size={19} /> {info.cta}
      </a>
      {kind === 'mayor' && (
        <a href="#mayoristas" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-yolk-lt hover:text-cream-lt">
          Ver referencias al por mayor <IconArrow size={15} />
        </a>
      )}
    </div>
  )
}

// ─── Mapa ilustrativo ────────────────────────────────────────────────────────

function CoverageMap({ sel, onPick }: { sel: string; onPick: (name: string) => void }) {
  const kindOf = (name: string) => (ZONES.free.includes(name) ? 'free' : 'mayor')
  const others = Object.keys(PLACES).filter((n) => PLACES[n] !== BASE)

  return (
    <svg viewBox="0 40 620 260" className="mt-3 h-auto w-full" role="img" aria-labelledby="mapa-titulo">
      <title id="mapa-titulo">
        {`Mapa de cobertura: domicilio gratis en ${ZONES.free.join(' y ')}; envíos al por mayor a ${ZONES.wholesale.join(' y ')}`}
      </title>
      <defs>
        <pattern id="map-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#FAF7F2" opacity="0.09" />
        </pattern>
        <radialGradient id="free-glow">
          <stop offset="0%" stopColor="#F2B65A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F2B65A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="route-gold" x1="0" x2="1">
          <stop offset="0%" stopColor="#F6D48F" />
          <stop offset="100%" stopColor="#D4890A" />
        </linearGradient>
      </defs>
      <rect y="40" width="620" height="250" fill="url(#map-dots)" />

      {/* Bogotá: mancha urbana */}
      <path
        d="M430 96c46-26 118-18 146 22s18 118-24 144-118 18-140-24-30-116 18-142z"
        fill="#FAF7F2"
        fillOpacity="0.045"
        stroke="#FAF7F2"
        strokeOpacity="0.14"
        strokeDasharray="3 6"
      />
      {/* Zona de domicilio gratis */}
      <ellipse cx="190" cy="176" rx="96" ry="68" fill="url(#free-glow)" />
      <ellipse cx="190" cy="176" rx="74" ry="50" fill="none" stroke="#F2B65A" strokeOpacity="0.35" strokeDasharray="2 6" />

      {/* Vías principales (tenues) */}
      <g stroke="#FAF7F2" strokeOpacity="0.08" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M171 190 C 260 198, 380 188, 470 178" />
        <path d="M214 160 C 300 148, 400 150, 470 166" />
        <path d="M98 128 C 125 150, 150 175, 171 190" />
        <path d="M171 190 L 214 160" />
      </g>

      {/* Rutas desde la bodega */}
      {others.map((name) => {
        const p = PLACES[name]
        const on = name === sel
        return (
          <path
            key={name}
            d={`M${BASE.x} ${BASE.y} Q ${(BASE.x + p.x) / 2} ${Math.min(BASE.y, p.y) - 46} ${p.x} ${p.y}`}
            fill="none"
            stroke={on ? 'url(#route-gold)' : kindOf(name) === 'free' ? '#F2B65A' : '#FAF7F2'}
            strokeOpacity={on ? 1 : 0.35}
            strokeWidth={on ? 3 : 2}
            strokeDasharray="6 6"
            strokeLinecap="round"
            className="route transition-all duration-500"
          />
        )
      })}

      {/* Puntos */}
      {Object.entries(PLACES).map(([name, p]) => {
        const base = p === BASE
        const on = name === sel
        const free = base || kindOf(name) === 'free'
        return (
          <g key={name} onClick={() => onPick(name)} className="cursor-pointer">
            {(base || on) && <circle cx={p.x} cy={p.y} r="20" fill={free ? '#F2B65A' : '#FAF7F2'} opacity="0.22" className="pulse" />}
            <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
            <circle
              key={on ? 'on' : 'off'}
              cx={p.x}
              cy={p.y}
              r={base ? 11 : on ? 9.5 : 7.5}
              fill={free ? (on || base ? '#F2B65A' : '#D4890A') : on ? '#FAF7F2' : '#9aa4b1'}
              stroke="#1a1510"
              strokeWidth="3"
              className={on ? 'pin-pop' : ''}
            />
            {base && (
              <path d={`M${p.x - 4} ${p.y + 1} l4 -4 4 4 v4 h-8z`} fill="#1a1510" />
            )}
            <text
              x={p.x + p.lx}
              y={p.y + p.ly}
              textAnchor={p.anchor}
              className={base ? 'text-[30px] sm:text-[18px]' : 'text-[27px] sm:text-[16px]'}
              fontWeight={on || base ? 700 : 500}
              fill={on ? '#F2B65A' : '#FAF7F2'}
              fillOpacity={on || base ? 1 : 0.75}
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
