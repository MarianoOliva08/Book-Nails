import { EyeOff, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Card, Field, ImagePicker, Toggle } from '../../components/admin/AdminUI'
import { ghostButton, inputClass, primaryButton } from '../../components/admin/styles'
import { errorText, type Notify } from '../../hooks/useToasts'
import { displayPrice } from '../../lib/format'
import {
  createService,
  deleteService,
  pathFromPublicUrl,
  removeImages,
  updateService,
  updateSettings,
  uploadImage,
} from '../../services'
import type { Service, ServiceInput, Settings } from '../../types'

interface ServicesSectionProps {
  services: Service[]
  settings: Settings
  notify: Notify
  onServicesChange: (services: Service[]) => void
  onSettingsChange: (settings: Settings) => void
}

const sortServices = (list: Service[]) =>
  [...list].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))

export function ServicesSection({ services, settings, notify, onServicesChange, onSettingsChange }: ServicesSectionProps) {
  const [editing, setEditing] = useState<Service | 'new' | null>(null)
  const [savingPrices, setSavingPrices] = useState(false)

  const togglePrices = async (show: boolean) => {
    setSavingPrices(true)
    try {
      onSettingsChange(await updateSettings({ show_prices: show }))
      notify('success', show ? 'Los precios ahora son visibles' : 'Precios ocultos al público')
    } catch (err) {
      notify('error', errorText(err))
    } finally {
      setSavingPrices(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card title="Precios">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3 ring-1 ring-plum/10">
          <div>
            <p className="font-medium text-plum">Mostrar precios al público</p>
            <p className="text-xs text-plum/55">Si lo apagás, los combos se ven sin precio.</p>
          </div>
          <Toggle checked={settings.show_prices} onChange={togglePrices} disabled={savingPrices} label="Mostrar precios al público" />
        </div>
      </Card>

      <Card
        title="Servicios / Combos"
        subtitle="Se muestran en el orden indicado."
        action={
          editing === null && (
            <button type="button" onClick={() => setEditing('new')} className={`${ghostButton} bg-white`}>
              <Plus size={16} aria-hidden /> Nuevo
            </button>
          )
        }
      >
        {editing !== null && (
          <ServiceForm
            key={editing === 'new' ? 'new' : editing.id}
            service={editing === 'new' ? null : editing}
            nextOrder={(services.at(-1)?.sort_order ?? 0) + 1}
            notify={notify}
            onCancel={() => setEditing(null)}
            onSaved={(saved) => {
              const exists = services.some((s) => s.id === saved.id)
              onServicesChange(sortServices(exists ? services.map((s) => (s.id === saved.id ? saved : s)) : [...services, saved]))
              setEditing(null)
            }}
          />
        )}

        {services.length === 0 && editing === null ? (
          <p className="rounded-2xl bg-blush/70 px-4 py-8 text-center text-sm text-plum/60">Todavía no hay combos cargados.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {services.map((service) => (
              <ServiceRow
                key={service.id}
                service={service}
                notify={notify}
                onEdit={() => setEditing(service)}
                onDeleted={() => onServicesChange(services.filter((s) => s.id !== service.id))}
              />
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function ServiceRow({ service, notify, onEdit, onDeleted }: { service: Service; notify: Notify; onEdit: () => void; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const image = service.left_image_url ?? service.right_image_url

  const remove = async () => {
    setBusy(true)
    try {
      await deleteService(service)
      notify('success', 'Servicio eliminado')
      onDeleted()
    } catch (err) {
      notify('error', errorText(err))
      setBusy(false)
      setConfirming(false)
    }
  }

  return (
    <li className={`rounded-2xl bg-white p-2.5 ring-1 ring-plum/10 ${!service.is_active ? 'opacity-60' : ''}`}>
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-blush ring-2 ring-rose/40">
          {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <Sparkles size={18} className="text-rose/60" aria-hidden />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif font-semibold text-plum">{service.name}</p>
          <p className="flex items-center gap-1.5 text-xs text-plum/60">
            {displayPrice(service.price) ?? 'Sin precio'} · #{service.sort_order}
            {!service.is_active && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-plum/10 px-1.5 py-px">
                <EyeOff size={11} aria-hidden /> oculto
              </span>
            )}
          </p>
        </div>
        {!confirming && (
          <>
            <button type="button" onClick={onEdit} aria-label={`Editar ${service.name}`} className="grid h-10 w-10 place-items-center rounded-full text-plum hover:bg-blush">
              <Pencil size={17} />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Eliminar ${service.name}`}
              className="grid h-10 w-10 place-items-center rounded-full text-rose-deep hover:bg-rose/10"
            >
              <Trash2 size={17} />
            </button>
          </>
        )}
      </div>
      {confirming && (
        <div className="mt-2 flex items-center gap-2 border-t border-plum/10 pt-2">
          <span className="flex-1 text-xs font-medium text-plum">¿Eliminar este servicio?</span>
          <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="rounded-full px-3 py-1.5 text-xs text-plum ring-1 ring-plum/15">
            Cancelar
          </button>
          <button type="button" onClick={remove} disabled={busy} className="rounded-full bg-rose-deep px-3 py-1.5 text-xs font-semibold text-white">
            {busy ? 'Eliminando…' : 'Sí, eliminar'}
          </button>
        </div>
      )}
    </li>
  )
}

function ServiceForm({
  service,
  nextOrder,
  notify,
  onCancel,
  onSaved,
}: {
  service: Service | null
  nextOrder: number
  notify: Notify
  onCancel: () => void
  onSaved: (s: Service) => void
}) {
  const [name, setName] = useState(service?.name ?? '')
  const [price, setPrice] = useState(service?.price ?? '')
  const [description, setDescription] = useState(service?.description ?? '')
  const [isActive, setIsActive] = useState(service?.is_active ?? true)
  const [sortOrder, setSortOrder] = useState(String(service?.sort_order ?? nextOrder))
  const [leftFile, setLeftFile] = useState<File | null>(null)
  const [rightFile, setRightFile] = useState<File | null>(null)
  const [leftUrl, setLeftUrl] = useState(service?.left_image_url ?? null)
  const [rightUrl, setRightUrl] = useState(service?.right_image_url ?? null)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    const uploaded: string[] = []
    try {
      let left = leftUrl
      let right = rightUrl
      if (leftFile) {
        const up = await uploadImage(leftFile, 'services')
        uploaded.push(up.path)
        left = up.url
      }
      if (rightFile) {
        const up = await uploadImage(rightFile, 'services')
        uploaded.push(up.path)
        right = up.url
      }

      const input: ServiceInput = {
        name: name.trim(),
        price: price.trim() || null,
        description: description.trim() || null,
        is_active: isActive,
        sort_order: Number.parseInt(sortOrder, 10) || 0,
        left_image_url: left,
        right_image_url: right,
      }
      const saved = service ? await updateService(service.id, input) : await createService(input)

      // borrar imágenes reemplazadas o quitadas
      if (service) {
        await removeImages([
          service.left_image_url !== left ? pathFromPublicUrl(service.left_image_url) : null,
          service.right_image_url !== right ? pathFromPublicUrl(service.right_image_url) : null,
        ])
      }
      notify('success', service ? 'Servicio actualizado' : 'Servicio creado')
      onSaved(saved)
    } catch (err) {
      await removeImages(uploaded)
      notify('error', errorText(err))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-2 space-y-4 rounded-3xl bg-blush/80 p-4 ring-1 ring-rose/20">
      <p className="font-serif text-lg font-semibold text-plum">{service ? 'Editar servicio' : 'Nuevo servicio'}</p>

      <Field label="Nombre" hint="Usá “+” para separar: “Soft Gel + Semi en pies”.">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
      </Field>

      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Field label="Precio (opcional)">
          <input className={inputClass} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$20.000" maxLength={30} />
        </Field>
        <Field label="Orden">
          <input className={inputClass} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} inputMode="numeric" />
        </Field>
      </div>

      <Field label="Descripción (opcional)">
        <input className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={120} />
      </Field>

      <div className="flex justify-center gap-6">
        <div className="space-y-1">
          <ImagePicker shape="circle" label="Imagen principal" file={leftFile} currentUrl={leftUrl} onChange={setLeftFile} />
          {leftUrl && !leftFile && (
            <button type="button" onClick={() => setLeftUrl(null)} className="mx-auto block text-xs text-rose-deep underline">
              Quitar
            </button>
          )}
        </div>
        <div className="space-y-1">
          <ImagePicker shape="circle" label="Imagen pies/detalle" file={rightFile} currentUrl={rightUrl} onChange={setRightFile} />
          {rightUrl && !rightFile && (
            <button type="button" onClick={() => setRightUrl(null)} className="mx-auto block text-xs text-rose-deep underline">
              Quitar
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
        <span className="text-sm font-medium text-plum">Visible en el catálogo</span>
        <Toggle checked={isActive} onChange={setIsActive} label="Visible en el catálogo" />
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={onCancel} disabled={saving} className={`${ghostButton} flex-1 bg-white`}>
          Cancelar
        </button>
        <button type="submit" disabled={saving || !name.trim()} className={`${primaryButton} flex-[2] py-2.5`}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}
