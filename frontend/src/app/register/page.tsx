import type { Metadata } from 'next';
import { ClientRegisterPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Create an Account — CareerLift',
  description: 'Join thousands of pre-vetted engineers and top tech companies hiring on CareerLift.',
};

export default function Page() {
  return <ClientRegisterPage />;
}
