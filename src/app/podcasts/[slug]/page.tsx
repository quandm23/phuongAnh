import type { Metadata } from "next";
import { PodcastDetailRouteClient } from "@/app/podcasts/[slug]/PodcastDetailRouteClient";

interface PodcastDetailRouteProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PodcastDetailRouteProps): Promise<Metadata> {
  const { slug } = await params;

  return {
    title: "Chi tiết YOU RADIO | YOU BELONG",
    description: `Tập YOU RADIO: ${slug}.`,
  };
}

export default async function PodcastDetailRoute({ params }: PodcastDetailRouteProps) {
  const { slug } = await params;
  return <PodcastDetailRouteClient slug={slug} />;
}
