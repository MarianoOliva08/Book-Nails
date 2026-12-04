import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Card, CategoryPicker, ColorPicker } from '../../components/admin/AdminUI'
import { inputClass } from '../../components/admin/styles'
import { errorText, type Notify } from '../../hooks/useToasts'
import { colorLabel, photoTitle } from '../../lib/labels'
import { deletePhoto, updatePhoto } from '../../services'
import type { NailColor, NewColorInput, Photo, PhotoUpdate } from '../../types'

interface GallerySectionProps {
  photos: Photo[]
  colors: NailColor[]
  onCreateColor: (input: NewColorInput) => Promise<NailColor>
  notify: Notify
  onChange: (photos: Photo[]) => void
}

export function GallerySection({ photos, colors, onCreateColor, notify, onChange }: GallerySectionProps) {
  const replace = (updated: Photo) => onChange(photos.map((p) => (p.id === updated.id ? updated : p)))

  return (
    <Card title="Administrar galería" subtitle={`${photos.length} ${photos.length === 1 ? 'foto publicada' : 'fotos publicadas'}`}>
      {photos.length === 0 ? (
        <p className="rounded-2xl bg-blush/70 px-4 py-8 text-center text-sm text-plum/60">Todavía no subiste fotos.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <AdminPhotoItem
              key={photo.id}
              photo={photo}
              colors={colors}
              onCreateColor={onCreateColor}
              onSaved={replace}
              onDeleted={() => onChange(photos.filter((p) => p.id !== photo.id))}
              notify={notify}
            />
          ))}
        </ul>
      )}
    </Card>
  )
}

function AdminPhotoItem({
  photo,
  colors,
  onCreateColor,
  onSaved,
  onDeleted,
  notify,
}: {
  photo: Photo
  colors: NailColor[]
  onCreateColor: (input: NewColorInput) => Promise<NailColor>
  onSaved: (p: Photo) => void
  onDeleted: () => void
  notify: Notify
}) {
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [editingText, setEditingText] = useState(false)
  const [title, setTitle] = useState(photo.title ?? '')
  const [notes, setNotes] = useState(photo.notes ?? '')

  const save = async (changes: PhotoUpdate, okText = 'Cambios guardados') => {
    setBusy(true)
    try {
      onSaved(await updatePhoto(photo.id, changes))
      notify('success', okText)
    } catch (err) {
      notify('error', errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await deletePhoto(photo)
      notify('success', 'Foto eliminada')
      onDeleted()
    } catch (err) {
      notify('error', errorText(err))
      setBusy(false)
      setConfirming(false)
    }
  }

  return (
    <li className={`overflow-hidden rounded-3xl bg-white ring-1 ring-plum/10 transition ${busy ? 'opacity-60' : ''}`}>
      <div className="flex gap-3 p-2.5">
        <img src={photo.image_url} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0 flex-1 space-y-2 pt-0.5">
          <div className="flex items-start justify-between gap-1">
            <p className="truncate font-serif text-base font-semibold text-plum">{photoTitle(photo)}</p>
            <button
              type="button"
              onClick={() => setEditingText((v) => !v)}
              aria-label="Editar título y nota"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-plum/60 hover:bg-blush hover:text-rose"
            >
              <Pencil size={15} />
            </button>
          </div>
          <p className="text-xs text-plum/55">Color: {colorLabel(colors, photo.color)}</p>
          {photo.notes && <p className="line-clamp-2 text-xs text-plum/45">{photo.notes}</p>}
        </div>
      </div>

      <div className="space-y-2 px-2.5 pb-2.5">
        <CategoryPicker size="sm" value={photo.category} onChange={(category) => category !== photo.category && save({ category })} />
        <ColorPicker compact colors={colors} value={photo.color} onChange={(color) => color !== photo.color && save({ color })} onCreate={onCreateColor} />
      </div>

      {editingText && (
        <form
          className="space-y-2 border-t border-plum/10 p-2.5"
          onSubmit={(e) => {
            e.preventDefault()
            void save({ title: title.trim() || null, notes: notes.trim() || null }).then(() => setEditingText(false))
          }}
        >
          <input className={`${inputClass} py-2 text-sm`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" maxLength={60} />
          <textarea className={`${inputClass} min-h-16 py-2 text-sm`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Nota" maxLength={240} />
          <button type="submit" disabled={busy} className="w-full rounded-full bg-ink py-2 text-sm font-medium text-white">
            Guardar texto
          </button>
        </form>
      )}

      <div className="border-t border-plum/10 p-2">
        {confirming ? (
          <div className="flex items-center gap-2">
            <span className="flex-1 pl-2 text-xs font-medium text-plum">¿Eliminar definitivamente?</span>
            <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="rounded-full px-3 py-1.5 text-xs text-plum ring-1 ring-plum/15">
              Cancelar
            </button>
            <button type="button" onClick={remove} disabled={busy} className="rounded-full bg-rose-deep px-3 py-1.5 text-xs font-semibold text-white">
              {busy ? 'Eliminando…' : 'Sí, eliminar'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium text-rose-deep transition hover:bg-rose/10"
          >
            <Trash2 size={14} aria-hidden /> Eliminar
          </button>
        )}
      </div>
    </li>
  )
}
