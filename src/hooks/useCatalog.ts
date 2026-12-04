import { useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, getColors, getPhotos, getServices, getSettings } from '../services'
import type { NailColor, Photo, Service, Settings } from '../types'

interface CatalogState {
  photos: Photo[]
  services: Service[]
  colors: NailColor[]
  settings: Settings
  loading: boolean
  error: string | null
}

async function fetchCatalog(): Promise<CatalogState> {
  const [photos, services, settings, colors] = await Promise.allSettled([
    getPhotos(),
    getServices(),
    getSettings(),
    getColors(),
  ])
  const failed = [photos, services, settings, colors].find((r): r is PromiseRejectedResult => r.status === 'rejected')
  if (failed) console.error(failed.reason)
  return {
    photos: photos.status === 'fulfilled' ? photos.value : [],
    services: services.status === 'fulfilled' ? services.value : [],
    colors: colors.status === 'fulfilled' ? colors.value : [],
    settings: settings.status === 'fulfilled' ? settings.value : DEFAULT_SETTINGS,
    loading: false,
    error: failed ? 'No pudimos cargar el catálogo. Revisá tu conexión e intentá de nuevo.' : null,
  }
}

/** Carga pública del catálogo (fotos + combos activos + configuración). */
export function useCatalog() {
  const [state, setState] = useState<CatalogState>({
    photos: [],
    services: [],
    colors: [],
    settings: DEFAULT_SETTINGS,
    loading: true,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    fetchCatalog().then((next) => {
      if (active) setState(next)
    })
    return () => {
      active = false
    }
  }, [attempt])

  const reload = () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    setAttempt((n) => n + 1)
  }

  return { ...state, reload }
}
