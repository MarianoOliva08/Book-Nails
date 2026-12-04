import { Crown, Heart } from 'lucide-react'

/** Placeholder del logo Rossi Nails (reemplazable por /assets/logo.png). */
export function BrandLogo() {
  return (
    <div className="relative flex select-none flex-col items-center" aria-label="Rossi Nails">
      <div className="relative pt-3">
        <Crown
          size={26}
          strokeWidth={1.6}
          className="absolute left-1/2 top-0 -translate-x-[15%] fill-gold/40 text-gold sm:scale-125"
          aria-hidden
        />
        <span className="block font-script text-[4.6rem] leading-[0.95] text-rose [text-shadow:0_2px_14px_rgba(232,93,136,0.45)] sm:text-[6rem]">
          Rossi
        </span>
        <Heart
          size={24}
          strokeWidth={2}
          className="absolute -right-6 top-1 rotate-12 text-rose sm:-right-8 sm:scale-125"
          aria-hidden
        />
      </div>
      <span className="-mt-4 ml-16 bg-gradient-to-b from-gold-light via-gold to-[#a8842a] bg-clip-text font-serif text-[2.4rem] font-semibold leading-none tracking-[0.04em] text-transparent sm:-mt-5 sm:ml-24 sm:text-[3.1rem]">
        NAILS
      </span>
    </div>
  )
}
