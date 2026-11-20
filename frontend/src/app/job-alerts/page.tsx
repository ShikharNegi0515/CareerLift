import type { Metadata } from 'next';
import { ClientJobAlertsPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Free Daily Job Alerts — Get Personalized US Tech Jobs Every Morning | CareerLift',
  description:
    'Subscribe to CareerLift\u2019s free daily job alerts. Receive a curated digest of verified US tech jobs matched to your role every morning at 9AM. No spam, unsubscribe anytime.',
  keywords: [
    'daily job alerts',
    'free job alerts',
    'tech job notifications',
    'US tech jobs email',
    'software engineer job alerts',
    'remote job digest',
    'morning job email',
  ],
  openGraph: {
    title: 'Free Daily Job Alerts — Personalized US Tech Jobs Every 9AM | CareerLift',
    description:
      'Get a curated daily digest of verified US tech jobs matched to your skills. Free, no account needed.',
    type: 'website',
  },
};

export default function Page() {
  return <ClientJobAlertsPage />;
}
