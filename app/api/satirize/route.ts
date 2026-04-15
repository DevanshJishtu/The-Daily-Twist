import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { NewsItem, SatirizedArticle } from "@/lib/types";

export const dynamic = "force-dynamic";

const client = new Anthropic();

const SATIRIZE_PROMPT = `You are a brilliant satirical writer in the tradition of The Onion, Private Eye, and The Daily Show. Your job is to take a real news story and transform it into a satirical piece that:

1. **Preserves all real facts** - never make up false information
2. **Adds sharp wit and humor** - exaggerate absurdities, highlight ironies
3. **Uses dry, deadpan delivery** - the funnier for its straight-faced tone
4. **Punches at power, not at victims** - direct humor at institutions, systems, public figures (not private individuals)
5. **Keeps it fun, not mean-spirited** - the goal is laughter and perspective, not cruelty

You must respond with ONLY valid JSON (no markdown, no code blocks) in this exact format:
{
  "satiricalHeadline": "A punchy, witty headline that reimagines the story (max 15 words)",
  "satiricalSummary": "A 2-3 sentence satirical summary that sounds like a real news lede but with comic twist (max 80 words)",
  "satiricalBody": "A 3-4 paragraph satirical article body. Use the inverted pyramid. Include fake expert quotes, ironic observations, and absurdist-but-grounded commentary. Keep all real facts intact. (~250 words)",
  "satiricalByline": "By [made-up funny journalist name] | [fake but plausible news desk, e.g. 'Senior Correspondent for Obvious Things']",
  "disclaimer": "A short, funny disclaimer reminding readers this is satire (1 sentence, witty)"
}`;

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured. Set ANTHROPIC_API_KEY environment variable." },
      { status: 500 }
    );
  }

  let newsItem: NewsItem;
  try {
    const body = await request.json();
    newsItem = body.newsItem;
    if (!newsItem?.title) {
      return NextResponse.json({ error: "Invalid news item" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const userMessage = `Transform this real news story into satire:

**Headline:** ${newsItem.title}
**Source:** ${newsItem.source}
**Category:** ${newsItem.category}
**Summary:** ${newsItem.summary || "No summary available"}
**Published:** ${new Date(newsItem.publishedAt).toLocaleDateString()}

Remember: preserve all facts, add wit, keep it fun. Return ONLY valid JSON.`;

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: SATIRIZE_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    // Parse JSON response
    let satirized;
    try {
      // Strip any potential markdown code blocks
      const cleaned = content.text.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
      satirized = JSON.parse(cleaned);
    } catch {
      throw new Error("Failed to parse satirized response as JSON");
    }

    const result: SatirizedArticle = {
      original: newsItem,
      satiricalHeadline: satirized.satiricalHeadline || newsItem.title,
      satiricalSummary: satirized.satiricalSummary || newsItem.summary,
      satiricalBody: satirized.satiricalBody || "",
      satiricalByline: satirized.satiricalByline || "By Our Correspondent",
      disclaimer: satirized.disclaimer || "This is satire. All facts are real; all jokes are ours.",
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error satirizing article:", error);
    return NextResponse.json(
      { error: "Failed to satirize article. Please try again." },
      { status: 500 }
    );
  }
}
