import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    passWithNoTests: true,
    env: { JWT_SECRET: "test-secret-not-used-in-production" },
  },
});
