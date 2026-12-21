// Precios: al detal (los mismos de avicolanidus.com) y por mayor. Solo los cambia quien tiene permiso de editarlos.
import { useEffect, useState } from 'react'
import PromoTag, { PROMO_FONTS, PROMO_ICONS, PROMO_THEMES } from '@/components/PromoTag'
import { DEFAULT_PROMO, type Catalog, type Promo, type PromoFont, type PromoIcon, type PromoTheme } from '@/data/catalog'
import { parseDeal } from '@/data/promos'
import { RETAIL, WHOLESALE } from '@/site'
import { ApiError, saveCatalog } from '../api'
import { $m, EN_PAGINA, foto, MAYOR, nombreRef, ponerCatalogo, precioDetal, promoDe, traerCatalogo, useCatalogo } from './cuentas'
import { useDatos } from './datos'
import { Btn, Caja, Cam, Det, Elegir, Eti, Fila, G, Hub, Ic, Ini, Paso, Pesos, Sw, Tabs, Tri, useApp } from './piezas'

const DETAL = ['B', 'A', 'AA', 'EX', 'JU', 'CM', 'CG', 'PIC', 'CP']
/** Los de «Para mi negocio» que tienen disponible o agotado en la página. */
const EN_MAYOR: Record<string, string> = { B: 'b', A: 'a', AA: 'aa', 'SP.MAN': 'manchado', 'SP.CRI': 'semicriollo' }

/** Publica un cambio sobre lo último que hay en la página, para no pisar lo que otra persona cambió. */
function usePublicar() {
  const app = useApp()
  const [va, setVa] = useState(false)
  const [mal, setMal] = useState('')
  const publicar = async (cambia: (c: Catalog) => Catalog) => {
    setVa(true); setMal('')
    try {
      const c = cambia(await traerCatalogo())
      ponerCatalogo({ ...c, updatedAt: await saveCatalog(app.sesion, c) })
      return true
    } catch (e) { if (e instanceof ApiError && e.expired) app.salir(); else setMal(e instanceof ApiError ? e.message : 'No se pudo publicar. Revisa tu internet e inténtalo otra vez.'); return false } finally { setVa(false) }
  }
  return { va, mal, publicar }
}
const agota = (c: Catalog, k: string, si: boolean): Catalog => { const soldOut = { ...c.soldOut }; if (si) soldOut[k] = true; else delete soldOut[k]; return { ...c, soldOut } }

export function Precios({ mayor }: { mayor?: boolean }) {
  const { estado: s } = useDatos()
  const app = useApp(), cat = useCatalogo(), { va, mal, publicar } = usePublicar()
  const con = DETAL.filter((r) => precioDetal(r, cat, s)).length, pro = RETAIL.filter((p) => cat.promos[p.id]?.on && cat.promos[p.id].text).length
  return <Hub id="precios" titulo="Caja" esc={<><p className="con-p"><Ic n="web" /><span><b>Conectado con avicolanidus.com</b>Lo que cambies aquí cambia en la página</span></p><Tri c="vi" l={[{ n: con, t: 'Con precio' }, { n: pro, t: 'En promoción' }, { n: DETAL.length - con, t: 'Sin precio' }]} /></>}>
    {!app.puede('precios', 2) && <p className="solo ancho"><Ic n="lock" />Puedes mirar los precios. Para cambiarlos pide permiso a un administrador</p>}
    <Tabs l={['Al detal', 'Por mayor']} on={mayor ? 1 : 0} pon={(i) => app.ir(i ? '/precios/mayor' : '/precios', true)} />
    {!mayor ? <section className="gru ancho"><Caja>{DETAL.map((r) => { const p = precioDetal(r, cat, s), d = promoDe(r, cat, s), id = EN_PAGINA[r], pr = id ? cat.promos[id] : undefined; return <Fila key={r} item={r} t={nombreRef(r)} s={<>{pr?.on && pr.text && <Eti c="ye">{d ? `${d.qty} por ${$m(d.total)}` : pr.text}</Eti>}{!p ? <Eti c="al">Falta el precio</Eti> : !id ? <Eti>Solo en la tienda</Eti> : cat.soldOut['detal:' + id] ? <Eti c="al">Agotado en la página</Eti> : <Eti c="ok">Disponible</Eti>}</>} v={p ? $m(p) : ''} ir={`/precio/${r}`} /> })}</Caja></section>
      : <section className="gru ancho"><p className="nota">Estos son los generales. Los clientes con precios propios se cambian en su ficha.</p><Caja>{[...MAYOR, 'XJ'].map((k) => { const p = s.preciosMayor[k]; return <Fila key={k} item={k} t={nombreRef(k)} s={<>{p ? s.agotadoMayor[k] ? <Eti c="al">Agotado</Eti> : <Eti c="ok">Disponible</Eti> : <Eti c="al">Falta el precio</Eti>}{k === 'XJ' && <Eti c="ye">Solo autorizados</Eti>}</>} v={p ? $m(p) : ''} ir={`/preciomayor/${k}`} /> })}</Caja>
        <h3>Solo en la página, «Para mi negocio»</h3><Caja>{WHOLESALE.filter((w) => !Object.values(EN_MAYOR).includes(w.id)).map((w) => <Sw key={w.id} t={w.name} s={cat.soldOut['mayor:' + w.id] ? 'Agotado en la página' : 'Disponible en la página'} v={!cat.soldOut['mayor:' + w.id]} pon={(v) => { if (!app.puede('precios', 2)) app.aviso('No tienes permiso para cambiar precios'); else if (!va) void publicar((c) => agota(c, 'mayor:' + w.id, !v)).then((ok) => ok && app.aviso('Publicado')) }} />)}</Caja></section>}
    {mal && <p className="nota al ancho">{mal}</p>}
  </Hub>
}

export function Precio({ r = 'AA' }: { r?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo(), { va, mal, publicar } = usePublicar()
  const id = EN_PAGINA[r], prod = RETAIL.find((p) => p.id === id), neg = WHOLESALE.some((w) => w.id === id)
  const lee = (c: Catalog) => ({ p: precioDetal(r, c, s), hogar: !c.soldOut['detal:' + id], negocio: !c.soldOut['mayor:' + id], pr: { ...DEFAULT_PROMO, ...(id ? c.promos[id] : {}) } as Promo })
  const [f, setF] = useState(() => lee(cat))
  const [toco, setToco] = useState(false)
  // Siempre se parte de lo que está publicado en este momento.
  useEffect(() => { void traerCatalogo().then((c) => setF((x) => (toco ? x : lee(c)))).catch(() => {}) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const pon = (x: Partial<typeof f>) => { setToco(true); setF({ ...f, ...x }) }, prm = (x: Partial<Promo>) => pon({ pr: { ...f.pr, ...x } })
  const deal = f.pr.text ? parseDeal(f.pr.text, f.p) : null, sinTexto = f.pr.on && !f.pr.text.trim()
  const guardar = async () => {
    if (!id) { registrar('precios.detal', { precios: { [r]: f.p } }); app.aviso('Precio guardado'); return app.atras() }
    const ok = await publicar((c) => { let n: Catalog = { ...c, prices: { ...c.prices, [id]: f.p || null }, promos: { ...c.promos, [id]: { ...f.pr, text: f.pr.text.trim() } } }; n = agota(n, 'detal:' + id, !f.hogar); return neg ? agota(n, 'mayor:' + id, !f.negocio) : n })
    if (ok) { app.aviso('Precio publicado'); app.atras() }
  }
  const nombre = prod?.name ?? nombreRef(r)
  return <Paso t={nombre} sub="Al detal, cubeta de 30" pie={!app.puede('precios', 2) ? <p className="nota">Solo puedes mirar. Para cambiar precios pide permiso a un administrador.</p> : <>{mal && <p className="nota al">{mal}</p>}<Btn disabled={va || sinTexto || (!id && !f.p)} ir={() => void guardar()}>{va ? 'Publicando…' : sinTexto ? 'Escribe la promoción o apágala' : id ? 'Publicar en la página' : 'Guardar precio'}</Btn></>}>
    <label className="cam pla">Precio por cubeta<Pesos c="" v={f.p} pon={(p) => pon({ p })} que="Precio por cubeta" /></label>
    {!id ? <p className="nota ancho">Esta referencia no sale en la página: el precio es para la tienda y los domicilios.</p> : <>
      {!f.p && <p className="nota al ancho">Sin precio, la página muestra «Precio del día» y se confirma por WhatsApp.</p>}
      <G t="¿Hay para vender?"><Caja><Sw t="Para mi hogar" s={f.hogar ? 'Disponible en la página' : 'Agotado por el momento'} v={f.hogar} pon={(hogar) => pon({ hogar })} />{neg && <Sw t="Para mi negocio" s={f.negocio ? 'Disponible en la página' : 'Agotado por el momento'} v={f.negocio} pon={(negocio) => pon({ negocio })} />}</Caja></G>
      <div className="gru"><Caja><Sw t="Promoción" s={f.pr.on ? 'Se muestra en la página' : 'Apagada'} v={f.pr.on} pon={(on) => prm({ on })} /></Caja>{f.pr.on && <>
        <Cam t="Texto de la promoción" v={f.pr.text} pon={(text) => prm({ text })} ph="Ej. 2 cubetas x 32.000" />
        {f.pr.text && <p className={`nota ${deal ? 'ok' : ''}`}>{deal ? `Se cobra así: ${deal.qty} cubetas por ${$m(deal.total)}.` : 'Solo se muestra: con ese texto no cambia lo que se cobra.'}</p>}
        <Caja><Det a={<span className="t"><b>Cómo se ve la etiqueta</b><small>Color, letra e ícono</small></span>}>
          <Elegir t="Color" v={f.pr.theme} pon={(x) => prm({ theme: x as PromoTheme })} l={Object.entries(PROMO_THEMES).map(([k, x]): [string, string] => [k, x.label])} />
          <Elegir t="Letra" v={f.pr.font} pon={(x) => prm({ font: x as PromoFont })} l={Object.entries(PROMO_FONTS).map(([k, x]): [string, string] => [k, x.label])} />
          <Elegir t="Ícono" v={f.pr.icon} pon={(x) => prm({ icon: x as PromoIcon })} l={Object.entries(PROMO_ICONS)} />
          <Sw t="En mayúsculas" v={f.pr.upper} pon={(upper) => prm({ upper })} /><Sw t="Con brillo" v={f.pr.shine} pon={(shine) => prm({ shine })} />
        </Det></Caja>
      </>}</div>
      <G t="Así se ve en la página"><div className="vista"><img src={foto(r)} alt="" /><span><b>{nombre}</b><small>{prod?.size}, cubeta de 30</small>{f.pr.on && f.pr.text && <PromoTag promo={f.pr} size="sm" />}<strong>{!f.hogar ? 'Agotado' : f.p ? $m(f.p) : 'Precio del día'}</strong></span></div></G>
    </>}
  </Paso>
}

export function PrecioMayor({ r = 'AA' }: { r?: string }) {
  const { estado: s, registrar } = useDatos()
  const app = useApp(), cat = useCatalogo(), { va, mal, publicar } = usePublicar()
  const pag = EN_MAYOR[r]
  const [p, setP] = useState(s.preciosMayor[r] ?? 0)
  const [hay, setHay] = useState(pag ? !cat.soldOut['mayor:' + pag] : !s.agotadoMayor[r])
  const prop = Object.values(s.clientes).filter((c) => c.precios?.[r])
  const guardar = async () => {
    if (pag && hay === !!cat.soldOut['mayor:' + pag] && !(await publicar((c) => agota(c, 'mayor:' + pag, !hay)))) return
    registrar('precios.mayor', { precios: { [r]: p }, agotado: { [r]: !hay } }); app.aviso('Precio guardado'); app.atras()
  }
  return <Paso t={nombreRef(r)} sub="Por mayor, cubeta de 30" pie={!app.puede('precios', 2) ? <p className="nota">Solo puedes mirar. Para cambiar precios pide permiso a un administrador.</p> : <>{mal && <p className="nota al">{mal}</p>}<Btn disabled={va || !p} ir={() => void guardar()}>{va ? 'Guardando…' : 'Guardar precio'}</Btn></>}>
    <label className="cam pla">Precio por cubeta<Pesos c="" v={p} pon={setP} que="Precio por cubeta" /></label>
    <Caja><Sw t="Disponible" s={pag ? 'También en «Para mi negocio», en la página' : 'Aparece al vender por mayor'} v={hay} pon={setHay} /></Caja>
    {prop.length > 0 && <G c="ancho" t="Con precio propio"><Caja>{prop.map((c) => <Fila key={c.id} i={<Ini n={c.nombre} />} t={c.nombre} v={$m(c.precios![r])} ir={`/cliente/${c.id}`} />)}</Caja></G>}
  </Paso>
}
