import type { Metadata } from 'next';
import { ClientHomePage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'PagaarUSA — Fast-Track Technical Hiring & Jobs',
  description:
    'PagaarUSA connects pre-vetted engineers directly with tech decision makers. Zero resume fluff, verified technical skills, and 100% salary transparency upfront.',
};

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://pagaarusa.com').replace(/\/$/, '');

const homeSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'PagaarUSA',
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.svg`,
    description:
      'PagaarUSA connects pre-vetted engineers directly with tech decision makers. Zero resume fluff, verified technical skills, and 100% salary transparency upfront.',
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'hello@pagaarusa.com',
      contactType: 'customer support',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'PagaarUSA',
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/jobs?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is PagaarUSA?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'PagaarUSA is a technical hiring and job platform that connects pre-vetted engineers directly with tech decision makers, featuring verified skills and upfront salary transparency.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are salaries disclosed on PagaarUSA job listings?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, PagaarUSA prioritizes 100% upfront salary transparency on verified technical job listings.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can employers post jobs on PagaarUSA?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Employers can register an account, complete company onboarding, and publish verified technical job listings directly from the PagaarUSA employer dashboard.',
        },
      },
    ],
  },
];

export default function Page() {
  return (
    <>
      {homeSchemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <ClientHomePage />
    </>
  );
}
