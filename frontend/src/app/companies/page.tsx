import type { Metadata } from 'next';
import { ClientCompaniesPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Top Hiring Tech Companies — CareerLift',
  description: 'Explore leading tech companies and startups hiring pre-vetted engineers on CareerLift.',
};

export default function Page() {
  return <ClientCompaniesPage />;
}
