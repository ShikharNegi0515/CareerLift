import type { Metadata } from 'next';
import { ClientPrivacyPolicyPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Privacy Policy | CareerLift',
  description: 'CareerLift privacy policy — how we collect, use, and protect your data.',
};

export default function Page() { return <ClientPrivacyPolicyPage />; }

