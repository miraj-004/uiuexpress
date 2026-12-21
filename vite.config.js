import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  // Pages can serve the standalone index directly. Vite always builds from source.
  plugins: [{
    name: "uiu-source-entry",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        return ctx.filename.endsWith("index.html")
          ? readFileSync(new URL("./app.html", import.meta.url), "utf8")
          : html;
      },
    },
  }],
  build: {
    rollupOptions: { output: { inlineDynamicImports: true } },
    chunkSizeWarningLimit: 1400,
  },
});
