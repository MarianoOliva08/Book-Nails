// Supabase Edge Function: fetch-image
// ---------------------------------------------------------------------------
// Trae una imagen desde un link (Pinterest, Google/Chrome, Instagram, web) para
// que la administradora no tenga que descargarla en el celular.
//   - Solo usuarios con sesión iniciada (se valida el token contra Supabase Auth).
//   - Si el link es una página, toma su imagen principal (og:image).
//   - Devuelve la imagen tal cual; la app la comprime y la sube al bucket.
// ---------------------------------------------------------------------------

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MAX_BYTES = 10 * 1024 * 1024
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })
}

/** Bloquea direcciones internas (evita usar la función para espiar la red). */
function isPublicHttpUrl(raw: string): URL | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const host = url.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
    host.startsWith('[') ||
    !host.includes('.')
  ) {
    return null
  }
  return url
}

/** Links de Google Imágenes: la imagen real viene en ?imgurl= */
function unwrapKnownLinks(url: URL): URL {
  const inner = url.searchParams.get('imgurl') ?? url.searchParams.get('mediaurl')
  if (inner) return isPublicHttpUrl(inner) ?? url
  return url
}

function decodeHtml(value: string): string {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x2F;/gi, '/')
}

/** Busca la imagen principal de una página HTML. */
export function findMainImage(html: string, pageUrl: string): string | null {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? []
  const wanted = ['og:image:secure_url', 'og:image', 'twitter:image', 'twitter:image:src']
  for (const key of wanted) {
    for (const tag of metas) {
      const prop = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase()
      const content = /content\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]
      if (prop === key && content) {
        try {
          return new URL(decodeHtml(content), pageUrl).href
        } catch {
          /* sigue buscando */
        }
      }
    }
  }
  const link = /<link\b[^>]*rel\s*=\s*["']image_src["'][^>]*href\s*=\s*["']([^"']+)["']/i.exec(html)?.[1]
  if (link) {
    try {
      return new URL(decodeHtml(link), pageUrl).href
    } catch {
      return null
    }
  }
  return null
}

async function download(url: URL, accept: string): Promise<Response> {
  return await fetch(url.href, {
    redirect: 'follow',
    headers: { 'User-Agent': UA, Accept: accept, 'Accept-Language': 'es-AR,es;q=0.9,en;q=0.8' },
    signal: AbortSignal.timeout(15000),
  })
}

async function readLimited(res: Response): Promise<Uint8Array | null> {
  const declared = Number(res.headers.get('content-length') ?? '0')
  if (declared > MAX_BYTES) return null
  const reader = res.body?.getReader()
  if (!reader) return new Uint8Array()
  const chunks: Uint8Array[] = []
  let total = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.length
    if (total > MAX_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const out = new Uint8Array(total)
  let offset = 0
  for (const c of chunks) {
    out.set(c, offset)
    offset += c.length
  }
  return out
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405)

  // 1) Solo la administradora (sesión válida en Supabase Auth)
  const authorization = req.headers.get('Authorization') ?? ''
  const apikey = req.headers.get('apikey') ?? ''
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  if (!supabaseUrl || !authorization.startsWith('Bearer ')) return json({ error: 'No autorizado' }, 401)
  const who = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { Authorization: authorization, apikey } })
  if (!who.ok) return json({ error: 'Tu sesión venció. Volvé a iniciar sesión.' }, 401)

  // 2) Validar el link
  let body: { url?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Pedido inválido' }, 400)
  }
  const first = isPublicHttpUrl(String(body.url ?? '').trim())
  if (!first) return json({ error: 'El link no es válido o no es una página pública.' }, 400)
  let target = unwrapKnownLinks(first)

  try {
    // 3) Descargar; si es una página, buscar su imagen principal
    let res = await download(target, 'image/avif,image/webp,image/*,text/html;q=0.8,*/*;q=0.5')
    let type = (res.headers.get('content-type') ?? '').toLowerCase()

    if (res.ok && type.includes('text/html')) {
      const html = (await res.text()).slice(0, 3_000_000)
      const found = findMainImage(html, res.url || target.href)
      const next = found ? isPublicHttpUrl(found) : null
      if (!next) return json({ error: 'No encontré una imagen en ese link. Probá con “Copiar dirección de imagen”.' }, 422)
      target = next
      res = await download(target, 'image/avif,image/webp,image/*,*/*;q=0.5')
      type = (res.headers.get('content-type') ?? '').toLowerCase()
    }

    if (!res.ok) return json({ error: `La página respondió con error (${res.status}). Probá con otro link.` }, 422)
    if (!type.startsWith('image/') || type.includes('svg')) {
      return json({ error: 'Ese link no es una imagen. Probá con “Copiar dirección de imagen”.' }, 422)
    }

    const bytes = await readLimited(res)
    if (!bytes) return json({ error: 'La imagen pesa más de 10 MB.' }, 413)
    if (bytes.length === 0) return json({ error: 'La imagen está vacía.' }, 422)

    return new Response(bytes, {
      status: 200,
      headers: { ...CORS, 'Content-Type': type.split(';')[0], 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    const timeout = err instanceof DOMException && err.name === 'TimeoutError'
    return json({ error: timeout ? 'La página tardó demasiado en responder.' : 'No se pudo descargar la imagen de ese link.' }, 502)
  }
})
