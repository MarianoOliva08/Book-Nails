import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useSession } from '../../hooks/useSession'
import { FullScreenLoader } from '../ui/Skeletons'

/** Protege rutas privadas: sin sesión → /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession()
  if (session === undefined) return <FullScreenLoader dark />
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}
