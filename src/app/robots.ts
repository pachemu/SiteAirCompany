import type { MetadataRoute } from "next";

import { SITE_URL } from "@/shared/config/site";

export const dynamic = "force-static";

// Поисковики и AI-краулеры, которым явно открыт весь сайт.
const SEARCH_AND_AI_BOTS = [
  "Yandex",
  "Googlebot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: SEARCH_AND_AI_BOTS, allow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  };
}
