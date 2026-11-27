import { defineConfig } from "oxlint";

export default defineConfig({
  ignorePatterns: ["migrations", "worker-configuration.d.ts"],
});
