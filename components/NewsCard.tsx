"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Laugh, ExternalLink, Clock, Tag } from "lucide-react";
import { NewsItem } from "@/lib/types";

interface NewsCardProps {
  item: NewsItem;
  featured?: boolean;
}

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

const CATEGORY_COLORS: Record<string, string> = {
  world: "bg-blue-500",
  politics: "bg-red-500",
  technology: "bg-purple-500",
  business: "bg-green-500",
  science: "bg-cyan-500",
  health: "bg-pink-500",
  entertainment: "bg-orange-500",
  sports: "bg-yellow-500",
  all: "bg-gray-500",
};

export default function NewsCard({ item, featured = false }: NewsCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const categoryColor = CATEGORY_COLORS[item.category] || "bg-gray-500";
  const encodedId = encodeURIComponent(item.id);

  const handleSatirize = () => {
    // Store article data in sessionStorage and navigate
    sessionStorage.setItem(`article_${item.id}`, JSON.stringify(item));
    router.push(`/article/${encodedId}`);
  };

  if (featured) {
    return (
      <div
        className="bg-white border-4 border-black shadow-[6px_6px_0_0_#000] overflow-hidden group cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image / Color Block */}
          <div
            className={`relative min-h-[200px] md:min-h-[280px] overflow-hidden ${
              !item.imageUrl ? "bg-yellow-400" : ""
            }`}
          >
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full min-h-[200px]">
                <span className="text-8xl opacity-30">📰</span>
              </div>
            )}
            {/* Featured badge */}
            <div className="absolute top-3 left-3 bg-black text-yellow-400 px-2 py-0.5 font-black text-xs tracking-widest uppercase">
              FEATURED
            </div>
          </div>

          {/* Content */}
          <div className="p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className={`${categoryColor} text-white text-xs font-bold px-2 py-0.5 uppercase tracking-wide`}>
                  {item.category}
                </span>
                <span className="text-gray-500 text-xs flex items-center gap-1">
                  <Clock size={10} />
                  {timeAgo(item.publishedAt)}
                </span>
              </div>

              <h2 className="text-xl font-black text-black mb-3 leading-tight group-hover:text-yellow-600 transition-colors">
                {item.title}
              </h2>

              <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-4">
                {item.summary}
              </p>
            </div>

            <div className="flex items-center gap-2 mt-auto">
              <button
                onClick={handleSatirize}
                className="flex-1 flex items-center justify-center gap-2 bg-yellow-400 text-black border-2 border-black px-4 py-2.5 font-black text-sm hover:bg-black hover:text-yellow-400 transition-colors shadow-[3px_3px_0_0_#000] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px]"
              >
                <Laugh size={16} />
                Satirize This!
              </button>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-center border-2 border-black p-2.5 hover:bg-gray-100 transition-colors"
                title="Read original"
              >
                <ExternalLink size={14} />
              </a>
            </div>

            <div className="mt-3 text-xs text-gray-500 flex items-center gap-1">
              <Tag size={10} />
              {item.source}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white border-2 border-black shadow-[4px_4px_0_0_#000] overflow-hidden flex flex-col transition-all ${
        isHovered ? "shadow-[6px_6px_0_0_#000] -translate-x-0.5 -translate-y-0.5" : ""
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image */}
      {item.imageUrl && (
        <div className="relative h-40 overflow-hidden bg-gray-100 border-b-2 border-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).parentElement!.style.display = "none";
            }}
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className={`${categoryColor} text-white text-xs font-bold px-2 py-0.5 uppercase tracking-wide`}>
            {item.category}
          </span>
          <span className="text-gray-400 text-xs flex items-center gap-1">
            <Clock size={10} />
            {timeAgo(item.publishedAt)}
          </span>
        </div>

        <h3 className="font-black text-black text-sm leading-snug mb-2 line-clamp-3 group-hover:text-yellow-600">
          {item.title}
        </h3>

        {item.summary && (
          <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 mb-3 flex-1">
            {item.summary}
          </p>
        )}

        <div className="mt-auto pt-2 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSatirize}
              className="flex-1 flex items-center justify-center gap-1.5 bg-yellow-400 text-black border-2 border-black px-3 py-2 font-black text-xs hover:bg-black hover:text-yellow-400 transition-colors shadow-[2px_2px_0_0_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
            >
              <Laugh size={12} />
              Satirize!
            </button>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-center border-2 border-black p-2 hover:bg-gray-100 transition-colors"
              title="Read original"
            >
              <ExternalLink size={12} />
            </a>
          </div>
          <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
            <Tag size={9} />
            {item.source}
          </p>
        </div>
      </div>
    </div>
  );
}
