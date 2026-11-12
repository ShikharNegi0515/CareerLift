import type { Metadata } from 'next';
import { ClientJobDetailPage } from '@/client-wrappers';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const decodedTitle = decodeURIComponent(slug).replace(/-/g, ' ');

  return {
    title: `${decodedTitle} | CareerLift Verified Engineering Jobs`,
    description: `Apply directly to ${decodedTitle}. 100% verified technical job with upfront salary transparency on CareerLift.`,
  };
}

export default function Page() {
  return <ClientJobDetailPage />;
}
