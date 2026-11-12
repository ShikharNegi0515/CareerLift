import type { Metadata } from 'next';
import { ClientContactPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Contact CareerLift Support & Enterprise Sales',
  description:
    'Get in touch with CareerLift. Questions about hiring pipelines, verified talent verification, or employer partnerships.',
};

export default function Page() {
  return <ClientContactPage />;
}
