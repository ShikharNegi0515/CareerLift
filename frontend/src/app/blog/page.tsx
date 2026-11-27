import type { Metadata } from 'next';
import Script from 'next/script';
import { ClientBlogPage } from '@/client-wrappers';

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Career Advice, Resume Tips & Tech Interview Guides — CareerLift Blog',
  description:
    'Free career advice for software engineers and job seekers: resume tips, salary negotiation, tech interview prep, remote jobs, and hiring playbooks updated weekly.',
  openGraph: {
    title: 'CareerLift Blog — Career Advice for Tech Professionals',
    description: 'Resume tips, salary negotiation, interview prep, and remote job guides for engineers.',
    type: 'website',
    url: `${siteUrl}/blog`,
    siteName: 'CareerLift',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CareerLift Blog — Career Advice for Tech Professionals',
    description: 'Resume tips, salary negotiation, interview prep, and remote job guides for engineers.',
  },
  alternates: {
    canonical: `${siteUrl}/blog`,
  },
};

const blogJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Blog',
      '@id': `${siteUrl}/blog`,
      name: 'CareerLift Blog',
      description: 'Career advice, resume tips, and tech interview guides for software engineers.',
      url: `${siteUrl}/blog`,
      publisher: {
        '@type': 'Organization',
        name: 'CareerLift',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      ],
    },
  ],
};

export default function Page() {
  return (
    <>
      <Script
        id="blog-index-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <ClientBlogPage />
    </>
  );
}
