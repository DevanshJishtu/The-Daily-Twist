import Parser from "rss-parser";
import { NewsItem, NewsCategory } from "./types";
import crypto from "crypto";

const parser = new Parser({
  customFields: {
    item: ["media:content", "media:thumbnail", "enclosure"],
  },
  timeout: 10000,
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; SatireNews/1.0)",
  },
});

interface RSSFeed {
  url: string;
  source: string;
  category: NewsCategory;
}

const RSS_FEEDS: RSSFeed[] = [
  // World
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC News", category: "world" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml", source: "NY Times", category: "world" },
  // Politics
  { url: "https://feeds.bbci.co.uk/news/politics/rss.xml", source: "BBC News", category: "politics" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml", source: "NY Times", category: "politics" },
  // Technology
  { url: "https://feeds.bbci.co.uk/news/technology/rss.xml", source: "BBC News", category: "technology" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml", source: "NY Times", category: "technology" },
  { url: "https://www.theguardian.com/technology/rss", source: "The Guardian", category: "technology" },
  // Business
  { url: "https://feeds.bbci.co.uk/news/business/rss.xml", source: "BBC News", category: "business" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml", source: "NY Times", category: "business" },
  // Science
  { url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml", source: "BBC News", category: "science" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/Science.xml", source: "NY Times", category: "science" },
  // Health
  { url: "https://feeds.bbci.co.uk/news/health/rss.xml", source: "BBC News", category: "health" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/Health.xml", source: "NY Times", category: "health" },
  // Entertainment
  { url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml", source: "BBC News", category: "entertainment" },
  { url: "https://www.theguardian.com/culture/rss", source: "The Guardian", category: "entertainment" },
  // Sports
  { url: "https://feeds.bbci.co.uk/sport/rss.xml", source: "BBC Sport", category: "sports" },
];

function cleanHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function generateId(url: string): string {
  return crypto.createHash("md5").update(url).digest("hex").slice(0, 12);
}

export async function fetchFeed(feed: RSSFeed): Promise<NewsItem[]> {
  try {
    const parsed = await parser.parseURL(feed.url);
    const items: NewsItem[] = [];

    for (const item of (parsed.items || []).slice(0, 8)) {
      if (!item.title || !item.link) continue;

      let summary = "";
      if (item.contentSnippet) {
        summary = item.contentSnippet;
      } else if (item.content) {
        summary = cleanHtml(item.content);
      } else if (item.summary) {
        summary = cleanHtml(item.summary);
      }

      // Extract image
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mediaContent = (item as any)["media:content"];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mediaThumbnail = (item as any)["media:thumbnail"];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const enclosure = (item as any)["enclosure"];

      let imageUrl: string | undefined;
      if (mediaContent?.$?.url) imageUrl = mediaContent.$.url;
      else if (mediaThumbnail?.$?.url) imageUrl = mediaThumbnail.$.url;
      else if (enclosure?.url) imageUrl = enclosure.url;

      items.push({
        id: generateId(item.link),
        title: cleanHtml(item.title),
        summary: summary.slice(0, 300),
        url: item.link,
        source: feed.source,
        category: feed.category,
        publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
        imageUrl,
      });
    }

    return items;
  } catch {
    return [];
  }
}

export async function fetchAllNews(category: NewsCategory = "all"): Promise<NewsItem[]> {
  const feedsToFetch =
    category === "all" ? RSS_FEEDS : RSS_FEEDS.filter((f) => f.category === category);

  const results = await Promise.allSettled(feedsToFetch.map(fetchFeed));

  const allItems: NewsItem[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      allItems.push(...result.value);
    }
  }

  // Deduplicate by title similarity & sort by date
  const seen = new Set<string>();
  const unique: NewsItem[] = [];
  for (const item of allItems) {
    const key = item.title.toLowerCase().slice(0, 50);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }

  // Sort by published date (newest first)
  unique.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return unique.slice(0, 40);
}
