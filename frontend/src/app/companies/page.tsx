import type { Metadata } from 'next';
import { ClientCompaniesPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Top Hiring Tech Companies — PagaarUSA',
  description: 'Explore leading tech companies and startups hiring pre-vetted engineers on PagaarUSA.',
};

export default function Page() {
  return <ClientCompaniesPage />;
}
