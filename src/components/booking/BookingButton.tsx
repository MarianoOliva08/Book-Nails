import { Butterfly } from '../decor/Butterfly'
import { GoldStar } from '../decor/Sparkles'
import { WhatsAppIcon } from '../icons/BrandIcons'

export function BookingButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-petal-deep via-petal/90 to-transparent px-4 pb-[calc(env(safe-area-inset-bottom)+0.9rem)] pt-10">
      <div className="relative mx-auto max-w-md">
        <Butterfly className="absolute -left-3 -top-4 w-14 -rotate-12 opacity-90 sm:-left-20 sm:w-16" />
        <Butterfly className="absolute -right-3 -top-5 w-14 rotate-12 opacity-90 sm:-right-20 sm:w-16" from="#f8c6dc" to="#b866a8" />
        <GoldStar className="absolute -left-1 top-12 h-3 w-3 opacity-80 sm:-left-12" />
        <GoldStar className="absolute -right-1 -top-6 h-3 w-3 opacity-80 sm:-right-12" />

        <button
          type="button"
          onClick={onClick}
          className="pointer-events-auto relative mx-auto flex w-[82%] items-center justify-center gap-3 rounded-full bg-gradient-to-b from-[#222] to-ink px-6 py-3.5 font-serif text-[1.35rem] text-white shadow-[0_10px_25px_-8px_rgba(0,0,0,0.6)] ring-2 ring-gold/80 transition hover:ring-gold active:scale-[0.99] sm:w-full sm:text-2xl"
        >
          <WhatsAppIcon size={30} strokeWidth={1.7} />
          Reservar Turno
        </button>
      </div>
    </div>
  )
}
