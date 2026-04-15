export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  category: string;
  publishedAt: string;
  imageUrl?: string;
}

export interface SatirizedArticle {
  original: NewsItem;
  satiricalHeadline: string;
  satiricalSummary: string;
  satiricalBody: string;
  satiricalByline: string;
  disclaimer: string;
}

export type NewsCategory =
  | "all"
  | "world"
  | "politics"
  | "technology"
  | "business"
  | "science"
  | "health"
  | "entertainment"
  | "sports";
