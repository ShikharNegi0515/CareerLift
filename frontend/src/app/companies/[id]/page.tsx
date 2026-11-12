import type { Metadata } from 'next';
import { ClientCompanyDetailPage } from '@/client-wrappers';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const decoded = decodeURIComponent(id).replace(/-/g, ' ');

  return {
    title: `${decoded} — Company Profile & Engineering Jobs | CareerLift`,
    description: `See open roles, tech stack, and engineering culture at ${decoded}.`,
  };
}

export default function Page() {
  return <ClientCompanyDetailPage />;
}
