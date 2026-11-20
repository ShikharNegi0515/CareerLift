import type { Metadata } from 'next';
import { ClientEmployerRegisterPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Post a Job — Free Technical Recruitment & Direct Hiring | CareerLift',
  description: 'Hire top pre-vetted engineers and technical founders. Free job listings with 100% pay transparency and zero agency markups.',
};

export default function Page() {
  return <ClientEmployerRegisterPage />;
}

