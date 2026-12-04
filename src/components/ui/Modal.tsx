import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  /** Oculta visualmente el título (sigue disponible para lectores de pantalla). */
  hideTitle?: boolean
  children: ReactNode
  className?: string
}

/** Modal accesible: hoja inferior en celular, centrado en escritorio. */
export function Modal({ open, onClose, title, hideTitle, children, className = '' }: ModalProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-ink/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative max-h-[92dvh] w-full animate-sheet-up overflow-y-auto rounded-t-[2rem] bg-surface shadow-2xl outline-none sm:max-w-lg sm:rounded-[2rem] ${className}`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-surface/95 px-5 pb-2 pt-4 backdrop-blur">
          <h2 id={titleId} className={hideTitle ? 'sr-only' : 'font-serif text-xl font-semibold text-plum'}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-blush text-plum transition hover:bg-rose-soft"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
