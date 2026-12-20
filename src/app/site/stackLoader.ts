import type { ReactNode } from "react";

import { loadDeferredStackPages, type DeferredStackPages } from "./actions";
import type { StackPageId } from "./stack";

// Inserting pages above the reader nudges the scroll position (compensated in
// DeferredStackPage). Doing that mid-fling cancels momentum scrolling on iOS,
// so a background load waits for a short pause in scrolling first.
const QUIET_SCROLL_MS = 160;
const MAX_QUIET_WAIT_MS = 1500;
const MAX_COMMIT_WAIT_MS = 3000;

type Batch = {
  ids: StackPageId[];
  payload: Promise<DeferredStackPages>;
  urgent: boolean;
  done?: Promise<void>;
};

type LoadState = {
  key: string;
  pages: DeferredStackPages;
  batches: Map<StackPageId, Batch>;
};

let state: LoadState | null = null;
let lastScrollAt = 0;
let navigatingUntil = 0;
const listeners = new Set<() => void>();

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => window.requestAnimationFrame(() => resolve()));

async function placeholdersCommitted(
  ids: readonly StackPageId[],
): Promise<void> {
  const start = performance.now();
  const selector = ids
    .map((id) => `#page-${id} [data-stack-placeholder]`)
    .join(",");
  while (document.querySelector(selector)) {
    if (performance.now() - start >= MAX_COMMIT_WAIT_MS) {
      throw new Error("Timed out mounting continuous pages");
    }
    await nextFrame();
  }
}

const stateKey = (locale: string, initialPage: StackPageId): string =>
  `${locale}:${initialPage}`;

// A compensating scrollBy would cancel the browser's smooth scroll. Hold
// background insertions until scrollend, with a bound for browsers that
// don't fire it (including when the destination is already in view).
export function setStackNavigating(active: boolean): void {
  navigatingUntil = active ? performance.now() + 1600 : 0;
}

export function isStackNavigating(): boolean {
  return performance.now() < navigatingUntil;
}

export function noteStackScroll(): void {
  lastScrollAt = performance.now();
}

export function subscribeDeferredPages(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getDeferredPage(
  locale: string,
  initialPage: StackPageId,
  id: StackPageId,
): ReactNode | undefined {
  if (!state || state.key !== stateKey(locale, initialPage)) return undefined;
  return state.pages[id];
}

async function mountBatch(current: LoadState, batch: Batch): Promise<void> {
  const pages = await batch.payload;
  const start = performance.now();
  while (
    isStackNavigating() ||
    (!batch.urgent &&
      performance.now() - lastScrollAt < QUIET_SCROLL_MS &&
      performance.now() - start < MAX_QUIET_WAIT_MS)
  ) {
    await wait(50);
  }
  if (state !== current) return;
  Object.assign(current.pages, pages);
  listeners.forEach((listener) => listener());
  await placeholdersCommitted(batch.ids);
}

// A menu click reuses (and expedites) a neighbour already being fetched.
// Only wait for the requested span, never for unrelated placeholders.
export async function loadDeferredPages(
  locale: string,
  initialPage: StackPageId,
  ids: readonly StackPageId[],
  priority: "prefetch" | "background" | "urgent",
): Promise<void> {
  const key = stateKey(locale, initialPage);
  if (state?.key !== key) {
    state = { key, pages: {}, batches: new Map() };
  }
  const current = state;
  const missing = ids.filter(
    (id) => id !== initialPage && !current.batches.has(id),
  );
  if (missing.length) {
    const batch: Batch = {
      ids: missing,
      payload: loadDeferredStackPages(locale, missing),
      urgent: false,
    };
    for (const id of missing) current.batches.set(id, batch);
  }

  await Promise.all(
    ids.map(async (id) => {
      const batch = current.batches.get(id);
      if (!batch) return;
      if (priority === "prefetch") {
        await batch.payload;
        return;
      }
      if (priority === "urgent") batch.urgent = true;
      batch.done ??= mountBatch(current, batch);
      await batch.done;
    }),
  );
}
