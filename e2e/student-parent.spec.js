import { expect, test } from "@playwright/test";

test.describe("Student & Parent Portals and Report Card", () => {
  test("Student views grades, semester comparison chart, and printable report card", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Student" }).click();

    await expect(page).toHaveURL(/\/student$/);
    await expect(page.getByText("ST/4536/7")).toBeVisible();

    await page.getByRole("link", { name: "Grade Result" }).click();
    await expect(page).toHaveURL(/\/student\/grade$/);
    await expect(page.getByText("Semester 1 vs. Semester 2 Comparison")).toBeVisible();
    await expect(page.getByText(/Average:/)).toBeVisible();

    // Switch semester
    await page.getByRole("combobox", { name: "Semester" }).selectOption("2");
    await expect(page.getByText(/Rank:/)).toBeVisible();

    // Navigate to Printable Report Card
    await page.getByRole("link", { name: "Report Card", exact: true }).first().click();
    await expect(page).toHaveURL(/\/student\/report-card$/);
    await expect(page.getByText("SRMS Academy")).toBeVisible();
    await expect(page.getByText("Abebe Kebede Tadesse")).toBeVisible();
    await expect(page.getByText("Cumulative GPA")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Print \/ Save as PDF/i })
    ).toBeVisible();
  });

  test("Parent views linked child grades, report card, and payment history", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Parent" }).click();

    await expect(page).toHaveURL(/\/parent$/);
    await expect(page.getByText("ST/4536/7")).toBeVisible();

    await page.getByRole("link", { name: "Report Card" }).click();
    await expect(page).toHaveURL(/\/parent\/report-card$/);
    await expect(page.getByText("Abebe Kebede Tadesse")).toBeVisible();
    await expect(page.getByText("Teacher Remarks")).toBeVisible();

    await page.getByRole("link", { name: "Payment Status" }).click();
    await expect(page).toHaveURL(/\/parent\/paymentstatus$/);
    await expect(page.getByText("PAY-1042")).toBeVisible();
  });
});
