import { ArrowLeft, Eye, EyeOff, LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { inputClass, primaryButton } from '../components/admin/styles'
import { GoldSparkles } from '../components/decor/Sparkles'
import { BrandLogo } from '../components/layout/BrandLogo'
import { FullScreenLoader } from '../components/ui/Skeletons'
import { usePageMeta } from '../hooks/usePageMeta'
import { useSession } from '../hooks/useSession'
import { supabase } from '../lib/supabase'

function loginError(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Email o contraseña incorrectos.'
  if (/email not confirmed/i.test(message)) return 'Tenés que confirmar el email antes de ingresar.'
  if (/failed to fetch|network/i.test(message)) return 'Sin conexión. Intentá de nuevo.'
  if (/rate limit|too many/i.test(message)) return 'Demasiados intentos. Esperá un momento.'
  if (/secret api key|forbidden use/i.test(message))
    return 'En .env.local está la clave SECRETA. Usá la "Publishable key" (o "anon") y reiniciá npm run dev.'
  if (/legacy api keys are disabled/i.test(message))
    return 'Las claves "legacy" están desactivadas. Usá la "Publishable key" en .env.local y reiniciá npm run dev.'
  if (/invalid api key|no api key|apikey/i.test(message))
    return 'La clave de Supabase en .env.local no es válida. Revisá VITE_SUPABASE_ANON_KEY y reiniciá npm run dev.'
  if (/user not found|signups not allowed/i.test(message)) return 'Ese usuario no existe en Supabase Auth.'
  return `No se pudo iniciar sesión. Detalle: ${message}`
}

export function LoginPage() {
  usePageMeta('Ingresar · Rossi Nails', { noindex: true })
  const session = useSession()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (session === undefined) return <FullScreenLoader dark />
  if (session) return <Navigate to="/admin" replace />

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setLoading(false)
    if (authError) {
      console.error('Supabase Auth:', authError)
      setError(loginError(authError.message))
      return
    }
    navigate('/admin', { replace: true })
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-ink px-5 py-10">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-10 h-72 w-80 -translate-x-1/2 rounded-full bg-rose/20 blur-3xl" />
      <GoldSparkles />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[2rem] bg-white/[0.06] p-6 ring-1 ring-gold/40 backdrop-blur-md"
          noValidate
        >
          <div className="text-center">
            <h1 className="font-serif text-2xl text-white">Panel de administración</h1>
            <p className="mt-1 text-sm text-white/55">Ingresá con tu cuenta</p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-white/80">Email</span>
            <input
              type="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              inputMode="email"
              required
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-white/80">Contraseña</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className={`${inputClass} pr-12`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink/50 hover:text-rose"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="rounded-2xl bg-rose/15 px-4 py-2.5 text-sm text-rose-soft ring-1 ring-rose/40">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading || !email || !password} className={`${primaryButton} w-full`}>
            <LogIn size={18} aria-hidden />
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <Link to="/" className="mx-auto mt-6 flex w-fit items-center gap-1.5 text-sm text-white/50 transition hover:text-gold">
          <ArrowLeft size={15} aria-hidden /> Volver al catálogo
        </Link>
      </div>
    </div>
  )
}
