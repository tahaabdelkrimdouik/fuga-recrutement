import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "fuga-recrutement",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-18",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      AI: bindings.ai({ dev: { remote: true } }),
      SUPABASE_URL: bindings.text("https://iolylissyagrpejfdpvz.supabase.co"),
      // Values: .dev.vars locally, Cloudflare secrets in production.
      SUPABASE_SECRET_KEY: bindings.secret(),
      ELEVENLABS_API_KEY: bindings.secret(),
      SLACK_BOT_TOKEN: bindings.secret(),
      SLACK_CHANNEL_ID: bindings.secret(),
      CODE_RH: bindings.secret(),
      CODE_RESTAURANT: bindings.secret(),
    },
  }),
});
