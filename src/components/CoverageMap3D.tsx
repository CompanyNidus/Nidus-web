// Mapa 3D real de la zona de entregas: imagen satelital, relieve del terreno
// (la sabana y los cerros orientales de Bogotá), vías principales y los límites
// reales de cada municipio. Se carga solo cuando la sección está cerca de verse;
// mientras tanto se muestra una foto del mismo mapa.
//
// Fuentes libres (no necesitan clave):
//  · Satélite: Sentinel-2 cloudless 2016 de EOX (CC BY 4.0)
//  · Relieve: AWS Terrain Tiles (Mapzen)
//  · Vías: OpenFreeMap (datos de OpenStreetMap)
//  · Límites: OpenStreetMap (src/data/municipios.json)
import { useEffect, useRef, useState } from 'react'
import type { Map as MLMap, Marker } from 'maplibre-gl'
import municipios from '@/data/municipios.json'
// Fotos del mapa ya armado (vista «Todos»). Si cambian la vista, los colores o los
// marcadores, hay que volver a tomarlas.
import fotoMovil from '@/assets/img/mapa-nidus-movil.webp'
import fotoEscritorio from '@/assets/img/mapa-nidus-escritorio.webp'
import { SITE } from '@/site'

export type Kind = 'detal' | 'mayor'
export const PLACES: { name: string; kind: Kind; at: [number, number] }[] = [
  // Etiqueta dentro de cada municipio (separadas de la bodega para que no se tapen)
  { name: 'Mosquera', kind: 'detal', at: [-74.245, 4.665] },
  { name: 'Funza', kind: 'detal', at: [-74.18, 4.752] },
  { name: 'Madrid', kind: 'mayor', at: [-74.262, 4.745] },
  { name: 'Bogotá', kind: 'mayor', at: [-74.145, 4.69] },
]
export const ALL = 'Todos'

type Bounds = [[number, number], [number, number]]
const boundsOf = (names: string[]): Bounds => {
  let w = 180, s = 90, e = -180, n = -90
  for (const f of municipios.features) {
    if (!names.includes(f.properties.name)) continue
    for (const [x, y] of f.geometry.coordinates[0]) {
      w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y)
    }
  }
  return [[w, s], [e, n]]
}

// Vista general orientada como Google Maps: norte arriba (Madrid al noroccidente,
// Bogotá al oriente), con una inclinación suave para que se note el relieve.
const overview = (narrow: boolean) => ({
  center: (narrow ? [-74.203, 4.716] : [-74.19, 4.712]) as [number, number],
  zoom: narrow ? 10.0 : 10.95,
  bearing: 0,
  pitch: narrow ? 38 : 45,
})

const GOLD = '#E2C48C'
const WINE = '#C2283F'

export default function CoverageMap3D({ sel, onSel }: { sel: string; onSel: (name: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<MLMap | null>(null)
  const markers = useRef<Record<string, Marker>>({})
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const onSelRef = useRef(onSel)
  onSelRef.current = onSel

  // Carga diferida: solo cuando el mapa está por aparecer en pantalla.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect()
          setState('loading')
        }
      },
      { rootMargin: '700px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (state !== 'loading' || !box.current) return
    let cancelled = false
    ;(async () => {
      try {
        const [ml, worker] = await Promise.all([
          import('maplibre-gl'),
          // El worker se sirve como archivo propio (Vite cambia la ruta que MapLibre espera).
          import('maplibre-gl/dist/maplibre-gl-worker.mjs?url').then((w) => w.default as string),
          import('maplibre-gl/dist/maplibre-gl.css'),
        ])
        if (cancelled || !box.current) return
        ml.setWorkerUrl(worker)
        const narrow = box.current.clientWidth < 640

        // En celular: menos píxeles que dibujar, menos imágenes que bajar y sin la
        // capa de sombras. El relieve 3D se mantiene.
        const sombras = !narrow

        const m = new ml.Map({
          container: box.current,
          pixelRatio: Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2),
          fadeDuration: 0,
          refreshExpiredTiles: false,
          style: {
            version: 8,
            sources: {
              sat: {
                type: 'raster',
                tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
                tileSize: 256,
                maxzoom: narrow ? 12 : 13,
                attribution:
                  '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> de EOX (datos Copernicus 2016)',
              },
              dem: {
                type: 'raster-dem',
                tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
                encoding: 'terrarium',
                tileSize: 256,
                maxzoom: narrow ? 10 : 12,
                attribution: 'Relieve: Mapzen / AWS',
              },
              ...(sombras && {
                shade: {
                  type: 'raster-dem' as const,
                  tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
                  encoding: 'terrarium' as const,
                  tileSize: 256,
                  maxzoom: 12,
                },
              }),
              omt: {
                type: 'vector',
                url: 'https://tiles.openfreemap.org/planet',
                attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © OpenStreetMap',
              },
              muni: { type: 'geojson', data: municipios as never, promoteId: 'name' },
            },
            layers: [
              { id: 'bg', type: 'background', paint: { 'background-color': '#3a3a2c' } },
              {
                id: 'sat',
                type: 'raster',
                source: 'sat',
                paint: { 'raster-saturation': -0.08, 'raster-contrast': 0.12, 'raster-brightness-max': 0.96, 'raster-fade-duration': 0 },
              },
              ...(sombras
                ? [
                    {
                      id: 'relieve',
                      type: 'hillshade' as const,
                      source: 'shade',
                      paint: {
                        'hillshade-exaggeration': 0.4,
                        'hillshade-shadow-color': 'rgba(28,10,12,0.55)',
                        'hillshade-highlight-color': 'rgba(255,240,215,0.25)',
                        'hillshade-accent-color': 'rgba(28,10,12,0.2)',
                      },
                    },
                  ]
                : []),
              {
                id: 'vias',
                type: 'line',
                source: 'omt',
                'source-layer': 'transportation',
                filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': 'rgba(255,241,218,0.6)',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.5, 12, 1.6, 14, 3],
                },
              },
              {
                id: 'muni-relleno',
                type: 'fill',
                source: 'muni',
                paint: {
                  'fill-color': ['match', ['get', 'kind'], 'detal', GOLD, WINE],
                  'fill-opacity': [
                    'case',
                    ['boolean', ['feature-state', 'sel'], false],
                    0.16,
                    ['match', ['get', 'kind'], 'detal', 0.22, 0.12],
                  ],
                },
              },
              {
                id: 'muni-brillo',
                type: 'line',
                source: 'muni',
                paint: {
                  'line-color': ['match', ['get', 'kind'], 'detal', '#F6E3B8', '#FF9AAA'],
                  'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 14, 7],
                  'line-blur': 7,
                  'line-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], 0.85, 0.35],
                },
              },
              {
                id: 'muni-borde-detal',
                type: 'line',
                source: 'muni',
                filter: ['==', ['get', 'kind'], 'detal'],
                paint: {
                  'line-color': '#FBEBC8',
                  'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3.2, 1.8],
                },
              },
              {
                id: 'muni-borde-mayor',
                type: 'line',
                source: 'muni',
                filter: ['==', ['get', 'kind'], 'mayor'],
                paint: {
                  'line-color': '#FFE4E8',
                  'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3, 1.6],
                  'line-dasharray': [2, 1.4],
                },
              },
              {
                // El municipio elegido «se levanta» sobre el terreno.
                id: 'muni-elevado',
                type: 'fill-extrusion',
                source: 'muni',
                filter: ['==', ['get', 'name'], ''],
                paint: {
                  'fill-extrusion-color': ['match', ['get', 'kind'], 'detal', GOLD, WINE],
                  'fill-extrusion-height': 320,
                  'fill-extrusion-base': 0,
                  'fill-extrusion-opacity': 0.22,
                },
              },
            ],
            terrain: { source: 'dem', exaggeration: 1.6 },
            sky: {
              'sky-color': '#86acd3',
              'horizon-color': '#f1e4cd',
              'fog-color': '#eadcc4',
              'fog-ground-blend': 0.55,
              'horizon-fog-blend': 0.6,
              'sky-horizon-blend': 0.65,
              'atmosphere-blend': 0.7,
            },
          },
          ...overview(narrow),
          maxPitch: 78,
          minZoom: 8.5,
          maxZoom: 14,
          cooperativeGestures: true,
          attributionControl: { compact: true },
          locale: {
            'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda del mouse para acercar el mapa',
            'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda del mouse para acercar el mapa',
            'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
            'NavigationControl.ZoomIn': 'Acercar',
            'NavigationControl.ZoomOut': 'Alejar',
            'NavigationControl.ResetBearing': 'Orientar al norte',
          },
        })
        map.current = m
        m.addControl(new ml.NavigationControl({ visualizePitch: true, showZoom: !narrow }), 'top-right')

        // Etiquetas de los municipios
        for (const p of PLACES) {
          const el = document.createElement('button')
          el.type = 'button'
          el.className = `map-pin map-pin--${p.kind}`
          el.setAttribute('aria-label', `Ver ${p.name} en el mapa`)
          el.innerHTML = `<span class="map-pin__dot"></span><span class="map-pin__name">${p.name}</span><span class="map-pin__tag">${
            p.kind === 'detal' ? 'Detal y mayor' : 'Solo mayor'
          }</span>`
          el.addEventListener('click', (e) => {
            e.stopPropagation()
            onSelRef.current(p.name)
          })
          markers.current[p.name] = new ml.Marker({ element: el, anchor: 'bottom' }).setLngLat(p.at).addTo(m)
        }
        // Bodega de Nidus: pin grande con el logo de la marca y un halo que late.
        if (SITE.geo) {
          const el = document.createElement('div')
          el.className = 'map-home'
          el.title = `Punto físico Nidus · ${SITE.address.locality}`
          el.setAttribute('role', 'img')
          el.setAttribute('aria-label', `Punto físico de Nidus en ${SITE.address.locality}`)
          el.innerHTML = `<span class="map-home__pin"><svg viewBox="335 420 420 580" fill="none" stroke="#F7F2E8" stroke-width="34" aria-hidden="true"><path d="M636 577C700 632 739 708 739 782C739 902 655 985 545 985C435 985 351 902 351 782C351 652 440 549 545 549C584 549 612 555 640 566"/><path d="M501 521L488 446C526 438 553 458 568 500L585 433C621 452 641 482 641 513C682 521 709 541 723 568L630 583"/><path d="M641 600C614 640 596 682 604 708C612 738 652 737 656 706C660 682 650 645 646 618"/><path d="M379 719C482 712 530 762 573 815C612 862 650 885 690 898"/><path d="M361 736C410 822 480 868 548 870C630 872 692 822 719 736"/><circle cx="570" cy="605" r="26" fill="#F7F2E8" stroke="none"/></svg></span><span class="map-home__name">NIDUS<sup>°</sup></span><span class="map-home__tag">Punto físico</span><span class="map-home__stem"></span><span class="map-home__ground"><i></i><i></i></span>`
          new ml.Marker({ element: el, anchor: 'bottom' }).setLngLat([SITE.geo.lng, SITE.geo.lat]).addTo(m)
        }

        // Tocar un municipio en el mapa también lo elige
        m.on('click', 'muni-relleno', (e) => {
          const name = e.features?.[0]?.properties?.name
          if (name) onSelRef.current(String(name))
        })
        m.on('mouseenter', 'muni-relleno', () => (m.getCanvas().style.cursor = 'pointer'))
        m.on('mouseleave', 'muni-relleno', () => (m.getCanvas().style.cursor = ''))

        m.once('load', () => {
          if (cancelled) return
          setState('ready')
          // La atribución arranca cerrada (se abre con la «i»).
          box.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')
        })
        m.on('error', (e) => console.warn('[mapa]', e?.error?.message ?? e))
      } catch (err) {
        console.warn('[mapa] no se pudo cargar', err)
        if (!cancelled) setState('error')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [state === 'loading'])

  // Al cambiar el municipio elegido: resaltarlo y volar hasta él.
  useEffect(() => {
    const m = map.current
    if (!m || state !== 'ready') return
    for (const p of PLACES) {
      m.setFeatureState({ source: 'muni', id: p.name }, { sel: p.name === sel })
      markers.current[p.name]?.getElement().classList.toggle('is-on', p.name === sel)
    }
    m.setFilter('muni-elevado', ['==', ['get', 'name'], sel === ALL ? '' : sel])
    const narrow = (box.current?.clientWidth ?? 800) < 640
    if (sel === ALL) return void m.flyTo({ ...overview(narrow), duration: 1900, essential: true })
    const [[w, s], [e, n]] = boundsOf([sel])
    const big = sel === 'Bogotá'
    m.flyTo({
      center: [(w + e) / 2, (s + n) / 2],
      zoom: (big ? 10.35 : 11.55) + (narrow ? -0.25 : 0.2),
      pitch: 50,
      bearing: 0,
      // deja el municipio por encima de la tarjeta informativa
      offset: narrow ? [0, -60] : [-150, 0],
      duration: 1900,
      essential: true,
    })
  }, [sel, state])

  useEffect(() => () => map.current?.remove(), [])

  return (
    <div className="absolute inset-0">
      {/* MapLibre pone position: relative al contenedor: por eso alto y ancho explícitos */}
      <div ref={box} className="h-full w-full" />
      {/* Foto del mapa: se ve al instante mientras el mapa 3D carga por detrás */}
      <div
        aria-hidden={state === 'ready'}
        className={`pointer-events-none absolute inset-0 z-[5] bg-coal transition-opacity duration-500 ${state === 'ready' ? 'opacity-0' : 'opacity-100'}`}
      >
        <picture>
          <source media="(max-width: 639px)" srcSet={fotoMovil} />
          <img
            src={fotoEscritorio}
            alt="Mapa de la zona de domicilios de Nidus: Mosquera, Funza, Madrid y Bogotá"
            width={1176}
            height={520}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </picture>
        {state === 'loading' && (
          <span className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-coal/75 px-3 py-1.5 text-[0.68rem] font-semibold text-yolk-lt">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-yolk-lt/25 border-t-yolk-lt" />
            Activando 3D
          </span>
        )}
        {state === 'error' && (
          <p className="absolute inset-x-6 top-1/2 mx-auto max-w-[18rem] -translate-y-1/2 rounded-2xl bg-coal/85 p-3 text-center text-sm text-cream">
            No pudimos cargar el mapa 3D. Entregamos en Mosquera, Funza, Madrid y Bogotá.
          </p>
        )}
      </div>
    </div>
  )
}
