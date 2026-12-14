import type { Metadata } from 'next';
import { ClientRegisterPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Create an Account — PagaarUSA',
  description: 'Join thousands of pre-vetted engineers and top tech companies hiring on PagaarUSA.',
};

export default function Page() {
  return <ClientRegisterPage />;
}
