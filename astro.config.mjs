import { defineConfig, fontProviders, svgoOptimizer } from "astro/config";
import { fileURLToPath } from "url";

import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  // Only for /api/chat (prerender = false); every page stays static, prerendered
  // in Node. "compile" optimises images at build with the Sharp config below;
  // "custom" did too, but broke /_image in dev, where Sharp cannot load in workerd.
  adapter: cloudflare({ imageService: "compile", prerenderEnvironment: "node" }),
  i18n: {
    locales: ["en", "bg", "es", "ru"],
    defaultLocale: "en",
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@styles": fileURLToPath(new URL("./src/styles", import.meta.url)),
      },
    },
  },
  site: "https://weblateweb.dev",
  trailingSlash: "never",
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en-US", bg: "bg-BG", es: "es-ES", ru: "ru-RU" },
      },
    }),
  ],
  image: {
    layout: "constrained",
    domains: ["cdn.sanity.io"],
    service: {
      entrypoint: "astro/assets/services/sharp",
      config: {
        // effort 6 took ~30x longer than 4 (Sharp's default) for ~3% smaller files;
        // with ~260 variants it was 5 of the 6 build minutes.
        webp: { effort: 4, quality: 80 },
        avif: { effort: 9, quality: 70 },
      },
    },
  },
  experimental: {
    svgOptimizer: svgoOptimizer(),
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Space Grotesk",
      cssVariable: "--font-space-grotesk",
      fallbacks: ["sans-serif"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/SpaceGrotesk-Regular.woff2"],
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Space Mono",
      cssVariable: "--font-space-mono",
      fallbacks: ["monospace"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/SpaceMono-Regular.woff2"],
          },
        ],
      },
    },
  ],
});
