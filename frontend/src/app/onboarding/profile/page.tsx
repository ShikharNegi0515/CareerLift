import type { Metadata } from 'next';
import { ClientSeekerOnboarding } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Complete Your Profile — PagaarUSA',
  description: 'Complete your job seeker profile to apply for verified jobs in 1 click.',
};

export default function Page() {
  return <ClientSeekerOnboarding />;
}

