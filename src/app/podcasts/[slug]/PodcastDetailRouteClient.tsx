"use client";

import dynamic from "next/dynamic";

interface PodcastDetailRouteClientProps {
  slug: string;
}

const PodcastDetailPage = dynamic(
  () => import("@/features/podcasts/components/PodcastDetailPage").then((mod) => mod.PodcastDetailPage),
  {
    loading: () => (
      <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-3xl bg-primary-soft" />
        <div className="h-56 animate-pulse rounded-3xl bg-muted" />
      </main>
    ),
  },
);

export function PodcastDetailRouteClient({ slug }: PodcastDetailRouteClientProps) {
  return <PodcastDetailPage slug={slug} />;
}
