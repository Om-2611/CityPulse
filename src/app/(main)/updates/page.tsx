import { UpdatesFeed } from '@/components/updates/updates-feed';

export default function UpdatesPage({ searchParams }: { searchParams?: { q?: string } }) {
  return <UpdatesFeed searchQueryParam={searchParams?.q} />;
}
