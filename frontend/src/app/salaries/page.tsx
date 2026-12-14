import type { Metadata } from 'next';
import { ClientSalaryCalculatorPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Engineering Salary Calculator & Tech Pay Benchmarks — PagaarUSA',
  description:
    'Calculate real-world market salaries for software engineers, engineering managers, DevOps, and data scientists across the US and remote.',
};

const salaryFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does the PagaarUSA Engineering Salary Calculator work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The PagaarUSA Salary Calculator estimates base salary and total compensation ranges using role, experience level, work mode (remote, hybrid, onsite), and US location benchmarks.',
      },
    },
    {
      '@type': 'Question',
      name: 'Are PagaarUSA salary benchmarks based on verified job postings?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, PagaarUSA prioritizes 100% upfront salary transparency across verified technical job listings.',
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(salaryFaqSchema) }}
      />
      <ClientSalaryCalculatorPage />
    </>
  );
}
