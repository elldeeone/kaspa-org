import { expect, test } from "@playwright/test";

test("offers every registered language", async ({ page }) => {
  await page.goto("/");
  const selector = page.locator("[data-language-selector]:visible");
  const trigger = selector.getByRole("button", {
    name: "Language",
    exact: true,
  });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const menu = selector.getByRole("menu", { name: "Language" });
  await expect(
    menu.getByRole("menuitemradio", { name: "English" }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(
    menu.getByRole("menuitemradio", { name: "Español" }),
  ).toBeVisible();
});

test("loading earlier pages keeps the language menu open until the reader scrolls", async ({
  page,
}) => {
  let release!: () => void;
  const waitForMenu = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/next", async (route) => {
    if (route.request().headers()["next-action"]) await waitForMenu;
    await route.continue();
  });
  await page.goto("/next");
  const selector = page.locator("[data-language-selector]:visible");
  const menu = selector.getByRole("menu");
  try {
    await selector
      .getByRole("button", { name: "Language", exact: true })
      .click();
    await expect(menu).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator("#page-build #run-a-node")).toBeAttached();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect(menu).toBeVisible();
  await page.evaluate(() => window.scrollBy({ top: 200, behavior: "instant" }));
  await expect(menu).toBeHidden();
});
