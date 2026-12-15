import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";

const isGhPages = process.env.GITHUB_PAGES === "true";

export default defineConfig({
  site: "https://parabol-tum.github.io",
  base: isGhPages ? "/in2064" : "/",
  devToolbar: {
    enabled: false,
  },
  integrations: [vue()],
  build: {
    assets: "_astro",
  },
});
