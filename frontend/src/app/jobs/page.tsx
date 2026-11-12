import type { Metadata } from 'next';
import { ClientJobsPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Explore Tech & Engineering Jobs — CareerLift',
  description:
    'Browse thousands of verified engineering, AI, DevOps, product, and leadership roles with upfront salary transparency.',
};

export default function Page() {
  return <ClientJobsPage />;
}
