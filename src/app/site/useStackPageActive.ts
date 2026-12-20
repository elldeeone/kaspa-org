"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-active-page"],
  });
  return () => observer.disconnect();
}

/**
 * Whether `page` is the page currently being read in the continuous site.
 * Outside the stack (no `data-active-page`), every page counts as active.
 */
export function useStackPageActive(page: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => {
      const active = document.documentElement.dataset.activePage;
      return active === undefined || active === page;
    },
    () => false,
  );
}
