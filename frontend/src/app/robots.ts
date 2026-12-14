import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://pagaarusa.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/seeker/*',
          '/employer/*',
          '/admin/*',
          '/api/*',
          '/settings/*',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/seeker/*',
          '/employer/*',
          '/admin/*',
          '/api/*',
        ],
      },
      {
        userAgent: ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'],
        allow: '/',
        disallow: [
          '/seeker/*',
          '/employer/*',
          '/admin/*',
          '/api/*',
          '/settings/*',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

