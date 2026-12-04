/** Se muestra si faltan las variables de Supabase en .env.local. */
export function ConfigMissing() {
  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-6 text-center">
      <div className="max-w-md space-y-3 rounded-3xl p-6 ring-1 ring-gold/40">
        <p className="font-script text-5xl text-rose">Rossi</p>
        <h1 className="font-serif text-xl text-white">Falta configurar Supabase</h1>
        <p className="text-sm leading-relaxed text-white/65">
          Copiá <code className="text-gold">.env.example</code> como <code className="text-gold">.env.local</code>, completá{' '}
          <code className="text-gold">VITE_SUPABASE_URL</code> y <code className="text-gold">VITE_SUPABASE_ANON_KEY</code> y reiniciá{' '}
          <code className="text-gold">npm run dev</code>.
        </p>
      </div>
    </div>
  )
}
