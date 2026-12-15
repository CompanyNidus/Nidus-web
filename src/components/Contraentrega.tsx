// Distintivo «Pago contraentrega»: se repite en toda la página para que se note
// que el domicilio se paga al recibir. Verde WhatsApp con brillo, para que resalte
// tanto sobre fondo claro como oscuro.
import { IconCash } from './Icons'

export default function Contraentrega({
  size = 'md',
  text = 'Pago contraentrega',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  className?: string
}) {
  const s =
    size === 'lg'
      ? 'gap-2 px-3.5 py-1.5 text-[0.9rem]'
      : size === 'sm'
        ? 'gap-1 px-2 py-0.5 text-[0.66rem]'
        : 'gap-1.5 px-2.5 py-1 text-[0.76rem]'
  return (
    <span
      className={`cod-badge inline-flex items-center whitespace-nowrap rounded-full font-bold uppercase tracking-[0.06em] text-white ${s} ${className}`}
    >
      <IconCash size={size === 'lg' ? 18 : size === 'sm' ? 12 : 15} className="shrink-0" />
      {text}
    </span>
  )
}
