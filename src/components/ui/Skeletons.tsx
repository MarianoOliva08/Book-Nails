/** Placeholders con brillo suave mientras carga el catálogo. */
const shimmer =
  'relative overflow-hidden bg-white/45 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/70 before:to-transparent'

export function GallerySkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`aspect-[5/4] rounded-2xl ring-1 ring-white/60 ${shimmer}`} />
      ))}
    </div>
  )
}

export function CombosSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div aria-hidden className="mx-auto mt-4 grid max-w-5xl grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-8">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center pl-2">
          <div className={`z-10 h-[5.5rem] w-[5.5rem] shrink-0 rounded-full ring-4 ring-white/60 ${shimmer}`} />
          <div className={`-ml-10 h-[4.6rem] flex-1 rounded-2xl ${shimmer}`} />
        </div>
      ))}
    </div>
  )
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`inline-block h-6 w-6 animate-spin rounded-full border-2 border-rose/25 border-t-rose ${className}`}
    />
  )
}

export function FullScreenLoader({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`grid min-h-dvh place-items-center ${dark ? 'bg-ink' : 'bg-petal'}`}>
      <Spinner className="h-8 w-8" />
    </div>
  )
}
