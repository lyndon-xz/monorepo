import type { ArticleListQuery } from "../services/content";
import type { BookingListQuery } from "../services/booking";
import type { ListingListQuery } from "../services/listing";

/** 统一管理 react-query 的 queryKey，避免散落、便于失效 */
export const queryKeys = {
  auth: {
    profile: ["auth", "profile"] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    list: (query: BookingListQuery) => ["bookings", "list", query] as const,
    detail: (id: string) => ["bookings", "detail", id] as const,
  },
  listings: {
    all: ["listings"] as const,
    list: (query: ListingListQuery) => ["listings", "list", query] as const,
    detail: (id: string) => ["listings", "detail", id] as const,
  },
  contents: {
    all: ["contents"] as const,
    list: (query: ArticleListQuery) => ["contents", "list", query] as const,
    detail: (id: string) => ["contents", "detail", id] as const,
  },
  channels: {
    all: ["channels"] as const,
    detail: (key: string) => ["channels", "detail", key] as const,
  },
};
