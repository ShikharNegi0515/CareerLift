import type { Metadata } from 'next';
import { ClientLoginPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Sign In — PagaarUSA',
  description: 'Log in to your PagaarUSA account to manage applications, interviews, or hiring pipelines.',
};

export default function Page() {
  return <ClientLoginPage />;
}
