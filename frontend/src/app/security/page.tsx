import type { Metadata } from 'next';
import { ClientSecurityTrustPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Security & Trust | CareerLift',
  description: 'CareerLift security practices — SOC2, encryption, and data protection.',
};

export default function Page() { return <ClientSecurityTrustPage />; }

