import type { NextConfig } from 'next';
import { mediaWidths } from './src/lib/media-urls';

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [...mediaWidths],
    imageSizes: [],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value:
              "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://embed.figma.com https://codepen.io https://w.soundcloud.com https://www.tiktok.com",
          },
        ],
      },
      {
        source: '/:path*',
        ...(process.env.VERCEL_ENV === 'production'
          ? { missing: [{ type: 'host' as const, value: 'wbk-mgzn\\.de' }] }
          : {}),
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default config;
