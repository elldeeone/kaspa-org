"use client";

import { useEffect } from "react";

import type { StackPageId } from "./stack";

// The page whose box crosses this line (as a fraction of viewport height)
// counts as the one being read.
const READING_LINE = 0.35;
// How long a menu-initiated smooth scroll may take before URL syncing resumes.
const PROGRAMMATIC_SCROLL_MAX_MS = 1600;

/**
 * Keeps the continuous site in step with the URL:
 * - as the reader scrolls, the address bar and title follow the page in view;
 * - menu and logo links to a stacked page smooth-scroll instead of navigating;
 * - back/forward scroll to the page for that URL.
 */
export default function SiteStackController({
  initialPage,
}: {
  initialPage: StackPageId;
}): null {
  useEffect(() => {
    const root = document.documentElement;
    const pages = Array.from(
      document.querySelectorAll<HTMLElement>("[data-stack-page]"),
    );
    const byPath = new Map(
      pages.map((page) => [page.dataset.stackPath ?? "", page]),
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let current: string = initialPage;
    let frame = 0;
    let programmaticUntil = 0;

    root.dataset.activePage = initialPage;

    const pageInView = (): HTMLElement | undefined => {
      const line = window.innerHeight * READING_LINE;
      // At the very bottom the last page stays active even if it is short.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) return pages[pages.length - 1];
      return (
        pages.find((page) => {
          const rect = page.getBoundingClientRect();
          return rect.top <= line && rect.bottom > line;
        }) ?? (window.scrollY <= 0 ? pages[0] : undefined)
      );
    };

    const activate = (page: HTMLElement, url: string | null): void => {
      const id = page.dataset.stackPage ?? "";
      root.dataset.activePage = id;
      if (page.dataset.stackTitle) document.title = page.dataset.stackTitle;
      if (url !== null && id !== current) {
        window.history.replaceState(null, "", url);
      }
      current = id;
    };

    const sync = (): void => {
      frame = 0;
      if (performance.now() < programmaticUntil) return;
      const page = pageInView();
      if (!page || page.dataset.stackPage === current) return;
      activate(page, page.dataset.stackPath ?? null);
    };

    const onScroll = (): void => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };

    const onScrollEnd = (): void => {
      programmaticUntil = 0;
      onScroll();
    };

    const scrollToTarget = (target: HTMLElement): void => {
      programmaticUntil = performance.now() + PROGRAMMATIC_SCROLL_MAX_MS;
      target.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start",
      });
    };

    const onClick = (event: MouseEvent): void => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      // In-page "#section" links belong to each page's own section nav.
      if (anchor.getAttribute("href")?.startsWith("#")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const page = byPath.get(url.pathname);
      if (!page) return;

      // Let the link's own onClick run (e.g. closing the mobile menu); Next's
      // Link skips navigation for default-prevented clicks.
      event.preventDefault();
      const hashTarget = url.hash
        ? document.getElementById(decodeURIComponent(url.hash.slice(1)))
        : null;
      const target = hashTarget ?? page;
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      if (
        nextUrl !== `${location.pathname}${location.search}${location.hash}`
      ) {
        window.history.pushState(null, "", nextUrl);
      }
      activate(page, null);
      scrollToTarget(target);
    };

    const onPopState = (): void => {
      const page = byPath.get(window.location.pathname);
      if (!page) return;
      const hashTarget = window.location.hash
        ? document.getElementById(
            decodeURIComponent(window.location.hash.slice(1)),
          )
        : null;
      activate(page, null);
      scrollToTarget(hashTarget ?? page);
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", onScroll);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("popstate", onPopState);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [initialPage]);

  return null;
}
