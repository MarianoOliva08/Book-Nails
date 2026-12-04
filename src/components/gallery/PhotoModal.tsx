import { CATEGORY_LABEL, photoTitle } from '../../lib/labels'
import type { Photo } from '../../types'
import { NailPolishIcon } from '../icons/BrandIcons'
import { Modal } from '../ui/Modal'

interface PhotoModalProps {
  photo: Photo | null
  onClose: () => void
  onWantDesign: (photo: Photo) => void
}

export function PhotoModal({ photo, onClose, onWantDesign }: PhotoModalProps) {
  const title = photo ? photoTitle(photo) : 'Diseño'
  return (
    <Modal open={photo !== null} onClose={onClose} title={title} hideTitle>
      {photo && (
        <div className="px-5 pb-6">
          <div className="overflow-hidden rounded-2xl bg-blush">
            <img src={photo.image_url} alt={title} className="max-h-[60dvh] w-full object-contain" />
          </div>
          <div className="mt-4 space-y-2">
            <span className="inline-block rounded-full bg-blush px-3 py-1 text-xs font-medium text-rose ring-1 ring-rose/20">
              {CATEGORY_LABEL[photo.category]}
            </span>
            <h3 className="font-serif text-2xl font-semibold text-plum">{title}</h3>
            {photo.notes && <p className="text-sm leading-relaxed text-ink/70">{photo.notes}</p>}
          </div>
          <button
            type="button"
            onClick={() => onWantDesign(photo)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose to-rose-deep py-3.5 font-semibold text-white shadow-lg shadow-rose/30 transition hover:brightness-105 active:scale-[0.99]"
          >
            <NailPolishIcon size={21} strokeWidth={1.9} />
            Quiero este diseño
          </button>
        </div>
      )}
    </Modal>
  )
}
