import { expect, test, type Page } from "@playwright/test";

/**
 * Covers the Module 1 definition of done:
 *   - customer, agent and admin can each sign in and out
 *   - each lands on the right page
 *   - a customer opening /dashboard directly is redirected
 *   - all pages render
 *
 * Runs against demo mode (no Supabase credentials required).
 */
const ACCOUNTS = {
  customer: { email: "customer@demo.test", password: "customer123" },
  agent: { email: "agent@demo.test", password: "agent123" },
  admin: { email: "admin@demo.test", password: "admin123" },
} as const;

async function signIn(page: Page, account: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(account.email);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test.describe("route protection", () => {
  test("anonymous visitors are sent to the login page", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });

  test("login and register are reachable without a session", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();

    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Create account" })).toBeVisible();
  });
});

test.describe("role-based sign in", () => {
  test("customer lands on their own ticket list", async ({ page }) => {
    await signIn(page, ACCOUNTS.customer);

    await expect(page).toHaveURL(/\/tickets$/);
    await expect(page.getByRole("heading", { name: "My tickets" })).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Dashboard", exact: true })).toHaveCount(0);
  });

  test("customer is redirected away from /dashboard", async ({ page }) => {
    await signIn(page, ACCOUNTS.customer);
    await expect(page).toHaveURL(/\/tickets$/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/tickets$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toHaveCount(0);
  });

  test("agent lands on the dashboard and sees the whole queue", async ({ page }) => {
    await signIn(page, ACCOUNTS.agent);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    await page.goto("/tickets");
    await expect(page.getByRole("heading", { name: "Tickets" })).toBeVisible();
    await expect(page.getByRole("row")).toHaveCount(9); // header + 8 tickets
  });

  test("admin lands on the dashboard", async ({ page }) => {
    await signIn(page, ACCOUNTS.admin);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });

  test("rejects a wrong password without signing in", async ({ page }) => {
    await signIn(page, { email: ACCOUNTS.customer.email, password: "wrong-password" });

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText("Incorrect email or password.")).toBeVisible();
  });

  test("signing out returns to the login page and re-locks the app", async ({ page }) => {
    await signIn(page, ACCOUNTS.agent);
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/tickets");
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe("static pages", () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page, ACCOUNTS.agent);
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("ticket detail shows the description and comments", async ({ page }) => {
    await page.goto("/tickets");
    await page.getByRole("link", { name: "Cannot export invoice history to CSV" }).click();

    await expect(page.getByRole("heading", { name: "Cannot export invoice history to CSV" })).toBeVisible();
    await expect(page.getByText("3 comments")).toBeVisible();
    await expect(page.getByText("Thanks for the report.")).toBeVisible();
  });

  test("new ticket form validates before submitting", async ({ page }) => {
    await page.goto("/tickets/new");
    await page.getByRole("button", { name: "Create ticket" }).click();

    await expect(page.getByText("Give the ticket a short, specific title.")).toBeVisible();
    await expect(page.getByText("Describe what happened, what you expected and how to reproduce it.")).toBeVisible();
  });

  test("a customer cannot open another customer's ticket", async ({ page }) => {
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await signIn(page, ACCOUNTS.customer);
    await expect(page).toHaveURL(/\/tickets$/);

    // HD-1046 belongs to a different requester.
    await page.goto("/tickets/9f1c1a10-0005-4b1e-9a10-000000000005");
    await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();
  });
});
