import { expect, test } from "@playwright/test";

test("floating clinic assistant answers a clinic question on the public page", async ({ page }) => {
  await page.goto("/s/dr-ahmed");
  await expect(
    page.getByRole("heading", { level: 1, name: /Dr\. Ahmed Hassan Clinic/i }),
  ).toBeVisible();

  const launcher = page.getByRole("button", { name: "Ask Klinic" });
  await expect(launcher).toBeVisible();
  await launcher.click();

  const dialog = page.getByRole("dialog", {
    name: /Dr\. Ahmed Hassan Clinic clinic assistant/i,
  });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/This is a booking assistant, not a diagnosis/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");

  await dialog.getByLabel("Ask a question").fill("Where are you located?");
  await dialog.getByRole("button", { name: "Send message" }).click();

  await expect(dialog.getByText("Where are you located?").last()).toBeVisible();

  const assistantBubbles = dialog.locator(
    ".cb-chat-row:not(.is-user) .cb-chat-bubble:not(.cb-chat-typing)",
  );
  await expect(assistantBubbles).toHaveCount(2, { timeout: 30_000 });
  await expect(assistantBubbles.nth(1)).not.toHaveClass(/is-typing/, { timeout: 30_000 });
  const reply = (await assistantBubbles.nth(1).textContent()) ?? "";
  expect(reply.length).toBeGreaterThan(10);
  expect(reply).not.toMatch(/could not reach/i);

  await dialog.getByRole("button", { name: "Close assistant" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Book an appointment" }).first()).toBeVisible();
});

test("chat widget fits a 360px mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/s/dr-ahmed");
  await page.getByRole("button", { name: "Ask Klinic" }).click();
  const dialog = page.getByRole("dialog", {
    name: /Dr\. Ahmed Hassan Clinic clinic assistant/i,
  });
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  await expect(dialog.getByLabel("Ask a question")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Send message" })).toBeVisible();
});
