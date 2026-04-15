"use client";

import { NewsCategory } from "@/lib/types";

const CATEGORIES: { id: NewsCategory; label: string; emoji: string }[] = [
  { id: "all", label: "All News", emoji: "🌍" },
  { id: "world", label: "World", emoji: "🗺️" },
  { id: "politics", label: "Politics", emoji: "🏛️" },
  { id: "technology", label: "Technology", emoji: "💻" },
  { id: "business", label: "Business", emoji: "💼" },
  { id: "science", label: "Science", emoji: "🔬" },
  { id: "health", label: "Health", emoji: "🏥" },
  { id: "entertainment", label: "Entertainment", emoji: "🎭" },
  { id: "sports", label: "Sports", emoji: "⚽" },
];

interface CategoryFilterProps {
  selected: NewsCategory;
  onChange: (category: NewsCategory) => void;
}

export default function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="bg-white border-b-2 border-black">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-1 overflow-x-auto py-2 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onChange(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-bold text-sm whitespace-nowrap border-2 transition-all ${
                selected === cat.id
                  ? "bg-black text-yellow-400 border-black"
                  : "bg-white text-black border-black hover:bg-yellow-400 hover:text-black"
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
