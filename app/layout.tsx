import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Daily Twist — Real News. Ridiculous Spin.",
  description:
    "A satirical news aggregator that turns real headlines into fun reads. Facts preserved. Dignity optional.",
  keywords: ["satire", "news", "comedy", "funny news", "satirical news"],
  openGraph: {
    title: "The Daily Twist",
    description: "Real News. Ridiculous Spin.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
