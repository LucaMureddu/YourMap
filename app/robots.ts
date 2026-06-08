import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/'],
        disallow: [
          '/dashboard',
          '/(dashboard)/',
          '/[mapId]/',
          '/api/',
        ],
      },
    ],
  sitemap: 'https://yourmap.example.com/sitemap.xml',
  }
}