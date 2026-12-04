import { Heart } from 'lucide-react'
import { photoTitle } from '../../lib/labels'
import { SEO } from '../../lib/seo'
import type { Photo } from '../../types'

interface PhotoCardProps {
  photo: Photo
  index: number
  favorite: boolean
  onOpen: (photo: Photo) => void
  onToggleFavorite: (id: string) => void
}

export function PhotoCard({ photo, index, favorite, onOpen, onToggleFavorite }: PhotoCardProps) {
  const title = photoTitle(photo)
  return (
    <div
      className="group relative aspect-[5/4] animate-fade-up overflow-hidden rounded-2xl bg-blush shadow-[0_8px_20px_-10px_rgba(107,30,63,0.45)] ring-1 ring-white/60"
      style={{ animationDelay: `${Math.min(index, 14) * 40}ms` }}
    >
      <button
        type="button"
        onClick={() => onOpen(photo)}
        aria-label={`Ver ${title}`}
        className="absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-rose"
      >
        <img
          src={photo.image_url}
          alt={`${title} · diseño de uñas ${photo.color} – ${SEO.brand}, ${SEO.city}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
        <span className="absolute bottom-2 left-2 max-w-[70%] truncate rounded-full bg-black/35 px-2.5 py-1 text-left text-[0.72rem] font-medium text-white backdrop-blur-sm sm:bottom-3 sm:left-3 sm:text-sm">
          {title}
        </span>
      </button>
      <button
        type="button"
        onClick={() => onToggleFavorite(photo.id)}
        aria-pressed={favorite}
        aria-label={favorite ? `Quitar ${title} de favoritos` : `Marcar ${title} como favorito`}
        className="absolute bottom-1.5 right-1.5 grid h-9 w-9 place-items-center rounded-full text-white transition hover:scale-110 sm:bottom-2 sm:right-2"
      >
        <Heart size={24} strokeWidth={1.8} className={`drop-shadow transition ${favorite ? 'fill-rose text-rose' : ''}`} aria-hidden />
      </button>
    </div>
  )
}
