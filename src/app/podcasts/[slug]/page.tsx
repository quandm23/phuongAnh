"use client";

import { useParams } from "next/navigation";
import { PodcastDetailPage } from "@/features/podcasts/components/PodcastDetailPage";

export default function PodcastDetailRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <PodcastDetailPage slug={slug} />;
}
