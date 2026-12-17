import type { MetadataRoute } from 'next'
import { brand, homeTitle, paper, raceRed } from '@/lib/brand'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: homeTitle,
    short_name: brand,
    description: 'Portfolio of Simon Cheung Tak Leung - DevOps & Site Reliability Engineer',
    start_url: '/',
    display: 'standalone',
    background_color: paper,
    theme_color: raceRed,
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    categories: ['portfolio', 'developer', 'technology'],
    lang: 'en',
    orientation: 'portrait-primary',
    scope: '/',
  }
}
