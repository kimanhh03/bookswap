import AxeBuilder from "@axe-core/playwright";
import { expect, Page, test } from "@playwright/test";

// Accessibility audit (WCAG 2 A/AA rules) of every page, with data on screen,
// on a desktop and on a 375 px phone viewport.
const run = Date.now();

async function audit(page: Page) {
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 667 }]) {
  test(`no WCAG A/AA violations on any page at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/login");
    expect(await audit(page)).toEqual([]);

    await page.getByRole("button", { name: "No account? Sign up" }).click();
    await page.getByLabel("Email").fill(`a11y-${viewport.width}-${run}@example.com`);
    await page.getByLabel("Name").fill("A11y Tester");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign up" }).click();
    await page.getByLabel("Title").fill(`Accessible Book ${run}`);
    await page.getByLabel("Course code").fill("A11Y101");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText(`Accessible Book ${run}`)).toBeVisible();
    expect(await audit(page)).toEqual([]); // My books

    await page.goto("/");
    await expect(page.getByText(`Accessible Book ${run}`).first()).toBeVisible();
    expect(await audit(page)).toEqual([]); // Browse with results

    await page.goto("/requests");
    expect(await audit(page)).toEqual([]);

    // Nothing may overflow horizontally on a phone.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
}

test("keyboard only: the search form is reachable with Tab and focus is visible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab"); // skip link or brand
  let reached = false;
  for (let i = 0; i < 10 && !reached; i++) {
    reached = await page.evaluate(() => document.activeElement?.getAttribute("type") === "search");
    if (!reached) await page.keyboard.press("Tab");
  }
  expect(reached).toBe(true);
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe("none");
});
