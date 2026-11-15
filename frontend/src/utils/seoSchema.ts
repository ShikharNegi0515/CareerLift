/**
 * SEO, AEO (Answer Engine Optimization), & GEO (Generative Engine Optimization) Schema Helpers
 * Conforms to schema.org standards for Google for Jobs, Rich Snippets, and AI search engines.
 */

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com';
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

  // Safe ISO date parsing helper to prevent Runtime RangeError (Invalid time value)
  const safeIsoDate = (val?: string | number | Date, fallbackMsOffset = 0): string => {
    if (!val) return new Date(Date.now() + fallbackMsOffset).toISOString();
    const d = new Date(val);
    if (isNaN(d.getTime())) {
      return new Date(Date.now() + fallbackMsOffset).toISOString();
    }
    return d.toISOString();
  };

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
    datePosted: safeIsoDate(job.createdAt),
    validThrough: safeIsoDate(job.deadline, 60 * 24 * 60 * 60 * 1000),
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

/**
 * Generates BlogPosting / Article Schema for AEO and AI Engine citations
 */
export function buildArticleSchema(post: {
  title: string;
  excerpt?: string;
  content?: string;
  coverImage?: string;
  authorName?: string;
  datePublished?: string;
  dateModified?: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || post.title,
    image: post.coverImage || `${SITE_URL}/images/hero_pro_bg.jpg`,
    author: {
      '@type': 'Person',
      name: post.authorName || 'CareerLift Editorial Team',
    },
    publisher: {
      '@type': 'Organization',
      name: BRAND_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon.svg`,
      },
    },
    datePublished: post.datePublished || new Date().toISOString(),
    dateModified: post.dateModified || post.datePublished || new Date().toISOString(),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': post.url.startsWith('http') ? post.url : `${SITE_URL}${post.url}`,
    },
  };
}

/**
 * Generates Company / Organization Schema for Employer Profiles
 */
export function buildCompanySchema(company: {
  name: string;
  description?: string;
  website?: string;
  logo?: string;
  location?: string;
  industry?: string;
  size?: string;
  foundedYear?: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    description: company.description || `${company.name} profile, engineering culture and tech careers on CareerLift.`,
    url: company.website || SITE_URL,
    logo: company.logo || `${SITE_URL}/favicon.svg`,
    address: company.location ? {
      '@type': 'PostalAddress',
      addressLocality: company.location,
    } : undefined,
    numberOfEmployees: company.size ? {
      '@type': 'QuantitativeValue',
      name: company.size,
    } : undefined,
    foundingDate: company.foundedYear ? `${company.foundedYear}` : undefined,
  };
}


