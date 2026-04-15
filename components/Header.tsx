"use client";

import { Newspaper, Laugh, RefreshCw } from "lucide-react";

interface HeaderProps {
  onRefresh?: () => void;
  isLoading?: boolean;
}

export default function Header({ onRefresh, isLoading }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-yellow-400 border-b-4 border-black shadow-[0_4px_0_0_#000]">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="bg-black text-yellow-400 p-2 rounded-sm">
              <Newspaper size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-black leading-none">
                THE DAILY TWIST
              </h1>
              <p className="text-xs font-bold text-black/70 tracking-widest uppercase">
                Real News. Ridiculous Spin.
              </p>
            </div>
          </div>

          {/* Tagline + Refresh */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-black text-yellow-400 px-3 py-1.5 rounded-sm">
              <Laugh size={16} />
              <span className="text-xs font-bold tracking-wide">Facts preserved. Dignity optional.</span>
            </div>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="flex items-center gap-1.5 bg-black text-yellow-400 px-3 py-1.5 rounded-sm font-bold text-sm hover:bg-yellow-400 hover:text-black border-2 border-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
