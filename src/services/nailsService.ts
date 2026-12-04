import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/env'
import { compressImage, fileExtension } from '../lib/image'
import { slugify } from '../lib/labels'
import { GALLERY_BUCKET, supabase } from '../lib/supabase'
import type {
  NailColor,
  NewColorInput,
  NewPhotoInput,
  Photo,
  PhotoUpdate,
  Service,
  ServiceInput,
  Settings,
  SettingsUpdate,
} from '../types'

/**
 * Acceso a datos de Book Nails (Supabase).
 * Lectura pública: photos, services, settings.
 * Escritura: requiere sesión (RLS en supabase/schema.sql).
 */

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  whatsapp_number: '',
  instagram_url: '',
  tiktok_url: '',
  show_prices: true,
  updated_at: new Date(0).toISOString(),
}

function fail(action: string, error: { message: string } | null): never {
  throw new Error(`${action}: ${error?.message ?? 'error desconocido'}`)
}

/* ============================ Lectura ============================ */

export async function getPhotos(): Promise<Photo[]> {
  const { data, error } = await supabase.from('photos').select('*').order('created_at', { ascending: false })
  if (error) fail('No se pudieron cargar las fotos', error)
  return data as Photo[]
}

/** Servicios. Por defecto solo los activos (vista pública). */
export async function getServices({ includeInactive = false } = {}): Promise<Service[]> {
  let query = supabase.from('services').select('*')
  if (!includeInactive) query = query.eq('is_active', true)
  const { data, error } = await query.order('sort_order', { ascending: true }).order('created_at', { ascending: true })
  if (error) fail('No se pudieron cargar los servicios', error)
  return data as Service[]
}

export async function getSettings(): Promise<Settings> {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle()
  if (error) fail('No se pudo cargar la configuración', error)
  return { ...DEFAULT_SETTINGS, ...(data as Settings | null) }
}

export async function getColors(): Promise<NailColor[]> {
  const { data, error } = await supabase
    .from('colors')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) fail('No se pudieron cargar los colores', error)
  return data as NailColor[]
}

/* ============================ Colores (admin) ============================ */

export async function createColor(input: NewColorInput): Promise<NailColor> {
  const label = input.label.trim()
  const slug = slugify(label)
  if (!slug) throw new Error('Escribí un nombre para el color.')

  const { data, error } = await supabase
    .from('colors')
    .insert({ slug, label: label.charAt(0).toUpperCase() + label.slice(1), hex: input.hex.toLowerCase() })
    .select()
    .single()
  if (error) {
    if (error.code === '23505') throw new Error(`Ya existe un color llamado “${label}”.`)
    fail('No se pudo crear el color', error)
  }
  return data as NailColor
}

export async function deleteColor(slug: string): Promise<void> {
  const { error } = await supabase.from('colors').delete().eq('slug', slug)
  if (error) {
    if (error.code === '23503') throw new Error('Ese color está usado en alguna foto. Cambiá esas fotos de color antes de borrarlo.')
    fail('No se pudo borrar el color', error)
  }
}

/* ============================ Storage ============================ */

/** Sube una imagen (comprimida) al bucket y devuelve su ruta y URL pública. */
export async function uploadImage(file: File, folder: 'photos' | 'services'): Promise<{ path: string; url: string }> {
  const compressed = await compressImage(file)
  const path = `${folder}/${crypto.randomUUID()}.${fileExtension(compressed)}`

  const { error } = await supabase.storage.from(GALLERY_BUCKET).upload(path, compressed, {
    cacheControl: '31536000',
    contentType: compressed.type || undefined,
    upsert: false,
  })
  if (error) fail('No se pudo subir la imagen', error)

  const { data } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(path)
  return { path, url: data.publicUrl }
}

/**
 * Trae una imagen desde un link (Pinterest, Google/Chrome, Instagram, web…)
 * usando la Edge Function `fetch-image` (evita los bloqueos CORS del navegador
 * y saca la imagen principal cuando el link es de una página).
 */
export async function fetchImageFromUrl(url: string): Promise<File> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Tu sesión venció. Volvé a iniciar sesión.')

  let res: Response
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/fetch-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify({ url }),
    })
  } catch {
    throw new Error('No se pudo conectar para traer la imagen. Revisá internet.')
  }

  if (res.status === 404) {
    throw new Error('Falta activar la función “fetch-image” en Supabase (ver README → Subir desde link).')
  }
  const type = res.headers.get('content-type') ?? ''
  if (!res.ok || !type.startsWith('image/')) {
    let message = 'No se pudo traer la imagen de ese link.'
    try {
      const body = (await res.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      /* respuesta no JSON */
    }
    throw new Error(message)
  }

  const blob = await res.blob()
  const ext = type.split('/')[1]?.split(';')[0] || 'jpg'
  return new File([blob], `link.${ext}`, { type: blob.type || type })
}

/** Borra archivos del bucket (ignora rutas vacías). */
export async function removeImages(paths: (string | null | undefined)[]): Promise<void> {
  const clean = paths.filter((p): p is string => Boolean(p))
  if (clean.length === 0) return
  const { error } = await supabase.storage.from(GALLERY_BUCKET).remove(clean)
  if (error) console.warn('No se pudieron borrar algunos archivos del Storage:', error.message)
}

/** Obtiene la ruta interna a partir de una URL pública del bucket (o null si es externa). */
export function pathFromPublicUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const marker = `/storage/v1/object/public/${GALLERY_BUCKET}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split('?')[0])
}

/* ============================ Fotos (admin) ============================ */

export async function createPhoto(input: NewPhotoInput): Promise<Photo> {
  const { path, url } = await uploadImage(input.file, 'photos')

  const { data, error } = await supabase
    .from('photos')
    .insert({
      category: input.category,
      color: input.color,
      title: input.title?.trim() || null,
      notes: input.notes?.trim() || null,
      image_url: url,
      image_path: path,
    })
    .select()
    .single()

  if (error) {
    await removeImages([path]) // no dejar archivos huérfanos
    fail('No se pudo guardar la foto', error)
  }
  return data as Photo
}

export async function updatePhoto(id: string, changes: PhotoUpdate): Promise<Photo> {
  const { data, error } = await supabase.from('photos').update(changes).eq('id', id).select().single()
  if (error) fail('No se pudo actualizar la foto', error)
  return data as Photo
}

/** Elimina el registro y luego el archivo del Storage. */
export async function deletePhoto(photo: Photo): Promise<void> {
  const { error } = await supabase.from('photos').delete().eq('id', photo.id)
  if (error) fail('No se pudo eliminar la foto', error)
  await removeImages([photo.image_path])
}

/* ============================ Servicios (admin) ============================ */

export async function createService(input: ServiceInput): Promise<Service> {
  const { data, error } = await supabase.from('services').insert(input).select().single()
  if (error) fail('No se pudo crear el servicio', error)
  return data as Service
}

export async function updateService(id: string, input: Partial<ServiceInput>): Promise<Service> {
  const { data, error } = await supabase.from('services').update(input).eq('id', id).select().single()
  if (error) fail('No se pudo actualizar el servicio', error)
  return data as Service
}

export async function deleteService(service: Service): Promise<void> {
  const { error } = await supabase.from('services').delete().eq('id', service.id)
  if (error) fail('No se pudo eliminar el servicio', error)
  await removeImages([pathFromPublicUrl(service.left_image_url), pathFromPublicUrl(service.right_image_url)])
}

/* ============================ Configuración (admin) ============================ */

export async function updateSettings(changes: SettingsUpdate): Promise<Settings> {
  const { data, error } = await supabase
    .from('settings')
    .upsert({ id: 1, ...changes }, { onConflict: 'id' })
    .select()
    .single()
  if (error) fail('No se pudo guardar la configuración', error)
  return data as Settings
}
