import type { MetadataRoute } from 'next'
import { URL_WEB } from '@/lib/marca'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${URL_WEB}/sitemap.xml`,
  }
}