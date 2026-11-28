import { defineConfig } from "oxlint";

export default defineConfig({
  ignorePatterns: ["migrations/*", ".cloudflare/*"],
});
