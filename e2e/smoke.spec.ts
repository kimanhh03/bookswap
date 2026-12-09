import { test, expect } from "@playwright/test";

test("app loads the browse page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Find a book" })).toBeVisible();
});
