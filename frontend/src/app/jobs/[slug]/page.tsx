import type { Metadata } from 'next';
import Script from 'next/script';
import { ClientJobDetailPage } from '@/client-wrappers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

type Props = {
  params: Promise<{ slug: string }>;
};

/** Exact fields returned by GET /api/jobs/:slug  */
interface JobData {
  id?: string;
  title?: string;
  slug?: string;
  description?: string;
  location?: string;
  jobType?: string;      // 'full_time' | 'part_time' | 'internship' | 'freelance'
  workMode?: string;     // 'remote' | 'hybrid' | 'on_site'
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  applicationDeadline?: string;
  skills?: string[];
  createdAt?: string;
  company?: {
    id?: string;
    name?: string;
    website?: string;
    logo?: string;
    location?: string;
  };
}

async function fetchJob(slug: string): Promise<JobData | null> {
  try {
    const res = await fetch(`${API_URL}/jobs/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/** ─────────────────────────────────────────────────────────────────────────
 *  Google for Jobs — fully compliant JobPosting JSON-LD
 *  Reference: https://developers.google.com/search/docs/appearance/structured-data/job-posting
 * ─────────────────────────────────────────────────────────────────────────*/
function buildJobPostingSchema(job: JobData, slug: string) {
  // ── Employment type mapping (DB enum → schema.org vocab) ──────────────
  const employmentTypeMap: Record<string, string> = {
    full_time:   'FULL_TIME',
    part_time:   'PART_TIME',
    internship:  'INTERN',
    freelance:   'CONTRACTOR',
    contract:    'CONTRACTOR',
  };

  // ── Remote detection ──────────────────────────────────────────────────
  const isRemote =
    (job.workMode || '').toLowerCase() === 'remote' ||
    (job.location || '').toLowerCase().includes('remote');

  // ── Safe ISO date helper ──────────────────────────────────────────────
  const safeIso = (val?: string | Date, fallbackMs = 0): string => {
    if (!val) return new Date(Date.now() + fallbackMs).toISOString();
    const d = new Date(val);
    return isNaN(d.getTime())
      ? new Date(Date.now() + fallbackMs).toISOString()
      : d.toISOString();
  };

  const datePosted   = safeIso(job.createdAt);
  // validThrough: use applicationDeadline if set, otherwise 60 days forward
  const validThrough = safeIso(job.applicationDeadline, 60 * 24 * 60 * 60 * 1000);
  const currency     = job.salaryCurrency || 'USD';

  // ── Core schema ───────────────────────────────────────────────────────
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',

    // Required
    title:       job.title ?? decodeURIComponent(slug).replace(/-/g, ' '),
    description: job.description ?? `${job.title} role at ${job.company?.name ?? 'a top company'}.`,
    datePosted,
    validThrough,

    // Identifier (recommended — prevents duplicate detection)
    identifier: {
      '@type': 'PropertyValue',
      name:  job.company?.name ?? 'CareerLift',
      value: job.id ?? slug,
    },

    // Hiring org
    hiringOrganization: {
      '@type': 'Organization',
      name:   job.company?.name   ?? 'Verified Tech Employer',
      sameAs: job.company?.website ?? SITE_URL,
      logo:   job.company?.logo    ?? `${SITE_URL}/favicon.svg`,
    },

    // Employment type
    employmentType: employmentTypeMap[job.jobType ?? 'full_time'] ?? 'FULL_TIME',

    // Direct apply URL
    url: `${SITE_URL}/jobs/${slug}`,
  };

  // ── Location (remote vs on-site) ──────────────────────────────────────
  if (isRemote) {
    // Google requires BOTH jobLocationType AND applicantLocationRequirements for remote
    schema.jobLocationType = 'TELECOMMUTE';
    schema.applicantLocationRequirements = {
      '@type': 'Country',
      name: 'United States',
    };
  } else {
    schema.jobLocation = {
      '@type': 'Place',
      address: {
        '@type':           'PostalAddress',
        addressLocality:   job.location ?? job.company?.location ?? 'United States',
        addressCountry:    'US',
      },
    };
  }

  // For hybrid — include both location AND the telecommute type
  if ((job.workMode || '').toLowerCase() === 'hybrid') {
    schema.jobLocationType = 'TELECOMMUTE';
    schema.jobLocation = {
      '@type': 'Place',
      address: {
        '@type':         'PostalAddress',
        addressLocality: job.location ?? 'United States',
        addressCountry:  'US',
      },
    };
  }

  // ── Salary (strongly recommended — boosts CTR) ────────────────────────
  if (job.salaryMin && job.salaryMax) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency,
      value: {
        '@type':    'QuantitativeValue',
        minValue:   job.salaryMin,
        maxValue:   job.salaryMax,
        unitText:   'YEAR',
      },
    };
  }

  // ── Skills (optional but improves relevance matching) ─────────────────
  if (job.skills && job.skills.length > 0) {
    schema.skills = job.skills.join(', ');
  }

  return schema;
}

/** BreadcrumbList schema for SERP hierarchy */
function buildBreadcrumbSchema(job: JobData, slug: string) {
  const title = job.title ?? decodeURIComponent(slug).replace(/-/g, ' ');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',     item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Jobs',     item: `${SITE_URL}/jobs` },
      { '@type': 'ListItem', position: 3, name: title,      item: `${SITE_URL}/jobs/${slug}` },
    ],
  };
}

/** ── Page metadata (OpenGraph + Twitter Card) ────────────────────────── */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await fetchJob(slug);

  const fallbackTitle = decodeURIComponent(slug).replace(/-/g, ' ');

  if (!job) {
    return {
      title: `${fallbackTitle} | CareerLift Verified Engineering Jobs`,
      description: `Apply directly to ${fallbackTitle}. 100% verified technical job with upfront salary transparency on CareerLift.`,
    };
  }

  const title   = job.title ?? fallbackTitle;
  const company = job.company?.name ?? 'Top Company';
  const location = job.location ?? job.company?.location ?? 'United States';

  const salaryStr =
    job.salaryMin && job.salaryMax
      ? ` · $${(job.salaryMin / 1000).toFixed(0)}K–$${(job.salaryMax / 1000).toFixed(0)}K/yr`
      : '';

  const workModeStr =
    (job.workMode === 'remote')  ? 'Remote'  :
    (job.workMode === 'hybrid')  ? 'Hybrid'  : 'On-site';

  return {
    title: `${title} at ${company} | CareerLift`,
    description: `${workModeStr} ${title} at ${company} in ${location}${salaryStr}. Apply on CareerLift — verified job with salary transparency.`,
    keywords: [
      title,
      company,
      location,
      'tech jobs',
      'engineering jobs',
      ...(job.skills?.slice(0, 5) ?? []),
    ],
    openGraph: {
      title:       `${title} at ${company}`,
      description: `${workModeStr} ${title} at ${company} in ${location}${salaryStr}. Apply directly on CareerLift.`,
      url:         `${SITE_URL}/jobs/${slug}`,
      type:        'article',
      siteName:    'CareerLift',
      images: job.company?.logo
        ? [{ url: job.company.logo, alt: `${company} logo` }]
        : [{ url: `${SITE_URL}/favicon.svg`, alt: 'CareerLift' }],
    },
    twitter: {
      card:        'summary_large_image',
      title:       `${title} at ${company}`,
      description: `${workModeStr}${salaryStr} · Apply on CareerLift`,
    },
    alternates: {
      canonical: `${SITE_URL}/jobs/${slug}`,
    },
  };
}

/** ── Page component ───────────────────────────────────────────────────── */
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJob(slug);

  return (
    <>
      {/* Google for Jobs — JobPosting structured data */}
      {job && (
        <Script
          id="job-posting-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildJobPostingSchema(job, slug)),
          }}
        />
      )}

      {/* BreadcrumbList — always inject (fallback if job not fetched) */}
      <Script
        id="job-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbSchema(job ?? {}, slug)
          ),
        }}
      />

      <ClientJobDetailPage />
    </>
  );
}
