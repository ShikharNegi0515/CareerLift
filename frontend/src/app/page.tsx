import type { Metadata } from 'next';
import { ClientHomePage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'PagaarUSA — Fast-Track Technical Hiring & Jobs',
  description:
    'PagaarUSA connects pre-vetted engineers directly with tech decision makers. Zero resume fluff, verified technical skills, and 100% salary transparency upfront.',
};

export default function Page() {
  return <ClientHomePage />;
}
