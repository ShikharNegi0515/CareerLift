import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import ProgrammaticLandingView from '@/components/seo/ProgrammaticLandingView';
import { SEO_ROLES, SEO_LOCATIONS } from '@/config/seoTaxonomy';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

type Props = {
  params: Promise<{ roleSlug: string }>;
};

async function fetchJobsByKeyword(keyword: string): Promise<any[]> {
  try {
    const res = await fetch(`${API_URL}/jobs?keyword=${encodeURIComponent(keyword)}&limit=20`, {
      next: { revalidate: 1800 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || data.jobs || [];
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  return Object.keys(SEO_ROLES).map((roleSlug) => ({
    roleSlug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { roleSlug } = await params;
  const config = SEO_ROLES[roleSlug];

  if (!config) {
    return {
      title: 'Job Not Found | CareerLift',
    };
  }

  const title = `${config.h1} — Hiring Now (${config.avgSalary}) | CareerLift`;
  const description = `${config.subheading} Compare salaries, read verified company reviews, and apply directly.`;

  return {
    title,
    description,
    keywords: [config.role, ...config.popularSkills, 'engineering jobs', 'tech careers', 'salary transparent'],
    alternates: {
      canonical: `${SITE_URL}/jobs/role/${roleSlug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/jobs/role/${roleSlug}`,
      type: 'website',
      siteName: 'CareerLift',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function RoleProgrammaticPage({ params }: Props) {
  const { roleSlug } = await params;
  const config = SEO_ROLES[roleSlug];

  if (!config) {
    notFound();
  }

  const jobs = await fetchJobsByKeyword(config.keyword);

  // Schema: BreadcrumbList + FAQPage
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Jobs',
        item: `${SITE_URL}/jobs`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: config.role,
        item: `${SITE_URL}/jobs/role/${roleSlug}`,
      },
    ],
  };

  const faqSchema = config.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: config.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  } : null;

  return (
    <>
      <Script
        id={`schema-breadcrumb-${roleSlug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <Script
          id={`schema-faq-${roleSlug}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <ProgrammaticLandingView roleConfig={config} initialJobs={jobs} />
    </>
  );
}

