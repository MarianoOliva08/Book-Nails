import { ExternalLink, Images, LogOut, Phone, RefreshCw, Sparkles, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ToastStack } from '../../components/admin/Toast'
import { Spinner } from '../../components/ui/Skeletons'
import { errorText, useToasts } from '../../hooks/useToasts'
import { supabase } from '../../lib/supabase'
import { createColor, deleteColor, DEFAULT_SETTINGS, getColors, getPhotos, getServices, getSettings } from '../../services'
import type { NailColor, NewColorInput, Photo, Service, Settings } from '../../types'
import { ContactSection } from './ContactSection'
import { GallerySection } from './GallerySection'
import { ServicesSection } from './ServicesSection'
import { UploadSection } from './UploadSection'

type Tab = 'upload' | 'gallery' | 'services' | 'contact'

const TABS: { value: Tab; label: string; icon: typeof Upload }[] = [
  { value: 'upload', label: 'Subir', icon: Upload },
  { value: 'gallery', label: 'Galería', icon: Images },
  { value: 'services', label: 'Combos', icon: Sparkles },
  { value: 'contact', label: 'Contacto', icon: Phone },
]

export function AdminPage() {
  const navigate = useNavigate()
  const { toasts, notify } = useToasts()
  const [tab, setTab] = useState<Tab>('upload')
  const [photos, setPhotos] = useState<Photo[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [colors, setColors] = useState<NailColor[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([getPhotos(), getServices({ includeInactive: true }), getSettings(), getColors()])
      .then(([p, s, st, c]) => {
        if (!active) return
        setColors(c)
        setPhotos(p)
        setServices(s)
        setSettings(st)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(errorText(err))
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [attempt])

  const reload = () => {
    setLoading(true)
    setLoadError(null)
    setAttempt((n) => n + 1)
  }

  const addColor = async (input: NewColorInput) => {
    const color = await createColor(input)
    setColors((list) => [...list, color])
    notify('success', `Color “${color.label}” agregado`)
    return color
  }
  const removeColor = async (slug: string) => {
    await deleteColor(slug)
    setColors((list) => list.filter((c) => c.slug !== slug))
    notify('success', 'Color borrado')
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-petal to-petal-deep pb-24">
      <header className="sticky top-0 z-40 bg-ink text-white shadow-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-baseline gap-2">
            <span className="font-script text-3xl leading-none text-rose">Rossi</span>
            <span className="font-serif text-sm tracking-[0.15em] text-gold">ADMIN</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Link to="/" target="_blank" className="grid h-10 w-10 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-gold" aria-label="Ver catálogo">
              <ExternalLink size={18} />
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium ring-1 ring-gold/60 transition hover:bg-white/10"
            >
              <LogOut size={16} aria-hidden /> Cerrar sesión
            </button>
          </div>
        </div>
        <nav aria-label="Secciones" className="mx-auto grid max-w-5xl grid-cols-4 gap-1 px-2 pb-2">
          {TABS.map(({ value, label, icon: Icon }) => {
            const active = value === tab
            return (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-xs font-medium transition sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${
                  active ? 'bg-white/10 text-gold ring-1 ring-gold/50' : 'text-white/65 hover:text-white'
                }`}
              >
                <Icon size={19} aria-hidden />
                {label}
                {value === 'gallery' && !loading && <span className="text-[0.65rem] text-white/45 sm:text-xs">({photos.length})</span>}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-3 pt-4 sm:px-6">
        {loading ? (
          <div className="grid place-items-center py-24">
            <Spinner className="h-8 w-8" />
          </div>
        ) : loadError ? (
          <div className="mx-auto max-w-sm rounded-3xl bg-white/70 p-6 text-center">
            <p className="text-sm text-plum">{loadError}</p>
            <button type="button" onClick={reload} className="mx-auto mt-3 flex items-center gap-1.5 text-sm font-semibold text-rose">
              <RefreshCw size={15} aria-hidden /> Reintentar
            </button>
          </div>
        ) : (
          <div className={`mx-auto ${tab === 'gallery' ? 'max-w-5xl' : 'max-w-3xl'}`}>
            {tab === 'upload' && (
              <UploadSection
                colors={colors}
                notify={notify}
                onCreated={(photo) => setPhotos((list) => [photo, ...list])}
                onCreateColor={addColor}
                onDeleteColor={removeColor}
              />
            )}
            {tab === 'gallery' && (
              <GallerySection photos={photos} colors={colors} onCreateColor={addColor} notify={notify} onChange={setPhotos} />
            )}
            {tab === 'services' && (
              <ServicesSection
                services={services}
                settings={settings}
                notify={notify}
                onServicesChange={setServices}
                onSettingsChange={setSettings}
              />
            )}
            {tab === 'contact' && <ContactSection settings={settings} notify={notify} onSettingsChange={setSettings} />}
          </div>
        )}
      </main>

      <ToastStack toasts={toasts} />
    </div>
  )
}
