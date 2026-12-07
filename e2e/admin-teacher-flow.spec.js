import { expect, test } from "@playwright/test";

const TEMP_FIRST = "Playwright";
const TEMP_MIDDLE = "E2E";
const TEMP_LAST = "Student";
const TEMP_EMAIL = "e2e.playwright.student@srms-academy.edu";

test.describe("Admin & Teacher End-to-End Workflows", () => {
  test.afterEach(async ({ request }) => {
    // Best-effort cleanup if a test failed before deleting the temporary student
    const loginRes = await request.post("http://127.0.0.1:4000/api/v1/auth/login", {
      data: {
        identifier: "admin@srms-academy.edu",
        password: "Password123!",
        role: "admin",
      },
    });
    if (!loginRes.ok()) return;
    const { token } = await loginRes.json();
    const listRes = await request.get("http://127.0.0.1:4000/api/v1/admin/students", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!listRes.ok()) return;
    const { students } = await listRes.json();
    const stray = (students || []).find((s) => s.email === TEMP_EMAIL);
    if (stray) {
      await request.delete(
        `http://127.0.0.1:4000/api/v1/admin/students/${stray.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    }
  });

  test("Admin creates & exports student, Teacher grades & exports CSV, Admin cleans up", async ({
    page,
  }) => {
    // 1. Admin creates student and exports CSV
    await page.goto("/");
    await page.getByRole("button", { name: "Admin" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.getByRole("link", { name: "Manage Students" }).first().click();
    await expect(page).toHaveURL(/\/admin\/managestudents$/);

    await page.getByPlaceholder("First Name").fill(TEMP_FIRST);
    await page.getByPlaceholder("Middle Name").fill(TEMP_MIDDLE);
    await page.getByPlaceholder("Last Name").fill(TEMP_LAST);
    await page.locator('input[name="dob"]').fill("2011-09-15");
    await page.getByPlaceholder("Email").fill(TEMP_EMAIL);
    await page.getByPlaceholder("Class (e.g. Grade 7B)").fill("Grade 7B");
    await page.getByRole("button", { name: "Add Student" }).click();

    await expect(page.getByText(TEMP_EMAIL)).toBeVisible();

    const adminDownloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export CSV" }).click();
    const adminDownload = await adminDownloadPromise;
    expect(adminDownload.suggestedFilename()).toBe("srms-students-roster.csv");

    await page.getByRole("button", { name: /Switch Role \/ Logout/i }).click();

    // 2. Teacher views analytics, sees new student in Grade Input, and exports CSV
    await page.getByRole("button", { name: "Teacher" }).click();
    await expect(page).toHaveURL(/\/teacher\/dashboard$/);
    await expect(page.getByText("Physics Class Analytics")).toBeVisible();
    await expect(page.getByText("Score Distribution Histogram")).toBeVisible();

    await page.getByRole("link", { name: "Input Grade" }).click();
    await expect(page).toHaveURL(/\/teacher\/dashboard\/inputgrade$/);
    await page.getByPlaceholder("Search by name or ID...").fill(TEMP_FIRST);
    await expect(page.getByText(`${TEMP_FIRST} ${TEMP_MIDDLE}`)).toBeVisible();

    const teacherDownloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export CSV" }).click();
    const teacherDownload = await teacherDownloadPromise;
    expect(teacherDownload.suggestedFilename()).toBe(
      "grades-physics-semester-1.csv"
    );

    await page.getByRole("button", { name: /Switch Role \/ Logout/i }).click();

    // 3. Admin deletes the temporary student
    await page.getByRole("button", { name: "Admin" }).click();
    await page.getByRole("link", { name: "Manage Students" }).first().click();
    await page.getByPlaceholder("Search by name, ID, or class...").fill(TEMP_FIRST);
    await page.getByRole("button", { name: `Delete ${TEMP_FIRST}` }).click();
    await expect(page.getByText(TEMP_EMAIL)).not.toBeVisible();
  });
});
