import { Heart, Sparkle, Star, type LucideIcon } from 'lucide-react'
import { GALLERY_TABS } from '../../lib/labels'
import type { GalleryFilter } from '../../types'

const ICONS: Record<GalleryFilter, LucideIcon> = {
  todas: Sparkle,
  work: Heart,
  reference: Star,
}

interface GalleryTabsProps {
  value: GalleryFilter
  onChange: (value: GalleryFilter) => void
}

export function GalleryTabs({ value, onChange }: GalleryTabsProps) {
  return (
    <div role="tablist" aria-label="Filtrar galería" className="mx-auto grid max-w-xl grid-cols-[0.85fr_1fr_1fr] gap-2 sm:gap-3">
      {GALLERY_TABS.map((tab) => {
        const active = tab.value === value
        const Icon = ICONS[tab.value]
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2.5 text-[0.82rem] font-medium shadow-sm transition-all duration-300 min-[400px]:text-sm sm:py-3 sm:text-[0.95rem] ${
              active
                ? 'bg-ink text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)]'
                : 'bg-rose-pill/80 text-plum hover:bg-rose-pill'
            }`}
          >
            <Icon
              size={17}
              strokeWidth={1.8}
              className={active ? 'fill-gold text-gold' : 'text-plum'}
              aria-hidden
            />
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
