import type { NextConfig } from 'next';

// STATIC_EXPORT=1 : export statique pour GitHub Pages (voir scripts/build-pages.mjs)
const staticExport = process.env.STATIC_EXPORT === '1';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig: NextConfig = {
  ...(staticExport ? { output: 'export' as const, trailingSlash: true, basePath: basePath || undefined } : {}),
  images: {
    // Pas de serveur d'optimisation d'images sur un hébergement statique
    unoptimized: staticExport,
    formats: ['image/avif', 'image/webp'],
    // Photos Unsplash servies depuis leur CDN (recommandé par la licence Unsplash)
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
};

export default nextConfig;
