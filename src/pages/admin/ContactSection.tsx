import { Save } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Card, Field } from '../../components/admin/AdminUI'
import { inputClass, primaryButton } from '../../components/admin/styles'
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from '../../components/icons/BrandIcons'
import { errorText, type Notify } from '../../hooks/useToasts'
import { onlyDigits } from '../../lib/format'
import { updateSettings } from '../../services'
import type { Settings } from '../../types'

interface ContactSectionProps {
  settings: Settings
  notify: Notify
  onSettingsChange: (settings: Settings) => void
}

const isValidUrl = (value: string) => {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

/** Acepta "@usuario" o URL completa. */
function normalizeSocial(value: string, base: string): string {
  const v = value.trim()
  if (!v) return ''
  if (/^https?:\/\//i.test(v)) return v
  return `${base}${v.replace(/^@/, '')}`
}

export function ContactSection({ settings, notify, onSettingsChange }: ContactSectionProps) {
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp_number)
  const [instagram, setInstagram] = useState(settings.instagram_url ?? '')
  const [tiktok, setTiktok] = useState(settings.tiktok_url ?? '')
  const [saving, setSaving] = useState(false)

  const phone = onlyDigits(whatsapp)
  const phoneError = phone && (phone.length < 10 || phone.length > 15) ? 'El número debería tener entre 10 y 15 dígitos.' : null
  const igUrl = normalizeSocial(instagram, 'https://www.instagram.com/')
  const ttUrl = normalizeSocial(tiktok, 'https://www.tiktok.com/@')
  const urlError = !isValidUrl(igUrl) || !isValidUrl(ttUrl)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (phoneError || urlError) return
    setSaving(true)
    try {
      const saved = await updateSettings({ whatsapp_number: phone, instagram_url: igUrl, tiktok_url: ttUrl })
      onSettingsChange(saved)
      setWhatsapp(saved.whatsapp_number)
      setInstagram(saved.instagram_url ?? '')
      setTiktok(saved.tiktok_url ?? '')
      notify('success', 'Datos de contacto guardados')
    } catch (err) {
      notify('error', errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Contacto y redes" subtitle="Se usan en el encabezado y en el botón de reservas.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          label="Número de WhatsApp"
          hint={
            <>
              Formato internacional, <b>sin “+”, espacios ni guiones</b>. Argentina: <b>549</b> + característica sin 0 + número
              sin 15. Ej.: <span className="font-mono">549 351 1234567</span> → <span className="font-mono">5493511234567</span>
            </>
          }
        >
          <div className="relative">
            <WhatsAppIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-rose" />
            <input
              className={`${inputClass} pl-11 font-mono tracking-wide`}
              value={whatsapp}
              onChange={(e) => setWhatsapp(onlyDigits(e.target.value).slice(0, 15))}
              inputMode="numeric"
              autoComplete="off"
              placeholder="549…"
            />
          </div>
        </Field>
        {phoneError && <p className="-mt-3 text-xs font-medium text-rose-deep">{phoneError}</p>}
        {phone && !phoneError && (
          <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" className="-mt-3 block text-xs font-medium text-rose underline">
            Probar enlace: wa.me/{phone}
          </a>
        )}

        <Field label="Instagram" hint="Pegá el link del perfil o escribí @usuario.">
          <div className="relative">
            <InstagramIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-rose" />
            <input className={`${inputClass} pl-11`} value={instagram} onChange={(e) => setInstagram(e.target.value)} inputMode="url" autoComplete="off" />
          </div>
        </Field>

        <Field label="TikTok (opcional)" hint="Si lo dejás vacío, el ícono no aparece.">
          <div className="relative">
            <TikTokIcon size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-rose" />
            <input className={`${inputClass} pl-11`} value={tiktok} onChange={(e) => setTiktok(e.target.value)} inputMode="url" autoComplete="off" />
          </div>
        </Field>
        {urlError && <p className="-mt-3 text-xs font-medium text-rose-deep">Revisá los enlaces: deben empezar con https://</p>}

        <button type="submit" disabled={saving || Boolean(phoneError) || urlError} className={`${primaryButton} w-full`}>
          <Save size={18} aria-hidden />
          {saving ? 'Guardando…' : 'Guardar contacto'}
        </button>
      </form>
    </Card>
  )
}
