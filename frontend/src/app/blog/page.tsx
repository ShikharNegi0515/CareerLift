import type { Metadata } from 'next';
import { ClientBlogPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Engineering Career Insights & Hiring Guides — CareerLift Blog',
  description:
    'Actionable career advice, technical interview preparation, salary negotiation strategies, and engineering hiring playbooks.',
};

export default function Page() {
  return <ClientBlogPage />;
}
