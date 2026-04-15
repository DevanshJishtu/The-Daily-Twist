"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Laugh,
  Loader2,
  RefreshCw,
  AlertCircle,
  Share2,
  Tag,
  Clock,
} from "lucide-react";
import { NewsItem, SatirizedArticle } from "@/lib/types";

function timeAgo(dateStr: string): string {
  const now = new Date();
  const then = new Date(dateStr);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

const SATIRIZE_QUIPS = [
  "Our AI satirist is having an existential crisis... about your news story...",
  "Consulting the Department of Irony...",
  "Adding unnecessary gravitas to mundane events...",
  "Translating bureaucratic nonsense into comedy gold...",
  "Running the story through our Absurdity Amplifier™...",
  "Our writers are arguing about which metaphor is funniest...",
  "Cross-referencing with historical events that were also ridiculous...",
];

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [newsItem, setNewsItem] = useState<NewsItem | null>(null);
  const [satirized, setSatirized] = useState<SatirizedArticle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quip, setQuip] = useState(SATIRIZE_QUIPS[0]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Load article from sessionStorage
    try {
      const stored = sessionStorage.getItem(`article_${id}`);
      if (stored) {
        const item = JSON.parse(stored) as NewsItem;
        setNewsItem(item);
        satirizeArticle(item);
      } else {
        setError("Article not found. Please go back and try again.");
      }
    } catch {
      setError("Failed to load article data.");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const satirizeArticle = async (item: NewsItem) => {
    setIsLoading(true);
    setError(null);
    setSatirized(null);
    setQuip(SATIRIZE_QUIPS[Math.floor(Math.random() * SATIRIZE_QUIPS.length)]);

    try {
      const res = await fetch("/api/satirize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newsItem: item }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to satirize article");
      }

      const data = await res.json();
      setSatirized(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Satirization failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    if (!satirized) return;
    const text = `"${satirized.satiricalHeadline}" - via The Daily Twist`;
    try {
      if (navigator.share) {
        await navigator.share({ title: satirized.satiricalHeadline, text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0e8]">
      {/* Top bar */}
      <div className="sticky top-0 z-50 bg-yellow-400 border-b-4 border-black shadow-[0_4px_0_0_#000]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 font-black text-sm hover:bg-black hover:text-yellow-400 px-3 py-1.5 border-2 border-black transition-colors"
          >
            <ArrowLeft size={16} />
            Back to News
          </button>
          <div className="flex items-center gap-2 bg-black text-yellow-400 px-3 py-1.5 font-black text-xs tracking-widest uppercase">
            <Laugh size={14} />
            THE DAILY TWIST
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-10">
        {/* Loading state */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0_0_#000] max-w-md w-full text-center">
              <Loader2 size={48} className="animate-spin mx-auto mb-4 text-yellow-400" />
              <p className="font-black text-xl mb-2">Satirizing...</p>
              <p className="text-gray-500 text-sm">{quip}</p>
              {newsItem && (
                <div className="mt-4 p-3 bg-gray-50 border-2 border-gray-200 text-left">
                  <p className="text-xs text-gray-400 uppercase font-bold mb-1">Original Story</p>
                  <p className="text-sm font-bold text-gray-700 line-clamp-2">{newsItem.title}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="bg-red-100 border-4 border-red-500 p-8 max-w-md text-center shadow-[6px_6px_0_0_#ef4444]">
              <AlertCircle className="mx-auto mb-3 text-red-500" size={36} />
              <p className="font-black text-red-700 text-xl mb-2">Satirization Failed</p>
              <p className="text-red-600 text-sm mb-6">{error}</p>
              {newsItem && (
                <button
                  onClick={() => satirizeArticle(newsItem)}
                  className="flex items-center gap-2 mx-auto bg-red-500 text-white font-bold px-5 py-2.5 border-2 border-red-700 hover:bg-red-600 transition-colors"
                >
                  <RefreshCw size={14} />
                  Try Again
                </button>
              )}
            </div>
          </div>
        )}

        {/* Satirized Article */}
        {!isLoading && satirized && (
          <article className="bg-white border-4 border-black shadow-[8px_8px_0_0_#000]">
            {/* Article header */}
            <div className="border-b-4 border-black p-6 bg-yellow-400">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-black text-yellow-400 font-black text-xs px-2 py-0.5 uppercase tracking-widest">
                  SATIRE
                </span>
                <span className="font-bold text-xs text-black/60 uppercase tracking-wide">
                  {satirized.original.category}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-black leading-tight mb-4">
                {satirized.satiricalHeadline}
              </h1>
              <p className="text-lg font-medium text-black/80 leading-relaxed">
                {satirized.satiricalSummary}
              </p>
            </div>

            {/* Byline & meta */}
            <div className="border-b-2 border-gray-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-sm text-black">{satirized.satiricalByline}</p>
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                  <span className="flex items-center gap-1">
                    <Tag size={10} />
                    Originally from {satirized.original.source}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={10} />
                    {timeAgo(satirized.original.publishedAt)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 border-2 border-black px-3 py-1.5 font-bold text-xs hover:bg-black hover:text-yellow-400 transition-colors"
                >
                  <Share2 size={12} />
                  {copied ? "Copied!" : "Share"}
                </button>
                <button
                  onClick={() => satirizeArticle(satirized.original)}
                  className="flex items-center gap-1.5 bg-yellow-400 border-2 border-black px-3 py-1.5 font-bold text-xs hover:bg-black hover:text-yellow-400 transition-colors"
                >
                  <RefreshCw size={12} />
                  Re-satirize
                </button>
              </div>
            </div>

            {/* Article image */}
            {satirized.original.imageUrl && (
              <div className="border-b-4 border-black overflow-hidden max-h-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={satirized.original.imageUrl}
                  alt={satirized.satiricalHeadline}
                  className="w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).parentElement!.style.display = "none";
                  }}
                />
              </div>
            )}

            {/* Article body */}
            <div className="px-6 py-8">
              <div className="prose prose-lg max-w-none">
                {satirized.satiricalBody.split("\n\n").filter(Boolean).map((paragraph, i) => (
                  <p
                    key={i}
                    className="text-gray-800 leading-relaxed mb-5 text-base first-letter:text-4xl first-letter:font-black first-letter:float-left first-letter:mr-2 first-letter:leading-none"
                    style={i === 0 ? {} : { textIndent: "0" }}
                  >
                    {i === 0 ? paragraph : paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="border-t-2 border-dashed border-gray-300 mx-6 mb-6" />
            <div className="px-6 pb-6">
              <div className="bg-gray-50 border-2 border-gray-300 p-4 rounded-sm">
                <p className="text-xs text-gray-500 italic">
                  <span className="font-black text-gray-700 not-italic">⚠️ SATIRE DISCLAIMER: </span>
                  {satirized.disclaimer}
                </p>
              </div>
            </div>

            {/* Original article link */}
            <div className="border-t-4 border-black px-6 py-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2 font-bold uppercase tracking-wide">
                Read the real (boring) version:
              </p>
              <a
                href={satirized.original.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-bold text-black hover:text-yellow-600 transition-colors underline decoration-2 underline-offset-2"
              >
                <ExternalLink size={14} />
                {satirized.original.title}
              </a>
              <p className="text-xs text-gray-400 mt-1">via {satirized.original.source}</p>
            </div>
          </article>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t-4 border-black bg-black text-yellow-400 mt-16 py-6">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="font-black text-lg mb-1">THE DAILY TWIST</p>
          <p className="text-xs text-yellow-400/60">Facts preserved. Dignity optional.</p>
        </div>
      </footer>
    </div>
  );
}
