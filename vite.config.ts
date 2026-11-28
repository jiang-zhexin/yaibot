import { cloudflare } from "@cloudflare/vite-plugin";
import reylo from "reylo/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reylo(), cloudflare()],
  resolve: {
    tsconfigPaths: true,
  },
});
