import { RequireAuth } from '../../components/admin/RequireAuth'
import { usePageMeta } from '../../hooks/usePageMeta'
import { AdminPage } from './AdminPage'

/** /admin protegido: sin sesión redirige a /login. */
export default function AdminRoute() {
  usePageMeta('Panel · Rossi Nails', { noindex: true })
  return (
    <RequireAuth>
      <AdminPage />
    </RequireAuth>
  )
}
