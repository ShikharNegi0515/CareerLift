import type { Metadata } from 'next';
import { ClientHomePage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'CareerLift — Fast-Track Technical Hiring & Jobs',
  description:
    'CareerLift connects pre-vetted engineers directly with tech decision makers. Zero resume fluff, verified technical skills, and 100% salary transparency upfront.',
};

export default function Page() {
  return <ClientHomePage />;
}
