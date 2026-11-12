import type { Metadata } from 'next';
import { ClientLoginPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Sign In — CareerLift',
  description: 'Log in to your CareerLift account to manage applications, interviews, or hiring pipelines.',
};

export default function Page() {
  return <ClientLoginPage />;
}
