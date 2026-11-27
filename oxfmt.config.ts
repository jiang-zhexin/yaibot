import { defineConfig } from "oxfmt";

export default defineConfig({
  sortImports: true,
  ignorePatterns: ["migrations", "worker-configuration.d.ts"],
});
