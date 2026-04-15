"use client";

import { useState, useEffect, useCallback } from "react";
import { AlertCircle, Newspaper } from "lucide-react";
import Header from "@/components/Header";
import CategoryFilter from "@/components/CategoryFilter";
import NewsCard from "@/components/NewsCard";
import { NewsItem, NewsCategory } from "@/lib/types";

const LOADING_QUIPS = [
  "Scouring the internet for things to make fun of...",
  "Bribing journalists with imaginary coffee...",
  "Translating serious news into mild chaos...",
  "Consulting our team of highly paid satirists...",
  "Separating facts from more facts (we add the jokes)...",
  "Feeding the hamsters that power our news servers...",
];

export default function HomePage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<NewsCategory>("all");
  const [quip, setQuip] = useState(LOADING_QUIPS[0]);

  const fetchNews = useCallback(async (cat: NewsCategory) => {
    setIsLoading(true);
    setError(null);
    setQuip(LOADING_QUIPS[Math.floor(Math.random() * LOADING_QUIPS.length)]);

    try {
      const res = await fetch(`/api/news?category=${cat}`);
      if (!res.ok) throw new Error("Failed to fetch news");
      const data = await res.json();
      setNews(data.news || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(category);
  }, [category, fetchNews]);

  const handleCategoryChange = (cat: NewsCategory) => {
    setCategory(cat);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#f5f0e8]">
      <Header onRefresh={() => fetchNews(category)} isLoading={isLoading} />
      <CategoryFilter selected={category} onChange={handleCategoryChange} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Masthead date */}
        <div className="flex items-center justify-between mb-6 pb-2 border-b-2 border-black">
          <p className="text-xs font-bold text-gray-500 tracking-widest uppercase">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
          {!isLoading && news.length > 0 && (
            <p className="text-xs text-gray-400">
              {news.length} stories aggregated &bull; Click any story to get satirized!
            </p>
          )}
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-black rounded-full animate-spin border-t-yellow-400" />
              <Newspaper className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" size={24} />
            </div>
            <p className="text-black font-bold text-lg text-center max-w-xs">{quip}</p>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="bg-red-100 border-4 border-red-500 p-6 max-w-md text-center shadow-[6px_6px_0_0_#ef4444]">
              <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
              <p className="font-black text-red-700 text-lg mb-2">Breaking: We Broke It</p>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={() => fetchNews(category)}
                className="bg-red-500 text-white font-bold px-4 py-2 border-2 border-red-700 hover:bg-red-600 transition-colors"
              >
                Try Again (Bravely)
              </button>
            </div>
          </div>
        )}

        {/* News Grid */}
        {!isLoading && !error && news.length > 0 && (
          <div className="space-y-8">
            {/* Featured story */}
            {news[0] && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-yellow-400 border-2 border-black" />
                  <h2 className="font-black text-xs tracking-widest uppercase">Top Story</h2>
                </div>
                <NewsCard item={news[0]} featured />
              </div>
            )}

            {/* Rest of news grid */}
            {news.length > 1 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 bg-black" />
                  <h2 className="font-black text-xs tracking-widest uppercase">More News to Ruin Your Day (Tastefully)</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {news.slice(1).map((item) => (
                    <NewsCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && news.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <span className="text-6xl">🗞️</span>
            <p className="font-black text-2xl">No News Is... Still News</p>
            <p className="text-gray-500">
              Nothing found for this category. Try another one, or wait for the world to do something weird.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t-4 border-black bg-black text-yellow-400 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-black text-lg mb-1">THE DAILY TWIST</p>
          <p className="text-xs text-yellow-400/60 max-w-lg mx-auto">
            All news articles are sourced from real outlets. Satirical content is generated by AI and is clearly labeled. Facts are preserved; jokes are our own addition. We are not responsible for coffee spilled while laughing.
          </p>
        </div>
      </footer>
    </div>
  );
}
