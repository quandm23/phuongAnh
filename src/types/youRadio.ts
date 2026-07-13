export type YouRadioEpisodeStatus = "DRAFT" | "PUBLISHED";

export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface YouRadioCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface YouRadioEpisode {
  id: string;
  category: YouRadioCategory;
  title: string;
  slug: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  durationSeconds: number;
  status: YouRadioEpisodeStatus;
  featured: boolean;
  featuredOrder: number | null;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface YouRadioEpisodeListParams {
  page?: number;
  size?: number;
  sort?: "createdAt" | "publishedAt" | "title" | "featuredOrder";
  direction?: "ASC" | "DESC";
  keyword?: string;
  category?: string;
  status?: YouRadioEpisodeStatus | "ALL";
}

export interface YouRadioCategoryListParams {
  page?: number;
  size?: number;
  sort?: "createdAt" | "displayOrder" | "name";
  direction?: "ASC" | "DESC";
  keyword?: string;
}

export interface YouRadioCategoryRequest {
  name: string;
  slug?: string | null;
  description?: string | null;
  displayOrder: number;
}

export interface YouRadioEpisodeRequest {
  categoryId: string;
  title: string;
  slug?: string | null;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  durationSeconds: number;
  status: YouRadioEpisodeStatus;
  featured: boolean;
  featuredOrder?: number | null;
}

export interface YouRadioWatchProgressRequest {
  progressSeconds: number;
  completed: boolean;
}

export interface YouRadioWatchHistory {
  id: string;
  episode: YouRadioEpisode;
  watchedAt: string;
  progressSeconds: number;
  completed: boolean;
}
