import { expect, Page, test } from "@playwright/test";

// Main flow: owner lists a book → another student finds it and sends a borrow request.
const run = Date.now();

async function signUp(page: Page, name: string, email: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: "No account? Sign up" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByText(name)).toBeVisible();
}

test("a student lists a book and another student requests it", async ({ page }) => {
  const title = `Clean Code ${run}`;

  await signUp(page, "Owner Lan", `lan-${run}@example.com`);
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Course code").fill("SWE201");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: title })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();

  await signUp(page, "Borrower Minh", `minh-${run}@example.com`);
  await page.getByRole("link", { name: "BookSwap" }).click();
  await page.getByLabel(/Search by title/).fill(String(run));
  await page.getByRole("button", { name: "Search" }).click();
  const results = page.getByRole("list", { name: "Search results" });
  await expect(results.getByRole("listitem")).toHaveCount(1);

  await results.getByRole("button", { name: `Request ${title}` }).click();
  await page.getByLabel("Message to the owner").fill("Can I borrow it this semester?");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("status")).toHaveText(/Request sent to Owner Lan/);
});
