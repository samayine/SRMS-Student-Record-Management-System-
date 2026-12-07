import { expect, test } from "@playwright/test";

test.describe("Authentication, RBAC & Admin Analytics", () => {
  test("logs in as Admin, verifies analytics charts, enforces RBAC, and logs out", async ({
    page,
  }) => {
    await page.goto("/");

    // Validation on empty submit
    await page.getByRole("button", { name: "Login" }).click();
    await expect(
      page.getByText(/Please select your user role to continue/i)
    ).toBeVisible();

    // Sign in via standard login form
    await page.locator("#login-role").selectOption("admin");
    await page.locator("#login-identifier").fill("admin@srms-academy.edu");
    await page.locator("#login-password").fill("Password123!");
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText("Welcome, Admin")).toBeVisible();
    await expect(page.getByText("Tuition Fee Breakdown")).toBeVisible();
    await expect(page.getByText("School-Wide Grade Distribution")).toBeVisible();

    // Verify RBAC blocks student route for admin
    await page.goto("/student");
    await expect(page.getByText("403 — Access Denied")).toBeVisible();
    await page.getByRole("link", { name: "Go to Your Portal" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // Logout returns to login screen
    await page.getByRole("button", { name: /Switch Role \/ Logout/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText("Welcome Back")).toBeVisible();
  });
});
