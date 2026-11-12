import type { Metadata } from 'next';
import { ClientBlogPostPage } from '@/client-wrappers';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug).replace(/-/g, ' ');

  return {
    title: `${decoded} | CareerLift Engineering Blog`,
    description: `Read our in-depth guide on ${decoded}. Industry best practices and engineering career insights.`,
  };
}

export default function Page() {
  return <ClientBlogPostPage />;
}
