/**
 * SEO, AEO (Answer Engine Optimization), & GEO (Generative Engine Optimization) Schema Helpers
 * Conforms to schema.org standards for Google for Jobs, Rich Snippets, and AI search engines.
 */

const SITE_URL = import.meta.env.VITE_APP_URL || 'https://careerlift.com';
const BRAND_NAME = 'CareerLift';

/**
 * Generates Google JobPosting JSON-LD Schema
 * Crucial for appearing in "Google for Jobs" carousel and instant indexing.
 */
export function buildJobPostingSchema(job: {
  id?: string;
  title: string;
  description: string;
  company?: { name?: string; website?: string; logo?: string };
  location?: string;
  jobType?: string;
  workMode?: string;
  salaryMin?: number;
  salaryMax?: number;
  postedAt?: string;
  deadline?: string;
  createdAt?: string;
  skills?: string[];
  responsibilities?: string[];
  requirements?: string[];
}) {
  const employmentTypeMap: Record<string, string> = {
    'Full Time': 'FULL_TIME',
    'Part Time': 'PART_TIME',
    'Contract': 'CONTRACTOR',
    'Freelance': 'CONTRACTOR',
    'Internship': 'INTERN',
    'Temporary': 'TEMPORARY',
  };

  const isRemote =
    (job.workMode || '').toLowerCase().includes('remote') ||
    (job.location || '').toLowerCase().includes('remote');

  // Format description with responsibilities and requirements for rich context
  let fullDescriptionHtml = `<p>${job.description || job.title}</p>`;
  if (job.responsibilities && job.responsibilities.length > 0) {
    fullDescriptionHtml += `<h3>Key Responsibilities:</h3><ul>${job.responsibilities.map(r => `<li>${r}</li>`).join('')}</ul>`;
  }
  if (job.requirements && job.requirements.length > 0) {
    fullDescriptionHtml += `<h3>Requirements & Qualifications:</h3><ul>${job.requirements.map(r => `<li>${r}</li>`).join('')}</ul>`;
  }

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: fullDescriptionHtml,
    identifier: {
      '@type': 'PropertyValue',
      name: job.company?.name || BRAND_NAME,
      value: job.id || job.title,
    },
    datePosted: job.createdAt ? new Date(job.createdAt).toISOString() : new Date().toISOString(),
    validThrough: job.deadline ? new Date(job.deadline).toISOString() : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
    employmentType: employmentTypeMap[job.jobType || 'Full Time'] || 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company?.name || 'Verified Tech Employer',
      sameAs: job.company?.website || SITE_URL,
      logo: job.company?.logo || `${SITE_URL}/favicon.svg`,
    },
  };

  // Remote vs On-site location handling according to Google Schema guidelines
  if (isRemote) {
    schema.jobLocationType = 'TELECOMMUTE';
    schema.applicantLocationRequirements = {
      '@type': 'Country',
      name: 'United States',
    };
  } else {
    schema.jobLocation = {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location || 'United States',
        addressCountry: 'US',
      },
    };
  }

  // Base Salary specification (Required by Google for High CTR Rich Results)
  if (job.salaryMin && job.salaryMax) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'USD',
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.salaryMin,
        maxValue: job.salaryMax,
        unitText: 'YEAR',
      },
    };
  }

  if (job.skills && job.skills.length > 0) {
    schema.skills = job.skills.join(', ');
  }

  return schema;
}

/**
 * Generates Organization & WebSite Schema with Sitelinks SearchBox for Homepage
 */
export function buildWebsiteAndOrgSchema() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND_NAME,
      url: SITE_URL,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/jobs?keyword={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
      description: 'Find verified tech jobs, AI engineering roles, high-paying remote careers, and salaries in the US.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.svg`,
      sameAs: [
        'https://twitter.com/careerlift',
        'https://linkedin.com/company/careerlift',
        'https://github.com/careerlift',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@careerlift.io',
        availableLanguage: ['English'],
      },
    },
  ];
}

/**
 * Generates FAQPage Schema for AEO (Answer Engine Optimization) & GEO
 * Directly feeds Perplexity, ChatGPT search, and Google AI Overviews
 */
export function buildFaqSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

/**
 * Generates BreadcrumbList Schema for Google SERP Hierarchy display
 */
export function buildBreadcrumbSchema(items: Array<{ name: string; item: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.item.startsWith('http') ? it.item : `${SITE_URL}${it.item}`,
    })),
  };
}

