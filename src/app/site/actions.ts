"use server";

import { isLocale } from "@/i18n/config";

import { renderStackPageContent } from "./pageContent";
import { stackPageIds, type StackPageId } from "./stack";

export type DeferredStackPages = Partial<Record<StackPageId, React.ReactNode>>;

// A link can request several intervening pages in a single round trip.
export async function loadDeferredStackPages(
  locale: string,
  requested: readonly StackPageId[],
): Promise<DeferredStackPages> {
  if (!isLocale(locale) || !Array.isArray(requested)) return {};
  const ids = stackPageIds.filter((id) => requested.includes(id));
  const rendered = await Promise.all(
    ids.map(
      async (id) => [id, await renderStackPageContent(id, locale)] as const,
    ),
  );
  return Object.fromEntries(rendered);
}
