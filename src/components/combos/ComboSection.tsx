import type { Service } from '../../types'
import { CombosSkeleton } from '../ui/Skeletons'
import { GoldStar } from '../decor/Sparkles'
import { ComboCard } from './ComboCard'

interface ComboSectionProps {
  title: string
  services: Service[]
  showPrices: boolean
  loading?: boolean
  onSelect: (service: Service) => void
}

export function ComboSection({ title, services, showPrices, loading, onSelect }: ComboSectionProps) {
  if (!loading && services.length === 0) return null

  return (
    <section aria-labelledby="combos-title" className="mt-8 sm:mt-12">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-gold" />
        <GoldStar className="h-6 w-6" />
        <h2 id="combos-title" className="px-1 font-script text-[3.2rem] leading-none text-[#c2457a] sm:text-6xl">
          {title}
        </h2>
        <GoldStar className="h-6 w-6" />
        <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-gold" />
      </div>

      {loading ? (
        <CombosSkeleton />
      ) : (
      <ul className="mx-auto mt-4 grid max-w-5xl grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-4">
        {services.map((service) => (
          <li key={service.id}>
            <ComboCard service={service} showPrice={showPrices} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      )}
    </section>
  )
}
