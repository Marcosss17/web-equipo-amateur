import type { MetadataRoute } from 'next'
import { URL_WEB } from '@/lib/marca'

export default function sitemap(): MetadataRoute.Sitemap {
  const rutas = [
    '',
    '/plantilla',
    '/calendario',
    '/resultados',
    '/clasificacion',
    '/estadisticas',
    '/bote',
    '/legal',
  ]
  return rutas.map((ruta) => ({ url: `${URL_WEB}${ruta}` }))
}