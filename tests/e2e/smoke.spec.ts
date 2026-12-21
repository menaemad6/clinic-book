import { expect, test } from "@playwright/test";

test("landing page renders the Klinic offer", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: /Appointments, without the/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Create your page" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "From signup to a live page in one sitting." })).toBeVisible();
  expect(errors).toEqual([]);
});
