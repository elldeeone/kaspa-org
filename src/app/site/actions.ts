"use server";

import { isLocale } from "@/i18n/config";

import { renderStackPageContent } from "./pageContent";
import { stackPageIds, type StackPageId } from "./stack";

export type DeferredStackPages = Partial<Record<StackPageId, React.ReactNode>>;

/**
 * Streams the continuous site's other pages after the first one has painted,
 * so each URL's HTML only carries its own page.
 */
export async function loadDeferredStackPages(
  locale: string,
  initialPage: string,
): Promise<DeferredStackPages> {
  if (!isLocale(locale)) return {};
  const ids = stackPageIds.filter((id) => id !== initialPage);
  const rendered = await Promise.all(
    ids.map(
      async (id) => [id, await renderStackPageContent(id, locale)] as const,
    ),
  );
  return Object.fromEntries(rendered);
}
