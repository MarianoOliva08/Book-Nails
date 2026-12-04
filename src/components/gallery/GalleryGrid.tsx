import { SearchX, Sparkles } from 'lucide-react'
import { useFavorites } from '../../hooks/useFavorites'
import type { Photo } from '../../types'
import { PhotoCard } from './PhotoCard'

interface GalleryGridProps {
  photos: Photo[]
  /** Cambia al modificar los filtros → re-monta y anima la entrada. */
  filterKey: string
  emptyMessage: string
  /** Si hay filtros activos se ofrece limpiarlos. */
  onClearFilters?: () => void
  onOpen: (photo: Photo) => void
}


export function GalleryGrid({ photos, filterKey, emptyMessage, onClearFilters, onOpen }: GalleryGridProps) {
  const { isFavorite, toggle } = useFavorites()

  if (photos.length === 0) {
    const Icon = onClearFilters ? SearchX : Sparkles
    return (
      <div className="mx-auto flex max-w-sm animate-fade-up flex-col items-center gap-3 rounded-3xl bg-white/50 px-6 py-10 text-center ring-1 ring-white/70">
        <Icon size={30} strokeWidth={1.5} className="text-rose" aria-hidden />
        <p className="font-serif text-lg text-plum">{emptyMessage}</p>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-white ring-1 ring-gold/70 transition hover:ring-gold"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    )
  }

  return (
    <div key={filterKey} className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5">
      {photos.map((photo, i) => (
        <PhotoCard key={photo.id} photo={photo} index={i} favorite={isFavorite(photo.id)} onOpen={onOpen} onToggleFavorite={toggle} />
      ))}
    </div>
  )
}
