import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";

const isGhPages = process.env.GITHUB_PAGES === "true";

export default defineConfig({
  site: "https://c0nsTantin77.github.io",
  base: isGhPages ? "/ml-exam-qa" : "/",
  devToolbar: {
    enabled: false,
  },
  integrations: [vue()],
  build: {
    assets: "_astro",
  },
});
