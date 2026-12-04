/**
 * Tipos de dominio de Book Nails.
 * Coinciden 1:1 con las tablas de supabase/schema.sql: photos, services, settings.
 */

/** photos.category — 'work' = Mis Trabajos · 'reference' = Referencias */
export type PhotoCategory = 'work' | 'reference'

/** photos.color → colors.slug (ej. 'blancas', 'moradas' o uno agregado a mano). */
export type PhotoColor = string

/** Fila de `colors`. */
export interface NailColor {
  slug: string
  label: string
  /** Color de muestra, formato #RRGGBB. */
  hex: string
  sort_order: number
  created_at: string
}

export interface NewColorInput {
  label: string
  hex: string
}

/** Fila de `photos`. */
export interface Photo {
  id: string
  title: string | null
  notes: string | null
  category: PhotoCategory
  color: PhotoColor
  /** URL pública del bucket `gallery`. */
  image_url: string
  /** Ruta dentro del bucket (para borrar el archivo). */
  image_path: string
  created_at: string
}

/** Fila de `services`. */
export interface Service {
  id: string
  name: string
  /** Texto libre, ej. "$20.000". */
  price: string | null
  description: string | null
  left_image_url: string | null
  right_image_url: string | null
  is_active: boolean
  sort_order: number
  created_at: string
}

/** Fila única de `settings` (id = 1). */
export interface Settings {
  id: number
  /** Formato internacional sin "+" ni espacios, ej. 549351... */
  whatsapp_number: string
  instagram_url: string | null
  tiktok_url: string | null
  show_prices: boolean
  updated_at: string
}

/* ---------- Tipos de entrada (admin) ---------- */

export type PhotoUpdate = Partial<Pick<Photo, 'title' | 'notes' | 'category' | 'color'>>

export interface NewPhotoInput {
  file: File
  category: PhotoCategory
  color: PhotoColor
  title?: string
  notes?: string
}

export interface ServiceInput {
  name: string
  price: string | null
  description: string | null
  is_active: boolean
  sort_order: number
  left_image_url: string | null
  right_image_url: string | null
}

export type SettingsUpdate = Partial<Pick<Settings, 'whatsapp_number' | 'instagram_url' | 'tiktok_url' | 'show_prices'>>

/* ---------- Solo UI ---------- */

export type GalleryFilter = 'todas' | PhotoCategory
export type ColorFilter = 'todos' | PhotoColor

export interface BookingRequest {
  name: string
  service: Service | null
  photo: Photo | null
  day: string
  timeSlot: string
}
