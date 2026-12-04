import { createClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from './env'

/**
 * Cliente de Supabase. Credenciales SOLO desde variables de entorno.
 * App.tsx muestra una pantalla de ayuda si faltan, antes de importar este módulo.
 */
if (!isSupabaseConfigured) {
  throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env.local')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
})

/** Bucket de Storage para todas las imágenes. */
export const GALLERY_BUCKET = 'gallery'
