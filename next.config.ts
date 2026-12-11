import type { NextConfig } from "next";
import { HTML_LIMITED_BOT_UA_RE } from "next/dist/shared/lib/router/utils/html-bots";

// Crawlers that read <head> without running JavaScript get their metadata before
// the page streams. Setting this replaces Next's built-in list, so start from it.
const htmlLimitedBots = new RegExp(
  [
    HTML_LIMITED_BOT_UA_RE.source,
    "Googlebot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|PerplexityBot|Perplexity-User",
    "CCBot|Amazonbot|meta-externalagent|TelegramBot|Pinterestbot",
  ].join("|"),
  "i",
);

const nextConfig: NextConfig = {
  htmlLimitedBots,
  // Read at runtime by the share images (lib/og.tsx), so bundle them explicitly.
  outputFileTracingIncludes: {
    "/**/opengraph-image": ["./assets/fonts/*.ttf", "./public/land-symbol-color.svg"],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
