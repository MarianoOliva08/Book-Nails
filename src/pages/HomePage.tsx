import { RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  BookingButton,
  BookingModal,
  ColorFilterBar,
  ComboSection,
  Footer,
  GalleryGrid,
  GalleryTabs,
  Hero,
  PhotoModal,
} from '../components'
import { AboutSection } from '../components/layout/AboutSection'
import { GallerySkeleton } from '../components/ui/Skeletons'
import { useCatalog } from '../hooks/useCatalog'
import { usePageMeta } from '../hooks/usePageMeta'
import { COMBOS_TITLE } from '../lib/brand'
import { colorLabel as labelOf, GALLERY_TABS } from '../lib/labels'
import { SEO } from '../lib/seo'
import { updateBusinessStructuredData } from '../lib/structuredData'
import type { GalleryFilter, Photo, Service } from '../types'

interface BookingState {
  open: boolean
  serviceId: string | null
  photo: Photo | null
}

function countByColor(list: Photo[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const p of list) counts[p.color] = (counts[p.color] ?? 0) + 1
  return counts
}

export function HomePage() {
  const { photos, services, colors, settings, loading, error, reload } = useCatalog()
  const [filter, setFilter] = useState<GalleryFilter>('todas')
  const [color, setColor] = useState<string>('todos')
  const [viewing, setViewing] = useState<Photo | null>(null)
  const [booking, setBooking] = useState<BookingState>({ open: false, serviceId: null, photo: null })
  const galleryRef = useRef<HTMLElement>(null)

  usePageMeta(SEO.title)
  useEffect(() => {
    if (!loading) updateBusinessStructuredData(settings, services)
  }, [loading, settings, services])

  // Filtro combinado: categoría (pestaña) + color
  const byCategory = useMemo(
    () => (filter === 'todas' ? photos : photos.filter((p) => p.category === filter)),
    [photos, filter],
  )
  const filtered = useMemo(
    () => (color === 'todos' ? byCategory : byCategory.filter((p) => p.color === color)),
    [byCategory, color],
  )
  const colorTotals = useMemo(() => countByColor(photos), [photos])
  const colorCounts = useMemo(() => countByColor(byCategory), [byCategory])

  // Link directo a un diseño (?d=<id>), usado en el mensaje de WhatsApp
  const [searchParams, setSearchParams] = useSearchParams()
  const deepId = searchParams.get('d')
  const deepPhoto = deepId && !loading ? (photos.find((p) => p.id.startsWith(deepId)) ?? null) : null
  const shownPhoto = viewing ?? deepPhoto
  const closePhoto = () => {
    setViewing(null)
    if (deepId) setSearchParams({}, { replace: true })
  }

  const scrollToGallery = () => {
    const el = galleryRef.current
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const changeFilter = (value: GalleryFilter) => {
    setFilter(value)
    scrollToGallery()
  }
  const changeColor = (value: string) => {
    setColor(value)
    scrollToGallery()
  }
  const clearFilters = () => {
    setFilter('todas')
    setColor('todos')
  }
  const openBooking = (serviceId: string | null, photo: Photo | null) => setBooking({ open: true, serviceId, photo })

  const filtersActive = filter !== 'todas' || color !== 'todos'
  const tabLabel = GALLERY_TABS.find((t) => t.value === filter)?.label ?? ''
  const colorLabel = labelOf(colors, color).toLowerCase()
  const emptyMessage =
    photos.length === 0
      ? 'Muy pronto vas a ver acá nuestros diseños 💅'
      : color === 'todos'
        ? 'Todavía no hay fotos en esta sección.'
        : filter === 'todas'
          ? `Todavía no hay uñas ${colorLabel}.`
          : `No hay uñas ${colorLabel} en “${tabLabel}”.`

  return (
    <div className="min-h-dvh overflow-x-clip bg-gradient-to-b from-petal via-[#fbe3ec] to-petal-deep">
      <Hero settings={settings} />

      <main className="relative">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {error && (
            <div className="mx-auto mb-4 flex max-w-md items-center justify-between gap-3 rounded-2xl bg-white/70 px-4 py-3 text-sm text-plum ring-1 ring-rose/30">
              <span>{error}</span>
              <button type="button" onClick={reload} className="flex shrink-0 items-center gap-1 font-semibold text-rose">
                <RefreshCw size={14} aria-hidden /> Reintentar
              </button>
            </div>
          )}

          <section ref={galleryRef} aria-label="Galería" aria-busy={loading}>
            <div className="sticky top-0 z-30 -mx-4 bg-petal/85 px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6">
              <GalleryTabs value={filter} onChange={changeFilter} />
              <div className="mt-2.5">
                <ColorFilterBar value={color} onChange={changeColor} colors={colors} totals={colorTotals} counts={colorCounts} />
              </div>
            </div>
            <div className="pt-2">
              {loading ? (
                <GallerySkeleton />
              ) : (
                <GalleryGrid
                  photos={filtered}
                  filterKey={`${filter}-${color}`}
                  emptyMessage={emptyMessage}
                  onClearFilters={filtersActive ? clearFilters : undefined}
                  onOpen={setViewing}
                />
              )}
            </div>
          </section>

          <ComboSection
            title={COMBOS_TITLE}
            services={services}
            loading={loading}
            showPrices={settings.show_prices}
            onSelect={(service: Service) => openBooking(service.id, null)}
          />
          <AboutSection />
        </div>

        <Footer />
      </main>

      <BookingButton onClick={() => openBooking(null, null)} />

      <PhotoModal
        photo={shownPhoto}
        onClose={closePhoto}
        onWantDesign={(photo) => {
          closePhoto()
          openBooking(null, photo)
        }}
      />

      <BookingModal
        open={booking.open}
        onClose={() => setBooking((b) => ({ ...b, open: false }))}
        services={services}
        photos={photos}
        settings={settings}
        initialServiceId={booking.serviceId}
        initialPhoto={booking.photo}
      />
    </div>
  )
}
