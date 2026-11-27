import type { Metadata } from 'next';
import Script from 'next/script';
import { ClientBlogPostPage } from '@/client-wrappers';

type Props = {
  params: Promise<{ slug: string }>;
};

interface BlogPostMeta {
  title: string;
  excerpt?: string;
  authorName?: string;
  createdAt?: string;
  updatedAt?: string;
  category?: string;
}

async function fetchPostMeta(slug: string): Promise<BlogPostMeta | null> {
  try {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    const res = await fetch(`${apiBase}/blog/${encodeURIComponent(slug)}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPostMeta(slug);
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

  if (post) {
    return {
      title: `${post.title} | CareerLift Blog`,
      description: post.excerpt || `Read our in-depth guide on ${post.title}. Career insights and engineering hiring playbooks.`,
      openGraph: {
        title: post.title,
        description: post.excerpt || '',
        type: 'article',
        url: `${siteUrl}/blog/${slug}`,
        siteName: 'CareerLift',
        publishedTime: post.createdAt,
        modifiedTime: post.updatedAt,
        authors: post.authorName ? [post.authorName] : ['CareerLift Team'],
        tags: post.category ? [post.category] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title,
        description: post.excerpt || '',
      },
      alternates: {
        canonical: `${siteUrl}/blog/${slug}`,
      },
    };
  }

  // Fallback when API is unreachable (build time)
  const decoded = decodeURIComponent(slug).replace(/-/g, ' ');
  return {
    title: `${decoded} | CareerLift Blog`,
    description: `Read our in-depth career guide: ${decoded}. Practical advice for tech job seekers and engineers.`,
    alternates: { canonical: `${siteUrl}/blog/${slug}` },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const post = await fetchPostMeta(slug);
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

  // JSON-LD Article structured data for Google rich results
  const jsonLd = post
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt || '',
        author: {
          '@type': 'Person',
          name: post.authorName || 'CareerLift Team',
        },
        publisher: {
          '@type': 'Organization',
          name: 'CareerLift',
          url: siteUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}/logo.png`,
          },
        },
        datePublished: post.createdAt,
        dateModified: post.updatedAt || post.createdAt,
        url: `${siteUrl}/blog/${slug}`,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${siteUrl}/blog/${slug}`,
        },
        articleSection: post.category || 'Career Advice',
      }
    : null;

  return (
    <>
      {jsonLd && (
        <Script
          id="blog-post-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ClientBlogPostPage />
    </>
  );
}
