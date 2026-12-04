# Book Nails · Rossi Nails

Catálogo visual de manicuría mobile-first con vista pública para clientas y panel privado de administración.

## Stack

- **Vite + React 19 + TypeScript** — build estático, deploy directo en Vercel
- **React Router** — rutas `/`, `/login`, `/admin` (admin con carga diferida)
- **Tailwind CSS v4** — tokens de marca en `src/index.css`
- **Supabase** — base de datos (tablas `photos`, `services`, `settings`), Auth y Storage (bucket `gallery`)
- **Lucide React** + íconos propios de redes

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completar con las claves de Supabase
npm run dev
```

| Script            | Uso                                    |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Servidor de desarrollo                 |
| `npm run build`   | Chequeo de tipos + build de producción |
| `npm run preview` | Previsualizar el build                 |
| `npm run lint`    | Lint con oxlint                        |

## Variables de entorno

| Variable                 | Descripción                       |
| ------------------------ | --------------------------------- |
| `VITE_SUPABASE_URL`      | URL del proyecto Supabase         |
| `VITE_SUPABASE_ANON_KEY` | Clave pública `anon` del proyecto |

- Nunca usar la `service_role` key en el frontend.
- `.env`, `.env.local` y variantes están en `.gitignore`; solo se versiona `.env.example`.
- WhatsApp, Instagram, TikTok y "mostrar precios" se configuran desde `/admin` (tabla `settings`).
- En Vercel, cargar las dos variables en *Project Settings → Environment Variables*.

## Base de datos (Supabase dedicado)

El proyecto usa su **propia base de datos**. Todo el esquema está en [`supabase/schema.sql`](supabase/schema.sql)
(idempotente: se puede volver a ejecutar sin perder datos).

| Recurso    | Lectura           | Escritura                     |
| ---------- | ----------------- | ----------------------------- |
| `colors`   | pública           | solo usuarios autenticados    |
| `photos`   | pública           | solo usuarios autenticados    |
| `services` | pública           | solo usuarios autenticados    |
| `settings` | pública (1 fila)  | solo usuarios autenticados    |
| `gallery`  | pública (bucket)  | solo usuarios autenticados    |

> ⚠️ Como "autenticado" = puede editar, **las altas públicas de usuarios deben estar desactivadas**
> (Supabase → Authentication → Sign In / Providers → *Allow new users to sign up* = OFF).

## Subir desde link (Edge Function `fetch-image`)

Permite pegar un link de Pinterest, Google/Chrome, Instagram, etc. en **/admin → Subir** sin descargar la
imagen al celular. El código está en [`supabase/functions/fetch-image/index.ts`](supabase/functions/fetch-image/index.ts).

Para activarla desde el panel de Supabase:

1. **Edge Functions → Deploy a new function → Via Editor**.
2. Nombre: `fetch-image` (exacto).
3. Borrar el código de ejemplo, pegar el contenido de `index.ts` y **Deploy**.
4. En la función → **Details / Settings**: desactivar **"Verify JWT with legacy secret"** y guardar
   (la función ya verifica la sesión por su cuenta).

Solo responde a usuarios con sesión iniciada y bloquea direcciones internas.

## SEO

- Textos, ciudad y servicios: **`src/lib/seo.ts`** (un solo lugar para editar).
- En el build se completan `index.html` (título, descripción, Open Graph, datos schema.org `NailSalon`)
  y se generan `robots.txt` y `sitemap.xml`.
- La URL pública se detecta sola en Vercel. Con dominio propio, cargar `VITE_SITE_URL=https://tudominio.com`
  en las variables de entorno de Vercel y volver a publicar.
- `/login` y `/admin` llevan `noindex` (no aparecen en Google).
- Imagen para compartir: `public/og-image.jpg` (1200×630). Íconos: `public/icon-*.png`, `favicon*`.

## Estructura

```
supabase/schema.sql   Tablas, RLS, bucket y políticas de Storage (idempotente)
supabase/functions/   Edge Function fetch-image (traer imagen desde un link)
src/pages/            HomePage (/), LoginPage (/login), admin/ (/admin)
src/components/       UI pública (layout, gallery, combos, booking), admin/, ui/, decor/, icons/
src/services/         nailsService.ts — todas las consultas a Supabase
src/hooks/            useCatalog, useSession, useFavorites, useToasts
src/lib/              Cliente Supabase, env, compresión de imágenes, WhatsApp, formatos, etiquetas
src/types/            Tipos alineados 1:1 con las tablas
```

## Tokens de marca

| Token Tailwind | Color     | Uso                       |
| -------------- | --------- | ------------------------- |
| `ink`          | `#0F0F0F` | Fondo oscuro              |
| `rose`         | `#E85D88` | Acento principal          |
| `gold`         | `#D4AF37` | Detalles                  |
| `blush`        | `#FDF2F5` | Fondos claros             |
| `petal`        | `#F9DBE6` | Fondo rosado de la página |
| `plum`         | `#6B1E3F` | Títulos y precios         |
