import type { Metadata } from 'next';
import Script from 'next/script';
import { ClientJobDetailPage } from '@/client-wrappers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');

type Props = {
  params: Promise<{ slug: string }>;
};

interface JobData {
  title?: string;
  company?: { name?: string; logo?: string; location?: string };
  description?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  employmentType?: string;
  postedAt?: string;
  validThrough?: string;
  remote?: boolean;
  location?: string;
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await fetchJob(slug);

  if (!job) {
    const decodedTitle = decodeURIComponent(slug).replace(/-/g, ' ');
    return {
      title: `${decodedTitle} | CareerLift Verified Engineering Jobs`,
      description: `Apply directly to ${decodedTitle}. 100% verified technical job with upfront salary transparency on CareerLift.`,
    };
  }

  const title = job.title ?? decodeURIComponent(slug).replace(/-/g, ' ');
  const company = job.company?.name ?? 'Top Company';
  const location = job.location ?? job.company?.location ?? 'India';

  return {
    title: `${title} at ${company} | CareerLift`,
    description: `${title} at ${company} in ${location}. Apply on CareerLift — 100% verified job with salary transparency.`,
    openGraph: {
      title: `${title} at ${company}`,
      description: `Apply for ${title} at ${company} on CareerLift.`,
      url: `${SITE_URL}/jobs/${slug}`,
      type: 'article',
    },
  };
}

function buildJobPostingSchema(job: JobData, slug: string) {
  const salarySpec =
    job.salaryMin && job.salaryMax
      ? {
          '@type': 'MonetaryAmount',
          currency: job.currency ?? 'INR',
          value: {
            '@type': 'QuantitativeValue',
            minValue: job.salaryMin,
            maxValue: job.salaryMax,
            unitText: 'YEAR',
          },
        }
      : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description ?? `${job.title} role at ${job.company?.name}`,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company?.name,
      logo: job.company?.logo,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location ?? job.company?.location ?? 'India',
        addressCountry: 'IN',
      },
    },
    ...(job.remote ? { jobLocationType: 'TELECOMMUTE' } : {}),
    employmentType: job.employmentType ?? 'FULL_TIME',
    datePosted: job.postedAt ?? new Date().toISOString().split('T')[0],
    ...(job.validThrough ? { validThrough: job.validThrough } : {}),
    ...(salarySpec ? { baseSalary: salarySpec } : {}),
    url: `${SITE_URL}/jobs/${slug}`,
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const job = await fetchJob(slug);

  return (
    <>
      {job && (
        <Script
          id="job-posting-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildJobPostingSchema(job, slug)),
          }}
        />
      )}
      <ClientJobDetailPage />
    </>
  );
}
