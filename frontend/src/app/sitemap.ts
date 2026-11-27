import { MetadataRoute } from 'next';
import { SEO_ROLES, SEO_LOCATIONS } from '@/config/seoTaxonomy';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');
  const now = new Date();

  // Core static public marketing & SEO routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/jobs`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.95,
    },
    {
      url: `${siteUrl}/companies`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.85,
    },
    {
      url: `${siteUrl}/salaries`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/resume-analyzer`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/job-alerts`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  // Programmatic SEO landing pages: Role-based landing pages (high priority 0.9)
  const programmaticRoleRoutes: MetadataRoute.Sitemap = Object.keys(SEO_ROLES).map((roleSlug) => ({
    url: `${siteUrl}/jobs/role/${roleSlug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  // Programmatic SEO landing pages: Role + Location matrix pages (high priority 0.85)
  const programmaticLocationRoutes: MetadataRoute.Sitemap = [];
  for (const roleSlug of Object.keys(SEO_ROLES)) {
    for (const locSlug of Object.keys(SEO_LOCATIONS)) {
      programmaticLocationRoutes.push({
        url: `${siteUrl}/jobs/role/${roleSlug}/${locSlug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.85,
      });
    }
  }

  // Active individual job detail routes
  let jobRoutes: MetadataRoute.Sitemap = [];
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

    // Fetch jobs
    const jobRes = await fetch(`${apiBase}/jobs?limit=100`, { next: { revalidate: 3600 } });
    if (jobRes.ok) {
      const data = await jobRes.json();
      const jobs = data.data || data.jobs || [];
      jobRoutes = jobs.map((job: any) => ({
        url: `${siteUrl}/jobs/${job.slug || job.id}`,
        lastModified: job.updatedAt ? new Date(job.updatedAt) : now,
        changeFrequency: 'daily' as const,
        priority: 0.9,
      }));
    }

    // Fetch published blog posts
    const blogRes = await fetch(`${apiBase}/blog?limit=200&status=published`, { next: { revalidate: 3600 } });
    if (blogRes.ok) {
      const blogData = await blogRes.json();
      const posts = blogData.data || blogData.posts || (Array.isArray(blogData) ? blogData : []);
      blogRoutes = posts.map((post: any) => ({
        url: `${siteUrl}/blog/${post.slug}`,
        lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.75,
      }));
    }
  } catch (_e) {
    // If backend is offline during build time, fallback safely
  }

  return [
    ...staticRoutes,
    ...programmaticRoleRoutes,
    ...programmaticLocationRoutes,
    ...jobRoutes,
    ...blogRoutes,
  ];
}
