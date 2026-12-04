import { Check, ShieldCheck, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { BRAND_NAME, CATALOG_ONLY_NOTE } from '../../lib/brand'
import { displayPrice } from '../../lib/format'
import { photoTitle } from '../../lib/labels'
import { buildBookingMessage, buildWhatsAppUrl } from '../../lib/whatsapp'
import type { Photo, Service, Settings } from '../../types'
import { WhatsAppIcon } from '../icons/BrandIcons'
import { Modal } from '../ui/Modal'

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const SLOTS = ['Mañana', 'Tarde', 'Indistinto']

interface BookingModalProps {
  open: boolean
  onClose: () => void
  services: Service[]
  /** Fotos del catálogo: el diseño solo se puede elegir de acá. */
  photos: Photo[]
  settings: Settings
  initialServiceId: string | null
  initialPhoto: Photo | null
}

const inputClass =
  'w-full rounded-2xl border border-ink/10 bg-blush/60 px-4 py-3 text-[0.95rem] text-ink outline-none transition placeholder:text-ink/35 focus:border-rose focus:bg-white focus:ring-4 focus:ring-rose/15'

export function BookingModal({ open, onClose, services, photos, settings, initialServiceId, initialPhoto }: BookingModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Reservá tu turno">
      {/* key: el formulario se reinicia con la preselección cada vez que se abre */}
      {open && (
        <BookingForm
          key={`${initialServiceId}-${initialPhoto?.id}`}
          services={services}
          photos={photos}
          settings={settings}
          initialServiceId={initialServiceId}
          initialPhoto={initialPhoto}
          onDone={onClose}
        />
      )}
    </Modal>
  )
}

function BookingForm({
  services,
  photos,
  settings,
  initialServiceId,
  initialPhoto,
  onDone,
}: Omit<BookingModalProps, 'open' | 'onClose'> & { onDone: () => void }) {
  const [name, setName] = useState('')
  const [serviceId, setServiceId] = useState(initialServiceId ?? '')
  const [photo, setPhoto] = useState<Photo | null>(initialPhoto)
  const [day, setDay] = useState('')
  const [slot, setSlot] = useState('')

  const service = services.find((s) => s.id === serviceId) ?? null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const message = buildBookingMessage(
      { name, service, photo, day, timeSlot: slot },
      BRAND_NAME,
      settings.show_prices,
    )
    window.open(buildWhatsAppUrl(settings.whatsapp_number, message), '_blank', 'noopener,noreferrer')
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-5 pb-6 pt-1">
      <p className="text-sm text-ink/60">Completá estos datos y te abrimos WhatsApp con el mensaje listo.</p>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-plum">Tu nombre</span>
        <input
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Sofía"
          autoComplete="given-name"
          required
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-plum">Servicio o combo</span>
        <select className={inputClass} value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          <option value="">A definir / quiero consultar</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
              {settings.show_prices && displayPrice(s.price) ? ` — ${displayPrice(s.price)}` : ''}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-1.5">
        <span className="text-sm font-medium text-plum">Diseño (opcional)</span>
        {photo ? (
          <div className="flex items-center gap-3 rounded-2xl border border-rose/20 bg-blush p-2 pr-3">
            <img src={photo.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-plum">{photoTitle(photo)}</p>
              <p className="text-xs text-ink/50">De nuestro catálogo</p>
            </div>
            <button
              type="button"
              onClick={() => setPhoto(null)}
              aria-label="Cambiar diseño"
              className="grid h-8 w-8 place-items-center rounded-full text-ink/50 transition hover:bg-white hover:text-rose"
            >
              <X size={16} />
            </button>
          </div>
        ) : photos.length > 0 ? (
          <div
            role="radiogroup"
            aria-label="Elegí un diseño del catálogo"
            className="scrollbar-none -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 py-1"
          >
            {photos.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={false}
                aria-label={photoTitle(p)}
                onClick={() => setPhoto(p)}
                className="group relative h-20 w-20 shrink-0 snap-start overflow-hidden rounded-2xl ring-1 ring-plum/10 transition hover:ring-2 hover:ring-rose"
              >
                <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-1.5 pb-1 pt-3 text-[0.6rem] font-medium text-white">
                  {photoTitle(p)}
                </span>
                <Check size={14} className="absolute right-1 top-1 hidden text-white group-hover:block" aria-hidden />
              </button>
            ))}
          </div>
        ) : null}
        <p className="flex items-start gap-1.5 text-[0.7rem] leading-snug text-ink/50">
          <ShieldCheck size={14} className="mt-px shrink-0 text-gold" aria-hidden />
          {CATALOG_ONLY_NOTE}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-plum">Día preferido</span>
          <select className={inputClass} value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="">Cualquiera</option>
            {DAYS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <fieldset className="space-y-1.5">
          <legend className="mb-1.5 text-sm font-medium text-plum">Franja</legend>
          <div className="flex flex-wrap gap-1.5">
            {SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={slot === s}
                onClick={() => setSlot(slot === s ? '' : s)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  slot === s ? 'bg-rose text-white' : 'bg-blush text-plum ring-1 ring-ink/10 hover:ring-rose/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <button
        type="submit"
        disabled={!name.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose to-rose-deep py-3.5 font-semibold text-white shadow-lg shadow-rose/30 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <WhatsAppIcon size={20} strokeWidth={1.9} />
        Enviar por WhatsApp
      </button>
    </form>
  )
}
