import type { Metadata } from "next";
import { PodcastsRouteClient } from "@/app/podcasts/PodcastsRouteClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "YOU RADIO | YOU BELONG",
  description: "Lắng nghe podcast và câu chuyện cộng đồng từ YOU RADIO.",
};

export default function PodcastsRoute() {
  return <PodcastsRouteClient />;
}
