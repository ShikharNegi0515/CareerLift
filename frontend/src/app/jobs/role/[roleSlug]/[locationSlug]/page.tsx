import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import ProgrammaticLandingView from '@/components/seo/ProgrammaticLandingView';
import { SEO_ROLES, SEO_LOCATIONS } from '@/config/seoTaxonomy';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

type Props = {
  params: Promise<{ roleSlug: string; locationSlug: string }>;
};

async function fetchJobsByKeywordAndLocation(keyword: string, location: string): Promise<any[]> {
  try {
    const res = await fetch(
      `${API_URL}/jobs?keyword=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}&limit=20`,
      { next: { revalidate: 1800 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || data.jobs || [];
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  const params: { roleSlug: string; locationSlug: string }[] = [];
  for (const roleSlug of Object.keys(SEO_ROLES)) {
    for (const locationSlug of Object.keys(SEO_LOCATIONS)) {
      params.push({ roleSlug, locationSlug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { roleSlug, locationSlug } = await params;
  const roleConfig = SEO_ROLES[roleSlug];
  const locConfig = SEO_LOCATIONS[locationSlug];

  if (!roleConfig || !locConfig) {
    return { title: 'Not Found | CareerLift' };
  }

  const title = `${roleConfig.role} Jobs in ${locConfig.name} — Verified Roles | CareerLift`;
  const description = `Looking for ${roleConfig.role} jobs in ${locConfig.name}? Explore open positions with transparent salaries (${roleConfig.avgSalary}) and direct employer hiring.`;

  return {
    title,
    description,
    keywords: [roleConfig.role, locConfig.name, ...roleConfig.popularSkills, 'engineering jobs'],
    alternates: {
      canonical: `${SITE_URL}/jobs/role/${roleSlug}/${locationSlug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/jobs/role/${roleSlug}/${locationSlug}`,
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

export default async function RoleLocationProgrammaticPage({ params }: Props) {
  const { roleSlug, locationSlug } = await params;
  const roleConfig = SEO_ROLES[roleSlug];
  const locConfig = SEO_LOCATIONS[locationSlug];

  if (!roleConfig || !locConfig) {
    notFound();
  }

  const jobs = await fetchJobsByKeywordAndLocation(roleConfig.keyword, locConfig.name);

  // Schema: BreadcrumbList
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
        name: roleConfig.role,
        item: `${SITE_URL}/jobs/role/${roleSlug}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: locConfig.name,
        item: `${SITE_URL}/jobs/role/${roleSlug}/${locationSlug}`,
      },
    ],
  };

  return (
    <>
      <Script
        id={`schema-breadcrumb-${roleSlug}-${locationSlug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProgrammaticLandingView
        roleConfig={roleConfig}
        locationConfig={locConfig}
        initialJobs={jobs}
      />
    </>
  );
}

