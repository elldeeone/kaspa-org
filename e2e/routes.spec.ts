import { expect, test } from "@playwright/test";

import { loreHeading, routeHeadings } from "./site-fixtures";

for (const route of routeHeadings) {
  test(`renders ${route.path} with the expected heading`, async ({ page }) => {
    await page.goto(route.path);
    await expect(
      page.getByRole("heading", { level: 1, name: route.heading }),
    ).toBeVisible();
  });
}

test("home hero CTAs route to the expected destinations", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Desktop-only navigation smoke",
  );

  await page.goto("/");

  await page.getByRole("link", { name: /get started/i }).click();
  await expect(page).toHaveURL(/\/lore$/);
  await expect(
    page.getByRole("heading", { level: 1, name: loreHeading }),
  ).toBeVisible();

  await page.goto("/");
  await page.getByRole("link", { name: /get a wallet/i }).press("Enter");
  await expect(page).toHaveURL(/\/hodl#wallet$/);
  await expect(
    page.getByRole("heading", { level: 2, name: /get a wallet/i }),
  ).toBeVisible();

  await page.goto("/");
  await page.getByRole("link", { name: /buy kaspa/i }).press("Enter");
  await expect(page).toHaveURL(/\/hodl#buy$/);
  await expect(
    page.getByRole("heading", { level: 2, name: /buy kas/i }),
  ).toBeVisible();
});

test("DAGVIZ nav link opens in a new tab", async ({ page }) => {
  await page.goto("/");

  const dagvizLink = page.locator('a[href="https://kgi.kaspad.net/"]').first();

  await expect(dagvizLink).toHaveAttribute("href", "https://kgi.kaspad.net/");
  await expect(dagvizLink).toHaveAttribute("target", "_blank");
  await expect(dagvizLink).toHaveAttribute("rel", /noopener/);
  await expect(dagvizLink).toHaveAttribute("rel", /noreferrer/);
});

test("wallet finder links to the wallet submission guide", async ({ page }) => {
  await page.goto("/hodl#wallet");

  const submissionLink = page.getByRole("link", {
    name: /learn how to submit it on github/i,
  });

  await expect(submissionLink).toBeVisible();
  await expect(submissionLink).toHaveAttribute(
    "href",
    "https://github.com/kaspamedia/kaspa-org/blob/main/docs/wallet-submissions.md",
  );
  await expect(submissionLink).toHaveAttribute("target", "_blank");
  await expect(submissionLink).toHaveAttribute("rel", /noopener/);
  await expect(submissionLink).toHaveAttribute("rel", /noreferrer/);
});

test("scrolling from NEXT to BUILD keeps the active title after late metadata", async ({
  page,
}) => {
  await page.goto("/next");
  const build = page.locator("#page-build");
  await expect(build.locator("#run-a-node")).toBeAttached();
  const initialTitle = await page.title();
  const buildTitle = await build.getAttribute("data-stack-title");
  await build.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page).toHaveURL(/\/build$/);
  // Reproduce the initial route's metadata arriving after the scroll.
  await page.evaluate((title) => {
    document.title = title;
  }, initialTitle);
  await expect(page).toHaveTitle(buildTitle!);
  await page
    .locator("#page-next")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page).toHaveURL(/\/next$/);
  await expect(page).toHaveTitle(initialTitle);
});

test("NEXT separates the three roadmap topics from earlier releases", async ({
  page,
}) => {
  await page.goto("/next");
  const roadmap = page.locator("#page-next");
  await expect(roadmap).not.toContainText("Sources checked");
  await expect(roadmap.locator("h2")).toHaveText([
    "PQAI",
    "DAGKnight",
    "vProgs",
  ]);
  await expect(
    roadmap.getByRole("link", { name: "Read the PQAI roadmap" }),
  ).toBeVisible();
  await expect(roadmap.locator("#pqai")).toContainText(
    "The core developers working on PQAI are targeting the end of January 2027.",
  );
  await expect(roadmap.locator("#pqai article")).toHaveCount(6);
  await expect(roadmap.locator("#pqai [data-stage]")).toHaveText([
    "Development",
    "Planning",
    "Development",
    "Development",
    "Planning",
    "Research",
  ]);
  await expect(roadmap.locator("#dagknight [data-stage]")).toHaveText([
    "Research",
    "Research",
  ]);
  await expect(
    roadmap.locator("#vprogs [data-stage], #live [data-stage]"),
  ).toHaveCount(0);
  await expect(roadmap.locator("#pqai")).toContainText(
    "Existing Schnorr and ECDSA addresses would still work after the fork.",
  );
  await expect(roadmap.locator("#dagknight #netsplit")).toBeAttached();
  await expect(roadmap.locator("#vprogs")).toContainText("Future direction");
  const nav = roadmap.getByRole("navigation", { name: "Roadmap" });
  await expect(nav.getByRole("link")).toHaveCount(3);
  await nav.getByRole("link", { name: /DAGKnight/ }).click();
  await expect(page).toHaveURL(/\/next#dagknight$/);
  await expect(roadmap.locator("#dagknight h2")).toBeInViewport();
  await expect(roadmap.locator("#toccata")).toBeHidden();
  await roadmap.locator("#live summary").click();
  await expect(roadmap.locator("#toccata")).toBeVisible();
});
