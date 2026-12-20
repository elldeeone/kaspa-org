import { expect, test } from "@playwright/test";

test("mobile section nav opens after scrolling and navigates to a section", async ({
  page,
}, testInfo) => {
  test.skip(
    !testInfo.project.name.includes("mobile"),
    "Mobile-only section-nav smoke",
  );

  // Hold the earlier pages until the section sheet has pinned the body.
  let release!: () => void;
  const menuOpen = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/build", async (route) => {
    if (route.request().headers()["next-action"]) await menuOpen;
    await route.continue();
  });
  const prefetch = page.waitForRequest((request) =>
    Boolean(request.headers()["next-action"]),
  );
  await page.goto("/build");
  await prefetch;
  // Begin scrolling while HODL is still adjacent, before jumping to #paths.
  await page.mouse.wheel(0, 40);
  await page.locator("#paths").scrollIntoViewIfNeeded();

  const sectionNavToggle = page.getByRole("button", {
    name: /open page sections, current section/i,
  });

  const sectionSheet = page.getByRole("dialog", { name: /page sections/i });
  const buildTop = () =>
    page
      .locator("#page-build")
      .evaluate((node) => node.getBoundingClientRect().top);
  let beforeLoad: number;
  try {
    await sectionNavToggle.click();
    await expect(sectionSheet).toBeVisible();
    beforeLoad = await buildTop();
  } finally {
    release();
  }
  await expect(page.locator("#page-hodl #wallet")).toBeAttached();
  expect(Math.abs((await buildTop()) - beforeLoad)).toBeLessThan(2);
  await expect(sectionSheet).toBeVisible();

  await sectionSheet.locator('a[href="#build-help"]').click();

  await expect(page).toHaveURL(/\/build#build-help$/);
  await expect(page.locator("#build-help")).toBeInViewport();
});

test("mobile navigation only exposes links when the menu is open", async ({
  page,
}, testInfo) => {
  test.skip(
    !testInfo.project.name.includes("mobile"),
    "Mobile-only navigation smoke",
  );

  await page.goto("/");

  const mobileMenu = page.locator("#mobile-nav-links");
  const mobileLinks = mobileMenu.locator("a");
  const menuToggle = page.getByRole("button", { name: /toggle menu/i });

  await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
  await expect(mobileMenu).toHaveAttribute("inert", "");

  for (let index = 0; index < (await mobileLinks.count()); index += 1) {
    await expect(mobileLinks.nth(index)).toHaveAttribute("tabindex", "-1");
  }

  await expect(menuToggle).toBeVisible();
  await menuToggle.focus();
  await expect(menuToggle).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
  await expect(mobileMenu).not.toHaveAttribute("inert", "");
  await expect(mobileLinks.first()).toBeVisible();

  for (let index = 0; index < (await mobileLinks.count()); index += 1) {
    await expect(mobileLinks.nth(index)).toHaveAttribute("tabindex", "0");
  }
});
