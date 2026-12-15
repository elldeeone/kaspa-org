import type { ReactNode } from "react";

import { loadDeferredStackPages, type DeferredStackPages } from "./actions";
import type { StackPageId } from "./stack";

// Inserting pages above the reader nudges the scroll position (compensated in
// DeferredStackPage). Doing that mid-fling cancels momentum scrolling on iOS,
// so a background load waits for a short pause in scrolling first.
const QUIET_SCROLL_MS = 160;
const MAX_QUIET_WAIT_MS = 1500;
const MAX_COMMIT_WAIT_MS = 3000;

type LoadState = {
  key: string;
  urgent: boolean;
  pages: DeferredStackPages | null;
  done: Promise<void>;
};

let state: LoadState | null = null;
let lastScrollAt = 0;
const listeners = new Set<() => void>();

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => window.requestAnimationFrame(() => resolve()));

async function placeholdersCommitted(): Promise<void> {
  const start = performance.now();
  while (
    document.querySelector("[data-stack-placeholder]") &&
    performance.now() - start < MAX_COMMIT_WAIT_MS
  ) {
    await nextFrame();
  }
}

const stateKey = (locale: string, initialPage: StackPageId): string =>
  `${locale}:${initialPage}`;

/** True while useBodyScrollLock has pinned the body for a sheet or overlay. */
export function isScrollLocked(): boolean {
  return document.body.style.position === "fixed";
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
  return state.pages?.[id];
}

/**
 * Fetches the rest of the continuous site once and renders it into the
 * placeholders. Resolves after the pages are in the DOM. `urgent` skips the
 * wait for a pause in scrolling (used when a link needs a page right now).
 */
export function loadDeferredPages(
  locale: string,
  initialPage: StackPageId,
  urgent = false,
): Promise<void> {
  const key = stateKey(locale, initialPage);
  if (state && state.key === key) {
    if (urgent) state.urgent = true;
    return state.done;
  }

  const current = { key, urgent, pages: null } as LoadState;
  state = current;
  current.done = (async () => {
    const pages = await loadDeferredStackPages(locale, initialPage);
    const start = performance.now();
    while (
      !current.urgent &&
      performance.now() - lastScrollAt < QUIET_SCROLL_MS &&
      performance.now() - start < MAX_QUIET_WAIT_MS
    ) {
      await wait(50);
    }
    // Scroll compensation can't work while the body is pinned by an overlay.
    while (isScrollLocked()) await wait(100);
    if (state !== current) return;
    current.pages = pages;
    listeners.forEach((listener) => listener());
    await placeholdersCommitted();
  })();
  // No automatic retry: links fall back to a normal page load instead.
  current.done.catch(() => {});
  return current.done;
}
