import { Check, ImagePlus, Plus, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { CATEGORY_LABEL, colorSwatch, PRESET_COLOR_SLUGS } from '../../lib/labels'
import type { NailColor, NewColorInput, PhotoCategory } from '../../types'

export function Card({ title, subtitle, children, action }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-[1.75rem] bg-white/70 p-4 shadow-[0_10px_30px_-18px_rgba(107,30,63,0.5)] ring-1 ring-white sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-plum sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-plum/60">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-plum">{label}</span>
      {children}
      {hint && <span className="block text-xs leading-relaxed text-plum/55">{hint}</span>}
    </label>
  )
}

/** Interruptor accesible. */
export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-block h-8 w-14 shrink-0 rounded-full p-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose disabled:opacity-50 ${
        checked ? 'bg-rose' : 'bg-plum/20'
      }`}
    >
      <span
        aria-hidden
        className={`absolute left-1 top-1 block h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

/** Botones grandes de categoría. */
export function CategoryPicker({ value, onChange, size = 'lg' }: { value: PhotoCategory; onChange: (v: PhotoCategory) => void; size?: 'lg' | 'sm' }) {
  const options: { value: PhotoCategory; label: string }[] = [
    { value: 'work', label: CATEGORY_LABEL.work },
    { value: 'reference', label: CATEGORY_LABEL.reference },
  ]
  return (
    <div role="radiogroup" aria-label="Categoría" className="grid grid-cols-2 gap-2">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`flex items-center justify-center gap-1.5 rounded-2xl font-semibold transition ${
              size === 'lg' ? 'py-4 text-base' : 'py-2 text-xs'
            } ${active ? 'bg-ink text-white ring-2 ring-gold/80' : 'bg-white text-plum ring-1 ring-plum/15 hover:ring-rose/40'}`}
          >
            {active && <Check size={size === 'lg' ? 18 : 13} className="text-gold" aria-hidden />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Selector de color con puntitos + "Otro color" para agregar uno a mano. */
export function ColorPicker({
  colors,
  value,
  onChange,
  compact,
  onCreate,
  onDelete,
}: {
  colors: NailColor[]
  value: string | null
  onChange: (slug: string) => void
  compact?: boolean
  /** Si se pasa, aparece el botón para agregar un color nuevo. */
  onCreate?: (input: NewColorInput) => Promise<NailColor>
  /** Si se pasa, se pueden borrar los colores agregados a mano. */
  onDelete?: (slug: string) => Promise<void>
}) {
  const [adding, setAdding] = useState(false)
  const [managing, setManaging] = useState(false)
  const [label, setLabel] = useState('')
  const [hex, setHex] = useState('#1e9e5a')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const custom = colors.filter((c) => !PRESET_COLOR_SLUGS.includes(c.slug))

  const create = async () => {
    if (!onCreate || !label.trim()) return
    setBusy(true)
    setError(null)
    try {
      const color = await onCreate({ label, hex })
      onChange(color.slug)
      setAdding(false)
      setLabel('')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (slug: string) => {
    if (!onDelete) return
    setBusy(true)
    setError(null)
    try {
      await onDelete(slug)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div role="radiogroup" aria-label="Color" className={`flex flex-wrap ${compact ? 'gap-1.5' : 'gap-2'}`}>
        {colors.map((c) => {
          const active = c.slug === value
          const removable = managing && onDelete && !PRESET_COLOR_SLUGS.includes(c.slug)
          return (
            <span key={c.slug} className="relative">
              <button
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={c.label}
                title={c.label}
                onClick={() => onChange(c.slug)}
                className={`flex items-center gap-1.5 rounded-full transition ${compact ? 'p-1' : 'py-2 pl-2 pr-3.5 text-sm'} ${
                  active ? 'bg-white font-semibold text-plum ring-2 ring-rose' : 'bg-white/60 text-plum/80 ring-1 ring-plum/10 hover:bg-white'
                }`}
              >
                <span aria-hidden className="h-5 w-5 rounded-full shadow-inner ring-1 ring-plum/20" style={{ background: colorSwatch(c) }} />
                {!compact && c.label}
              </button>
              {removable && (
                <button
                  type="button"
                  onClick={() => remove(c.slug)}
                  disabled={busy}
                  aria-label={`Borrar color ${c.label}`}
                  className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-rose-deep text-white shadow"
                >
                  <X size={12} />
                </button>
              )}
            </span>
          )
        })}

        {onCreate && !adding && (
          <button
            type="button"
            onClick={() => {
              setAdding(true)
              setError(null)
            }}
            aria-label="Agregar otro color"
            title="Agregar otro color"
            className={`flex items-center gap-1 rounded-full border border-dashed border-rose/50 text-rose transition hover:bg-white ${
              compact ? 'h-7 w-7 justify-center' : 'py-2 pl-2.5 pr-3.5 text-sm font-medium'
            }`}
          >
            <Plus size={compact ? 14 : 16} aria-hidden />
            {!compact && 'Otro color'}
          </button>
        )}
      </div>

      {adding && onCreate && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-2.5 ring-1 ring-rose/25">
          <label
            className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-full shadow-inner ring-2 ring-plum/15"
            style={{ background: hex }}
            title="Elegir tono"
          >
            <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Tono del color" />
          </label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void create()
              }
            }}
            placeholder="Nombre (ej. Verdes)"
            maxLength={24}
            autoFocus
            className="min-w-0 flex-1 rounded-full border border-ink/10 px-3.5 py-2 text-sm outline-none focus:border-rose"
          />
          <button type="button" onClick={create} disabled={busy || !label.trim()} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            {busy ? '…' : 'Agregar'}
          </button>
          <button type="button" onClick={() => setAdding(false)} aria-label="Cancelar" className="grid h-9 w-9 place-items-center rounded-full text-plum/60 hover:bg-blush">
            <X size={16} />
          </button>
        </div>
      )}

      {onDelete && custom.length > 0 && !compact && (
        <button type="button" onClick={() => setManaging((v) => !v)} className="text-xs font-medium text-plum/55 underline-offset-2 hover:text-rose hover:underline">
          {managing ? 'Listo' : 'Borrar colores agregados'}
        </button>
      )}
      {error && <p className="text-xs font-medium text-rose-deep">{error}</p>}
    </div>
  )
}

/** Selector de imagen (galería o cámara del celular) con vista previa. */
export function ImagePicker({
  file,
  currentUrl,
  onChange,
  label = 'Elegir foto',
  shape = 'wide',
}: {
  file: File | null
  currentUrl?: string | null
  onChange: (file: File | null) => void
  label?: string
  shape?: 'wide' | 'circle'
}) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const shown = preview ?? currentUrl ?? null
  const box = shape === 'circle' ? 'h-24 w-24 rounded-full' : 'aspect-[4/3] w-full rounded-3xl'

  return (
    <div className={shape === 'circle' ? 'flex flex-col items-center gap-1.5' : ''}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          onChange(e.target.files?.[0] ?? null)
          e.target.value = ''
        }}
      />
      <div className={`relative ${shape === 'circle' ? '' : 'w-full'}`}>
        <label
          htmlFor={id}
          className={`${box} flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden border-2 border-dashed border-rose/40 bg-blush/70 text-center text-plum transition hover:border-rose hover:bg-blush`}
        >
          {shown ? (
            <img src={shown} alt="Vista previa" className="h-full w-full object-cover" />
          ) : (
            <>
              <ImagePlus size={shape === 'circle' ? 22 : 34} strokeWidth={1.5} className="text-rose" aria-hidden />
              <span className={shape === 'circle' ? 'text-[0.65rem] leading-tight' : 'text-sm font-semibold'}>{label}</span>
              {shape === 'wide' && <span className="text-xs text-plum/55">Desde la galería o la cámara</span>}
            </>
          )}
        </label>
        {file && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Quitar imagen elegida"
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/70 text-white backdrop-blur"
          >
            <X size={16} />
          </button>
        )}
      </div>
      {shape === 'circle' && <span className="text-xs text-plum/60">{label}</span>}
    </div>
  )
}
