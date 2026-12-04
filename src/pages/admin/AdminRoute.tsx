import { RequireAuth } from '../../components/admin/RequireAuth'
import { AdminPage } from './AdminPage'

/** /admin protegido: sin sesión redirige a /login. */
export default function AdminRoute() {
  return (
    <RequireAuth>
      <AdminPage />
    </RequireAuth>
  )
}
