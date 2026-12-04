import { useCallback, useState } from 'react'
import type { ToastMessage } from '../components/admin/Toast'

let seq = 0

export type Notify = (kind: ToastMessage['kind'], text: string) => void

export function useToasts() {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const notify = useCallback<Notify>((kind, text) => {
    const id = ++seq
    setToasts((t) => [...t, { id, kind, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3200)
  }, [])
  return { toasts, notify }
}

/** Mensaje de error legible para la administradora. */
export function errorText(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  if (/row-level security|permission denied|JWT/i.test(msg)) return 'Tu sesión venció o no tenés permiso. Volvé a iniciar sesión.'
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Sin conexión. Revisá internet e intentá de nuevo.'
  if (/exceeded the maximum allowed size|Payload too large/i.test(msg)) return 'La imagen es demasiado pesada (máx. 10 MB).'
  return msg
}
