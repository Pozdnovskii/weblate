import { defineConfig, fontProviders, svgoOptimizer } from "astro/config";
import { fileURLToPath } from "url";

import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";
import cloudflare from "@astrojs/cloudflare";
import { napiImageService } from "@astrojs/image-napi";

export default defineConfig({
  // Only for /api/chat (prerender = false); every page stays static, prerendered
  // in Node. "compile" optimises images at build with the service below;
  // "custom" did too, but broke /_image in dev, where Sharp cannot load in workerd.
  adapter: cloudflare({ imageService: "compile", prerenderEnvironment: "node" }),
  i18n: {
    locales: ["en", "bg", "es", "ru"],
    defaultLocale: "en",
  },
  vite: {
    plugins: [tailwindcss()],
    // Astro externalises only "sharp"; bundling napi's native .node binary fails.
    // Pages prerender in Node, so the import resolves from node_modules (hence the
    // direct dependency on @napi-rs/image).
    environments: {
      prerender: { build: { rolldownOptions: { external: ["@napi-rs/image"] } } },
    },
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
    // Same split the adapter's "compile" mode builds for Sharp: the native
    // service runs at build in Node, the worker only gets the workerd stub.
    service: {
      // Every image is served as AVIF only (Baseline since 2024), so WebP
      // options would configure nothing.
      build: napiImageService({ avif: { quality: 70 } }),
      runtime: { entrypoint: "@astrojs/cloudflare/image-service-workerd" },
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
