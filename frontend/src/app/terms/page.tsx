import type { Metadata } from 'next';
import { ClientTermsPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Terms of Service | CareerLift',
  description: 'CareerLift terms of service — the rules governing use of our platform.',
};

export default function Page() { return <ClientTermsPage />; }

