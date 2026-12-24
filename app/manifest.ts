import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MMA Pizza',
    short_name: 'MMA Pizza',
    description:
      'MMA Pizza in Ampang Jaya, Selangor — freshly baked Pizza, Shawarma, Nasi Arab, Sandwiches, Kunafa Cheese, and Roti.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1B1918',
    theme_color: '#1B1918',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  };
}
