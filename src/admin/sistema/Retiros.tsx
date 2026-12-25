// Retirar dinero de la caja (ganancias, banco…) y el registro de quién lo sacó y cuándo.
// No es un gasto: baja lo que debe haber en la caja, pero no suma en los gastos del negocio.
import { useState } from 'react'
import { useAnular, useDesdeElPrimero } from './compartidas'
import { $m, diaC, hora, may, mesSolo } from './cuentas'
import { useDatos } from './datos'
import { diaDe, enCaja, hoy, mesDe, nombreDe, todosRetiros, turnoAbierto, type Retiro } from './motor'
import { Btn, Caja, Cam, Det, Eti, G, Ic, Listo, Monto, Nada, Ops, Paso, Suma, Tile, Tot, useApp } from './piezas'

/** Un retiro: por qué, quién y a qué hora. Los anulados se siguen viendo, con quién los anuló. */
export function RetiroFila({ x, dia }: { x: Retiro; dia?: boolean }) {
  const { estado: s } = useDatos(), app = useApp(), anular = useAnular()
  return <Det anulado={!!x.anulado} a={<><Tile n="manocoins" /><span className="t"><b>{x.motivo}</b><small>{dia ? `${may(diaC(x.dia))}, ` : ''}{hora(x.en)}, {nombreDe(s, x.por)}</small></span><span className="v">{$m(x.valor)}</span></>}>
    {x.nota && <p className="gris">{x.nota}</p>}
    {x.hecho && <p className="gris">Se hizo sin internet el {diaC(diaDe(x.hecho))} a las {hora(x.hecho)}.</p>}
    <Eti>{x.alCerrar ? 'Al contar y cerrar' : x.turno ? 'Con la caja abierta' : 'Con la caja cerrada'}</Eti>
    {x.anulado ? <><Eti c="al">Anulado</Eti><p className="gris">Lo anuló {nombreDe(s, x.anulado.por)} el {diaC(diaDe(x.anulado.en))} a las {hora(x.anulado.en)}.</p></>
      : !x.alCerrar && app.puede('caja', 2) && <button type="button" className="enl2" onClick={() => app.confirmar({ q: '¿Anular este retiro?', s: 'El dinero vuelve a contar en la caja. Queda guardado quién lo anuló.', si: 'Sí, anular', aviso: 'Retiro anulado', hacer: () => anular(x.id) })}>Anular</button>}
  </Det>
}

const MOTIVOS = [['chart', 'Ganancias'], ['bank', 'Llevar al banco'], ['lock', 'Guardar aparte'], ['cash', 'Otro']] as const

export function Retirar({ p }: { p?: string }) {
  const { estado: s, email, registrar, deshacer } = useDatos()
  const app = useApp()
  const [valor, setValor] = useState(0)
  const [mot, setMot] = useState('')
  const [otro, setOtro] = useState('')
  const [nota, setNota] = useState('')
  const [hecho, setHecho] = useState<{ cid: string; valor: number; motivo: string; en: number } | null>(null)
  const hay = enCaja(s), pasa = valor > hay, motivo = mot === 'Otro' ? otro.trim() : mot
  useDesdeElPrimero((p === '2' && !valor) || (p === 'ok' && !hecho), '/retirar')
  if (p === 'ok' && hecho) return <Listo t="Retiro guardado" s={`${hecho.motivo}, ${$m(hecho.valor)}`} pie={<><Btn ir="/caja">Listo</Btn><Btn c="dos" ir="/retiros">Ver todos los retiros</Btn></>} deshacer={() => { deshacer(hecho.cid); app.ir('/caja'); app.aviso('Listo, se deshizo') }}>
    <Suma l={[['Lo retiró', nombreDe(s, email)], ['Cuándo', `Hoy, ${hora(hecho.en)}`]]} r={['Queda en la caja', $m(hay)]} />
  </Listo>
  const guardar = () => {
    const en = Date.now(), cid = registrar('caja.retirar', { fecha: hoy(), valor, motivo, nota: nota.trim() || undefined, hecho: en })
    setHecho({ cid, valor, motivo, en }); setValor(0); setMot(''); setOtro(''); setNota(''); app.ir('/retirar/ok', true)
  }
  const aviso = pasa && <p className="nota al">Según la app, en la caja {hay > 0 ? `solo hay ${$m(hay)}` : 'no hay dinero'}. Revisa antes de seguir.</p>
  if (p === '2') return <Paso t="¿Para qué es?" sub={`Retiras ${$m(valor)}`} n={2} de={2} pie={<>{aviso}<Btn disabled={!motivo || pasa} ir={guardar}>Retirar {$m(valor)}</Btn><p className="chi">Queda a tu nombre, con el día y la hora</p></>}>
    <div className="ancho"><Ops l={MOTIVOS.map(([i, t]) => ({ id: t, t, i: <Ic n={i} tono="dinero" /> }))} v={mot} pon={setMot} /></div>
    {mot === 'Otro' && <Cam c="ancho" t="¿Para qué?" v={otro} pon={setOtro} ph="Escribe el motivo" />}
    <Cam c="ancho" t="Nota (opcional)" v={nota} pon={setNota} ph="Ej. se lo llevó David" />
    <p className="nota ancho">Se resta de lo que debe haber en la caja. No suma en los gastos: si compraste algo, anótalo como gasto.</p>
  </Paso>
  return <Paso t="Retirar dinero" sub={turnoAbierto(s) ? 'Sale del efectivo de la caja' : 'La caja está cerrada: sale de lo que quedó'} n={1} de={2} pie={<>{aviso || <Tot a="Quedan en la caja" b={$m(hay - valor)} />}<Btn disabled={!valor || pasa} ir="/retirar/2">Seguir</Btn></>}>
    <Monto v={valor} pon={setValor} />
  </Paso>
}

/** Todos los retiros, mes por mes. */
export function Retiros() {
  const { estado: s } = useDatos()
  const [ver, setVer] = useState(60)
  const l = todosRetiros(s), v = l.slice(0, ver), meses = [...new Set(v.map((x) => mesDe(x.dia)))]
  const total = (m: string) => l.filter((x) => !x.anulado && mesDe(x.dia) === m).reduce((a, x) => a + x.valor, 0), este = mesDe(hoy())
  return <Paso t="Retiros" sub="Quién sacó dinero de la caja y cuándo" pie={<><Tot a={`En ${mesSolo(este)}`} b={$m(total(este))} /><Btn ir="/retirar">Retirar dinero</Btn></>}>
    {meses.map((m) => <G key={m} c="ancho" t={`${may(mesSolo(m))}${m.slice(0, 4) !== este.slice(0, 4) ? ` de ${m.slice(0, 4)}` : ''}, ${$m(total(m))}`}><Caja>{v.filter((x) => mesDe(x.dia) === m).map((x) => <RetiroFila key={x.id} x={x} dia />)}</Caja></G>)}
    {!l.length && <div className="ancho"><Caja><Nada>Todavía nadie ha retirado dinero.</Nada></Caja></div>}
    {l.length > ver && <button type="button" className="mini cen" onClick={() => setVer(ver + 100)}>Ver más</button>}
  </Paso>
}
