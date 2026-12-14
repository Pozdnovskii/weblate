import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "weblate",
    // @astrojs/cloudflare 15 needs 2026-08-04 or later.
    compatibilityDate: "2026-12-11",
    entrypoint: "./src/worker.ts",
    observability: { enabled: true },
    assets: {
      // Only the API runs the Worker; pages and files come straight from the
      // assets, never through Astro's handler and its cache headers.
      runWorkerFirst: ["/api/*"],
      htmlHandling: "drop-trailing-slash",
      notFoundHandling: "404-page",
    },
    // Daily scoring of the chat conversations for Insights (src/worker.ts).
    triggers: [triggers.scheduled({ schedule: "0 4 * * *" })],
    env: {
      // Values live in the dashboard (type Secret); declared here for the types.
      ANTHROPIC_API_KEY: bindings.secret(),
      SANITY_ORGANIZATION_TOKEN: bindings.secret(), // Context Editor
      SANITY_DEPLOY_HOOK: bindings.secret(),
      // Astro's sessions binding, unused by the site but always added by the
      // adapter. Pinned to the existing namespace: without an id, deploy tries
      // to create it again and fails (code 10014).
      SESSION: bindings.kv({ id: "7b5a2baa741b47cd90f3cb8cf37a47e0" }),
      CHAT_RATE_LIMIT: bindings.rateLimit({
        namespace: "2002",
        simple: { limit: 5, period: 60 },
      }),
      ASSETS: bindings.assets(),
    },
  },
});
