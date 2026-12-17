import { expect, test } from "@playwright/test";

import {
  buildExampleContract,
  getBuildExampleHref,
} from "../src/i18n/build-example-contract.ts";
import { supportedLocaleCodes } from "../src/i18n/locale-registry.ts";

test("shared v2.0.0 demo links preserve the language and return path", async ({
  request,
}) => {
  for (const locale of supportedLocaleCodes) {
    for (const demo of buildExampleContract.examples) {
      const current = getBuildExampleHref(demo, locale);
      const previous = current.replace(
        buildExampleContract.sdkPublicBasePath,
        "/vendor/kaspa-wasm/2.0.0",
      );
      const response = await request.get(previous);
      expect(response.status(), previous).toBe(200);
      const url = new URL(response.url());
      expect(url.pathname + url.search).toBe(current);
      expect(await response.text()).toContain(`<html lang="${locale}"`);
    }
  }
});

test("node flags stay on one line on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/es/build");
  await page.evaluate(() => document.fonts.ready);
  const flags = page.locator("#run-a-node p code");
  await expect(flags).toHaveText([
    "--utxoindex",
    "--covenant-index",
    "--rocksdb-preset=lowio",
  ]);
  for (const flag of await flags.all()) {
    expect(
      await flag.evaluate((element) => element.getClientRects().length),
    ).toBe(1);
    await expect(flag).toBeVisible();
  }
});
