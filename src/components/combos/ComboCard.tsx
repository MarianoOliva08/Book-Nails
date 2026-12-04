import { ChevronRight, Sparkles } from 'lucide-react'
import { displayPrice } from '../../lib/format'
import type { Service } from '../../types'

interface ComboCardProps {
  service: Service
  showPrice: boolean
  onSelect: (service: Service) => void
}

function Circle({ src, className = '' }: { src: string | null; className?: string }) {
  return (
    <span
      className={`relative z-10 shrink-0 rounded-full bg-gradient-to-br from-gold-light via-gold to-[#a8842a] p-[2.5px] shadow-[0_6px_16px_-6px_rgba(107,30,63,0.5)] transition group-hover:scale-105 ${className}`}
    >
      <span className="grid h-full w-full place-items-center overflow-hidden rounded-full border-2 border-white bg-blush">
        {src ? (
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <Sparkles size={28} strokeWidth={1.4} className="text-rose/70" aria-hidden />
        )}
      </span>
    </span>
  )
}

export function ComboCard({ service, showPrice, onSelect }: ComboCardProps) {
  // "Soft Gel + Semi en pies" → ["Soft Gel", "Semi en pies"]
  const parts = service.name.split(/\s*\+\s*/).filter(Boolean)
  const price = showPrice ? displayPrice(service.price) : null
  const hasTwoImages = Boolean(service.left_image_url && service.right_image_url)

  /* ----- Con 2 imágenes: estilo flyer (imagen · nombre y precio · imagen) ----- */
  if (hasTwoImages) {
    return (
      <button
        type="button"
        onClick={() => onSelect(service)}
        aria-label={`Reservar ${service.name}`}
        className="group block w-full rounded-full bg-gradient-to-r from-[#a8842a] via-gold-light to-[#a8842a] p-[2px] text-left shadow-[0_8px_22px_-10px_rgba(107,30,63,0.5)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
      >
        <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#fdf2f5] via-[#f9dbe6] to-[#fbe7ee] p-1.5 sm:gap-3">
          <Circle src={service.left_image_url} className="h-[5.25rem] w-[5.25rem] sm:h-24 sm:w-24" />

          <span className="flex min-w-0 flex-1 flex-col items-center text-center font-serif leading-tight text-plum">
            {parts.map((part, i) => (
              <span key={i} className="contents">
                {i > 0 && <span className="text-sm leading-none text-plum/70">+</span>}
                <span className={i === 0 ? 'text-[1.15rem] font-bold min-[400px]:text-xl sm:text-2xl' : 'text-[0.95rem] font-semibold sm:text-lg'}>
                  {part}
                </span>
              </span>
            ))}
            {price && (
              <span className="mt-1 rounded-full bg-rose-pill/90 px-4 py-0.5 text-lg font-bold text-plum lining-nums min-[400px]:text-xl sm:text-2xl">
                {price}
              </span>
            )}
          </span>

          <Circle src={service.right_image_url} className="h-[5.25rem] w-[5.25rem] sm:h-24 sm:w-24" />
        </span>
      </button>
    )
  }

  /* ----- Con 1 imagen (o ninguna): fila con imagen a la izquierda ----- */
  const [main, ...rest] = parts
  const detail = rest.join(' + ') || service.description || ''
  const image = service.left_image_url ?? service.right_image_url

  return (
    <button
      type="button"
      onClick={() => onSelect(service)}
      aria-label={`Reservar ${service.name}`}
      className="group relative flex w-full items-center pl-2 text-left focus-visible:outline-none"
    >
      <span className="relative z-10 h-[5.5rem] w-[5.5rem] shrink-0 rounded-full bg-gradient-to-br from-rose to-rose-pill p-[3px] shadow-[0_6px_16px_-6px_rgba(107,30,63,0.5)] transition group-hover:scale-105 sm:h-24 sm:w-24">
        <span className="grid h-full w-full place-items-center overflow-hidden rounded-full border-2 border-white bg-blush">
          {image ? (
            <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <Sparkles size={28} strokeWidth={1.4} className="text-rose/70" aria-hidden />
          )}
        </span>
      </span>

      <span className="-ml-10 flex min-h-[4.6rem] min-w-0 flex-1 items-center gap-2 rounded-2xl bg-white/45 py-3 pl-12 pr-2 shadow-[0_6px_18px_-10px_rgba(107,30,63,0.4)] ring-1 ring-white/70 backdrop-blur-sm transition group-hover:bg-white/65 group-focus-visible:ring-2 group-focus-visible:ring-rose sm:min-h-[5rem] sm:pl-14">
        <span className="min-w-0 flex-1 font-serif text-plum">
          <span className="block text-[1.2rem] font-semibold leading-[1.1] min-[400px]:text-[1.35rem] sm:text-2xl">{main}</span>
          {detail && <span className="block truncate text-[0.95rem] leading-tight text-plum/80 sm:text-base">{detail}</span>}
        </span>
        {price && (
          <span className="shrink-0 rounded-full bg-rose-pill px-3 py-1 font-serif text-lg font-semibold text-plum lining-nums min-[400px]:text-xl sm:px-4 sm:text-2xl">
            {price}
          </span>
        )}
        <ChevronRight size={22} strokeWidth={2} className="shrink-0 text-plum transition group-hover:translate-x-0.5" aria-hidden />
      </span>
    </button>
  )
}
