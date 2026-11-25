import { expect, test } from "@playwright/test";

test("home renders the Once UI foundation", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");

  await expect(page.getByRole("heading", { name: "ClinicBook" })).toBeVisible();
  await expect(page.getByText("Once UI is live")).toBeVisible();
  expect(errors).toEqual([]);
});
