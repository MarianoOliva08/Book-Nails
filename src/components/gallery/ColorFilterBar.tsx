import { X } from 'lucide-react'
import { ALL_COLORS_SWATCH, colorSwatch } from '../../lib/labels'
import type { NailColor } from '../../types'

interface ColorFilterBarProps {
  /** 'todos' o el slug de un color. */
  value: string
  onChange: (value: string) => void
  colors: NailColor[]
  /** Fotos por color en toda la galería (los colores sin fotos no se muestran). */
  totals: Record<string, number>
  /** Fotos por color dentro de la pestaña actual (para atenuar los vacíos). */
  counts: Record<string, number>
}

export function ColorFilterBar({ value, onChange, colors, totals, counts }: ColorFilterBarProps) {
  const visible = colors.filter((c) => (totals[c.slug] ?? 0) > 0 || c.slug === value)
  if (visible.length === 0) return null

  const options = [{ slug: 'todos', label: 'Todos', swatch: ALL_COLORS_SWATCH }, ...visible.map((c) => ({ slug: c.slug, label: c.label, swatch: colorSwatch(c) }))]

  return (
    <div
      role="radiogroup"
      aria-label="Filtrar por color"
      className="scrollbar-none -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-1 [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:[mask-image:none]"
    >
      {options.map((opt) => {
        const active = opt.slug === value
        const empty = opt.slug !== 'todos' && !counts[opt.slug]
        return (
          <button
            key={opt.slug}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.slug)}
            className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-3 text-xs transition-all duration-200 sm:text-[0.8rem] ${
              active
                ? 'bg-white font-semibold text-plum shadow-[0_4px_12px_-4px_rgba(107,30,63,0.45)] ring-2 ring-rose'
                : 'bg-white/50 text-plum/85 ring-1 ring-plum/10 hover:bg-white/80'
            } ${empty && !active ? 'opacity-45' : ''}`}
          >
            <span aria-hidden className="h-4 w-4 rounded-full shadow-inner ring-1 ring-plum/20" style={{ background: opt.swatch }} />
            {opt.label}
          </button>
        )
      })}
      {value !== 'todos' && (
        <button
          type="button"
          onClick={() => onChange('todos')}
          aria-label="Quitar filtro de color"
          className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-plum/60 transition hover:text-rose"
        >
          <X size={13} aria-hidden />
          Quitar
        </button>
      )}
    </div>
  )
}
