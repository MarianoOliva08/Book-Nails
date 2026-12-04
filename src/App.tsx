import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { FullScreenLoader } from './components/ui/Skeletons'
import { isSupabaseConfigured } from './lib/env'
import { ConfigMissing } from './pages/ConfigMissing'

// Carga diferida: el panel admin no se descarga en la vista pública.
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const AdminRoute = lazy(() => import('./pages/admin/AdminRoute'))

function App() {
  if (!isSupabaseConfigured) return <ConfigMissing />

  return (
    <BrowserRouter>
      <Suspense fallback={<FullScreenLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
