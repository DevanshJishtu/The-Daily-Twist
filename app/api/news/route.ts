import { NextRequest, NextResponse } from "next/server";
import { fetchAllNews } from "@/lib/rss-fetcher";
import { NewsCategory } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "all") as NewsCategory;

  try {
    const news = await fetchAllNews(category);
    return NextResponse.json({ news, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Error fetching news:", error);
    return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
  }
}
