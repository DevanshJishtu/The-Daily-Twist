# 📰 The Daily Twist — Real News. Ridiculous Spin.

A satirical news aggregator that fetches real headlines from major outlets (BBC, NY Times, The Guardian) and transforms them into witty, satirical reads using Claude AI — while preserving every fact.

## Features

- 🌍 **Live news** from BBC, NY Times, The Guardian via RSS (no API key needed for news)
- 😂 **AI-powered satire** using Claude Haiku — fast, funny, fact-preserving
- 🗂️ **8 categories**: World, Politics, Technology, Business, Science, Health, Entertainment, Sports
- 📱 **Responsive** — works beautifully on mobile and desktop
- ⚡ **Zero setup for users** — just visit the URL

## Deploy to Vercel (Recommended — Free)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Add environment variable: `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com)
4. Click **Deploy** — done! Share the URL with anyone.

## Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Add your API key
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# 3. Start the dev server
npm run dev

# Visit http://localhost:3000
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **News**: RSS feeds via `rss-parser`
- **Satire engine**: Claude Haiku via `@anthropic-ai/sdk`
- **Icons**: Lucide React

## How It Works

1. On page load, the app fetches RSS feeds from major news outlets server-side
2. Deduplicates and sorts stories by recency
3. When you click "Satirize!", the article is sent to Claude Haiku with a carefully crafted prompt
4. Claude returns a satirical headline, summary, full article body, byline, and disclaimer
5. The result is displayed in a beautiful newspaper-style layout
