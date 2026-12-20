"use client";

import { useEffect } from "react";

import { isScrollLocked } from "../components/useBodyScrollLock";
import { stackPageIds, type StackPageId } from "./stack";
import {
  isStackNavigating,
  loadDeferredPages,
  noteStackScroll,
  setStackNavigating,
} from "./stackLoader";

// The page whose box crosses this line (as a fraction of viewport height)
// counts as the one being read.
const READING_LINE = 0.35;
// Start streaming in a page once its placeholder is this many viewports away.
const LOAD_VIEWPORTS = 2.5;
const SAVE_OFFSET_DELAY_MS = 250;

declare global {
  interface Window {
    __kaspaStackOpened?: boolean;
  }
}

/**
 * Keeps the continuous site in step with the URL:
 * - as the reader scrolls, the address bar and title follow the page in view;
 * - menu and logo links to a stacked page smooth-scroll instead of navigating;
 * - back/forward scroll to the page for that URL;
 * - neighbouring pages stream in as their boundary approaches (see stackLoader).
 */
export default function SiteStackController({
  initialPage,
  locale,
}: {
  initialPage: StackPageId;
  locale: string;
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
    let navigation = 0;
    let waitingForPage = false;
    let saveTimer = 0;
    let idleHandle = 0;

    root.dataset.activePage = initialPage;

    const initialIndex = stackPageIds.indexOf(initialPage);
    const loadThrough = (index: number, urgent: boolean): Promise<void> =>
      loadDeferredPages(
        locale,
        initialPage,
        stackPageIds.slice(
          Math.min(initialIndex, index),
          Math.max(initialIndex, index) + 1,
        ),
        urgent ? "urgent" : "background",
      );

    // The inline script opens a full page load at the right page. After a
    // client-side navigation into the stack (e.g. from /assets) it never ran.
    if (window.__kaspaStackOpened) {
      window.__kaspaStackOpened = false;
    } else {
      const hashTarget = window.location.hash
        ? document.getElementById(
            decodeURIComponent(window.location.hash.slice(1)),
          )
        : null;
      (
        hashTarget ?? document.getElementById(`page-${initialPage}`)
      )?.scrollIntoView({ block: "start", behavior: "instant" });
    }

    let openingY: number | null = window.scrollY;
    const input = new AbortController();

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

    // Next can finish committing the initial route's metadata after the reader
    // has already scrolled into a different page. Only correct that stale title.
    const initialTitle = document.getElementById(`page-${initialPage}`)?.dataset
      .stackTitle;
    const titleObserver = new MutationObserver(() => {
      if (current === initialPage || document.title !== initialTitle) return;
      const page = byPath.get(window.location.pathname);
      if (page?.dataset.stackPage !== current) return;
      const title = page.dataset.stackTitle;
      if (title && title !== document.title) document.title = title;
    });
    titleObserver.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const saveOffset = (): void => {
      if (isScrollLocked() || waitingForPage || isStackNavigating()) return;
      const page = document.getElementById(`page-${current}`);
      if (!page) return;
      const stackOffset = Math.round(-page.getBoundingClientRect().top);
      window.history.replaceState(
        { ...(window.history.state ?? {}), stackOffset },
        "",
      );
    };

    // Placeholders are only one screen high. Looking at all of them at
    // once would fetch several pages before the closest one expands.
    const scheduled = new Map<number, boolean>();
    const isPlaceholder = (page: HTMLElement): boolean =>
      page.firstElementChild?.hasAttribute("data-stack-placeholder") ?? false;
    const loadNearby = (): void => {
      const height = window.innerHeight;
      for (const step of [-1, 1]) {
        let index = initialIndex + step;
        while (pages[index] && !isPlaceholder(pages[index])) {
          index += step;
        }
        if (!pages[index] || scheduled.get(index)) continue;
        const rect = pages[index].getBoundingClientRect();
        const distance = step < 0 ? -rect.bottom : rect.top - height;
        if (distance > height * LOAD_VIEWPORTS) continue;
        // Only insertions above the reader can interrupt a fling. Expedite
        // them if the reader catches up before a quiet moment.
        const urgent = step > 0 || distance < height;
        if (!urgent && scheduled.has(index)) continue;
        scheduled.set(index, urgent);
        loadThrough(index, urgent).then(
          () => {
            if (!frame && root.contains(pages[index]))
              frame = window.requestAnimationFrame(sync);
          },
          () => {
            // A link to a failed page still falls back to a full navigation.
          },
        );
      }
    };

    const sync = (): void => {
      frame = 0;
      // Sheets and overlays pin the body (useBodyScrollLock), which makes the
      // page geometry meaningless until they close.
      if (isScrollLocked()) return;
      if (waitingForPage || isStackNavigating()) return;
      if (window.scrollY !== openingY) loadNearby();
      const page = pageInView();
      if (!page || isPlaceholder(page) || page.dataset.stackPage === current)
        return;
      activate(page, page.dataset.stackPath ?? null);
    };

    const onScroll = (): void => {
      noteStackScroll();
      if (!frame) frame = window.requestAnimationFrame(sync);
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveOffset, SAVE_OFFSET_DELAY_MS);
    };

    const onScrollEnd = (): void => {
      setStackNavigating(false);
      onScroll();
    };

    // Hash targets may live in a page that hasn't streamed in yet, so look
    // them up only once everything is in place. If loading fails, fall back
    // to a normal page load.
    const scrollToUrl = (
      page: HTMLElement,
      url: URL,
      restoreOffset?: number,
    ): void => {
      const request = ++navigation;
      setStackNavigating(false);
      waitingForPage = true;
      loadThrough(pages.indexOf(page), true).then(
        () => {
          if (request !== navigation) return;
          waitingForPage = false;
          const hashTarget = url.hash
            ? document.getElementById(decodeURIComponent(url.hash.slice(1)))
            : null;
          setStackNavigating(!reducedMotion);
          if (restoreOffset !== undefined) {
            window.scrollTo({
              top:
                page.getBoundingClientRect().top +
                window.scrollY +
                restoreOffset,
              behavior: reducedMotion ? "instant" : "smooth",
            });
            return;
          }
          (hashTarget ?? page).scrollIntoView({
            behavior: reducedMotion ? "instant" : "smooth",
            block: "start",
          });
        },
        () => {
          if (request === navigation) window.location.assign(url.href);
        },
      );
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
      if (anchor.target && anchor.target !== "_self") return;
      // Native fragment links and section menus own their scroll. Hold
      // insertions above them until their smooth scroll has settled too.
      if (anchor.getAttribute("href")?.startsWith("#")) {
        setStackNavigating(true);
        return;
      }

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const page = byPath.get(url.pathname);
      if (!page) return;

      // Let the link's own onClick run (e.g. closing the mobile menu); Next's
      // Link skips navigation for default-prevented clicks.
      event.preventDefault();
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      if (
        nextUrl !== `${location.pathname}${location.search}${location.hash}`
      ) {
        window.history.pushState(null, "", nextUrl);
      }
      activate(page, null);
      scrollToUrl(page, url);
    };

    const onPopState = (): void => {
      const page = byPath.get(window.location.pathname);
      if (!page) return;
      activate(page, null);
      const saved: unknown = window.history.state?.stackOffset;
      scrollToUrl(
        page,
        new URL(window.location.href),
        typeof saved === "number" ? saved : undefined,
      );
    };

    // At a direct entry the preceding page may be one swipe away. Warm its
    // data at idle, but avoid mounting an entire second page just to read
    // this one. Pointer and wheel events arrive before the scroll itself.
    const beginScrolling = (event: Event): void => {
      // Let the click handler select the destination before mounting pages.
      if (
        event.type !== "wheel" &&
        event.target instanceof Element &&
        event.target.closest("a[href]")
      )
        return;
      openingY = null;
      input.abort();
      loadNearby();
    };
    for (const event of ["pointerdown", "wheel", "keydown"]) {
      window.addEventListener(event, beginScrolling, {
        passive: true,
        signal: input.signal,
      });
    }
    const hasIdleCallback = "requestIdleCallback" in globalThis;
    const startIdleLoad = (): void => {
      const run = (): void => {
        const previous = pages[initialIndex - 1];
        if (!previous || openingY === null || !isPlaceholder(previous)) return;
        if (previous.getBoundingClientRect().bottom < -window.innerHeight)
          return;
        loadDeferredPages(
          locale,
          initialPage,
          [stackPageIds[initialIndex - 1]],
          "prefetch",
        ).catch(() => {});
      };
      idleHandle = hasIdleCallback
        ? window.requestIdleCallback(run, { timeout: 2000 })
        : window.setTimeout(run, 1200);
    };
    if (document.readyState === "complete") startIdleLoad();
    else window.addEventListener("load", startIdleLoad, { once: true });

    window.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", onScroll);
    window.addEventListener("popstate", onPopState);
    return () => {
      ++navigation;
      setStackNavigating(false);
      input.abort();
      titleObserver.disconnect();
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("load", startIdleLoad);
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(saveTimer);
      if (hasIdleCallback) window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
    };
  }, [initialPage, locale]);

  return null;
}
