import { Link2, Upload } from 'lucide-react'
import { useState, type ClipboardEvent, type FormEvent } from 'react'
import { Card, CategoryPicker, ColorPicker, Field, ImagePicker } from '../../components/admin/AdminUI'
import { inputClass, primaryButton } from '../../components/admin/styles'
import { errorText, type Notify } from '../../hooks/useToasts'
import { createPhoto, fetchImageFromUrl } from '../../services'
import type { NailColor, NewColorInput, Photo, PhotoCategory } from '../../types'

interface UploadSectionProps {
  colors: NailColor[]
  notify: Notify
  onCreated: (photo: Photo) => void
  onCreateColor: (input: NewColorInput) => Promise<NailColor>
  onDeleteColor: (slug: string) => Promise<void>
}

const looksLikeUrl = (v: string) => /^https?:\/\/\S+$/i.test(v.trim())

export function UploadSection({ colors, notify, onCreated, onCreateColor, onDeleteColor }: UploadSectionProps) {
  const [file, setFile] = useState<File | null>(null)
  const [category, setCategory] = useState<PhotoCategory>('work')
  const [color, setColor] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [link, setLink] = useState('')
  const [fetching, setFetching] = useState(false)

  const canSubmit = Boolean(file && color) && !saving && !fetching

  const importFromLink = async (value = link) => {
    const url = value.trim()
    if (!looksLikeUrl(url)) {
      notify('error', 'Pegá un link que empiece con https://')
      return
    }
    setFetching(true)
    try {
      setFile(await fetchImageFromUrl(url))
      setLink('')
      notify('success', 'Imagen traída del link')
    } catch (err) {
      notify('error', errorText(err))
    } finally {
      setFetching(false)
    }
  }

  // También acepta pegar una imagen copiada (mantener presionado → "Copiar imagen")
  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = Array.from(e.clipboardData.files).find((f) => f.type.startsWith('image/'))
    if (pasted) {
      e.preventDefault()
      setFile(pasted)
      notify('success', 'Imagen pegada')
      return
    }
    const text = e.clipboardData.getData('text')
    if (looksLikeUrl(text)) {
      e.preventDefault()
      setLink(text.trim())
      void importFromLink(text)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!file || !color) return
    setSaving(true)
    try {
      const photo = await createPhoto({ file, category, color, title, notes })
      onCreated(photo)
      notify('success', '¡Diseño publicado en la galería!')
      setFile(null)
      setTitle('')
      setNotes('')
      setColor(null)
    } catch (err) {
      notify('error', errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Subir nuevo diseño" subtitle="Se publica al instante en el catálogo.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <ImagePicker file={file} onChange={setFile} />

        <div className="space-y-1.5">
          <span className="text-sm font-medium text-plum">…o traerla desde un link</span>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Link2 size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-rose" aria-hidden />
              <input
                className={`${inputClass} pl-11`}
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    void importFromLink()
                  }
                }}
                placeholder="Pegá el link de Pinterest, Google…"
                inputMode="url"
                autoComplete="off"
                disabled={fetching}
                aria-label="Link de la imagen"
              />
            </div>
            <button
              type="button"
              onClick={() => importFromLink()}
              disabled={fetching || !link.trim()}
              className="shrink-0 rounded-2xl bg-ink px-4 text-sm font-medium text-white ring-1 ring-gold/60 disabled:opacity-50"
            >
              {fetching ? 'Trayendo…' : 'Traer'}
            </button>
          </div>
          <span className="block text-xs leading-relaxed text-plum/55">
            Sirve el link del pin, el de la imagen (“Copiar dirección de imagen”) o pegar directamente una imagen copiada.
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-medium text-plum">¿Qué es?</span>
          <CategoryPicker value={category} onChange={setCategory} />
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-medium text-plum">
            Color <span className="text-rose">*</span>
          </span>
          <ColorPicker colors={colors} value={color} onChange={setColor} onCreate={onCreateColor} onDelete={onDeleteColor} />
        </div>

        <Field label="Título (opcional)">
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. Diseño mariposa" maxLength={60} />
        </Field>

        <Field label="Nota (opcional)" hint="Técnica usada o aclaración. Ej. “Semipermanente a mano”.">
          <textarea className={`${inputClass} min-h-20 resize-y`} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={240} />
        </Field>

        <button type="submit" disabled={!canSubmit} className={`${primaryButton} w-full`}>
          <Upload size={18} aria-hidden />
          {saving ? 'Subiendo…' : 'Publicar diseño'}
        </button>
        {!saving && (!file || !color) && (
          <p className="text-center text-xs text-plum/50">{!file ? 'Elegí una foto para continuar.' : 'Elegí un color para continuar.'}</p>
        )}
      </form>
    </Card>
  )
}
