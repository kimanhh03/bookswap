import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    passWithNoTests: true,
    // One shared PostgreSQL database cannot be reset by several files at once.
    fileParallelism: !process.env.TEST_DATABASE_URL,
    env: { JWT_SECRET: "test-secret-not-used-in-production" },
  },
});
