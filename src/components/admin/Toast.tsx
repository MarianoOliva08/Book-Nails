import { CheckCircle2, CircleAlert } from 'lucide-react'

export interface ToastMessage {
  id: number
  kind: 'success' | 'error'
  text: string
}

export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex max-w-md animate-sheet-up items-start gap-2 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${
            t.kind === 'success' ? 'bg-ink text-white ring-1 ring-gold/60' : 'bg-white text-rose-deep ring-2 ring-rose/50'
          }`}
        >
          {t.kind === 'success' ? (
            <CheckCircle2 size={18} className="mt-px shrink-0 text-gold" aria-hidden />
          ) : (
            <CircleAlert size={18} className="mt-px shrink-0" aria-hidden />
          )}
          {t.text}
        </div>
      ))}
    </div>
  )
}
