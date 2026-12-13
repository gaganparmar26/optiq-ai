import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Optiq AI | AI API Cost Optimizer",
    template: "%s | Optiq AI",
  },
  description:
    "Analyze your LLM API spending, discover smarter models, and reduce your AI infrastructure costs without compromising quality.",
  applicationName: "Optiq AI",
  keywords: [
    "LLM cost optimizer",
    "AI API pricing",
    "LLM model comparison",
    "AI cost analysis",
    "OpenAI cost optimization",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
