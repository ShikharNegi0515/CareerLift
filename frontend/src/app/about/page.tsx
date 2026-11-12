import type { Metadata } from 'next';
import { ClientAboutPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'About CareerLift — The Direct Engineering Hiring Engine',
  description:
    'Learn why CareerLift was built: to eliminate recruiter spam, resume black holes, and slow hiring cycles with automated skill verification and direct candidate access.',
};

export default function Page() {
  return <ClientAboutPage />;
}
