import { expect, test } from "@playwright/test";

// The path a visitor takes: try the demo, look around, change a job, check the history.
test("demo account: dashboard, table, board and status history", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /your job search/i })).toBeVisible();

  await page.getByRole("button", { name: /try the demo/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Upcoming follow-ups")).toBeVisible();

  // Table: search narrows the list down.
  await page.goto("/applications?q=Pixel");
  await expect(page.locator("tbody tr")).toHaveCount(1);

  // Open it, write a note on the latest step, and see it saved after reopening.
  await page.getByRole("button", { name: "Pixel & Pine" }).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByText("History")).toBeVisible();
  await panel.getByRole("button", { name: "Add note" }).last().click();
  await panel.getByLabel("Note for this step").fill("Met the design lead");
  await panel.getByRole("button", { name: "Save note" }).click();
  // The editor closes once the note is saved.
  await expect(panel.getByLabel("Note for this step")).toHaveCount(0);
  await expect(panel.getByText("Met the design lead")).toBeVisible();
  await panel.getByRole("button", { name: "Cancel", exact: true }).click();

  await page.getByRole("button", { name: "Pixel & Pine" }).click();
  await expect(page.getByRole("dialog").getByText("Met the design lead")).toBeVisible();
  await page.keyboard.press("Escape");

  // Board view shows a column per status.
  await page.goto("/applications?view=board");
  for (const column of ["Saved", "Applied", "Interview", "Offer", "Rejected"]) {
    await expect(page.getByText(column, { exact: true }).first()).toBeVisible();
  }
});

test("protected pages send you to the login", async ({ page }) => {
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/login/);
});
