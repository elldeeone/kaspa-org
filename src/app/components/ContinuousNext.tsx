"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/link";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localizedDestinationInventory } from "@/i18n/manifest";

import { ChevronRightIcon } from "./icons";

// Reading order for continuous scroll. It follows the menu, so scrolling
// past the end of one page carries the reader into the next.
const sequence = [
  { id: "home", href: localizedDestinationInventory.navigationHome.pathname },
  { id: "lore", href: localizedDestinationInventory.navigationLore.pathname },
  { id: "hodl", href: localizedDestinationInventory.navigationHodl.pathname },
  { id: "build", href: localizedDestinationInventory.navigationBuild.pathname },
  { id: "next", href: localizedDestinationInventory.navigationNext.pathname },
] as const;

type UpcomingId = Exclude<(typeof sequence)[number]["id"], "home">;

// How close to the very bottom of the document counts as "reached the end".
const BOTTOM_TOLERANCE_PX = 4;

export default function ContinuousNext({
  narrow = false,
}: {
  /** Keep to the left content column (the home page's DAG fills the right). */
  narrow?: boolean;
}): React.JSX.Element | null {
  const pathname = usePathname();
  const index = sequence.findIndex((entry) => entry.href === pathname);
  const upcoming =
    index >= 0 && index < sequence.length - 1 ? sequence[index + 1] : null;

  if (!upcoming) return null;
  return (
    <ContinuousNextPanel
      key={upcoming.id}
      id={upcoming.id as UpcomingId}
      href={upcoming.href}
      narrow={narrow}
    />
  );
}

function ContinuousNextPanel({
  id,
  href,
  narrow,
}: {
  id: UpcomingId;
  href: (typeof sequence)[number]["href"];
  narrow: boolean;
}): React.JSX.Element {
  const t = useTranslations("shared.navigation");
  const router = useRouter();
  const panelRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    router.prefetch(href);
  }, [router, href]);

  useEffect(() => {
    let fired = false;
    // Only advance after the reader has actually scrolled on this page, so a
    // reload or back-navigation that restores a bottom position doesn't bounce.
    let userScrolled = false;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const panel = panelRef.current;
      if (!panel || fired) return;

      const viewport = window.innerHeight;
      const scrollY = window.scrollY;
      const panelTop = panel.getBoundingClientRect().top + scrollY;
      // Progress runs from the panel entering at the bottom of the viewport
      // (0) to the document being scrolled all the way down (1).
      const start = panelTop - viewport;
      const end = document.documentElement.scrollHeight - viewport;
      const next = Math.min(
        1,
        Math.max(0, (scrollY - start) / Math.max(1, end - start)),
      );
      setProgress(next);
      const atBottom = scrollY >= end - BOTTOM_TOLERANCE_PX;

      if (userScrolled && atBottom && scrollY > start) {
        fired = true;
        setLeaving(true);
        router.push(href);
      }
    };

    const onScroll = () => {
      userScrolled = true;
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [router, href]);

  const label = t(`links.${id}`);

  return (
    <section
      ref={panelRef}
      aria-label={t("continue.upNextAria", { page: label })}
      className="continuous-next relative z-10 min-h-[85svh] px-6 pt-10 pb-16 md:px-12 lg:px-20"
      style={{ opacity: leaving ? 0.4 : 1, transition: "opacity 200ms" }}
    >
      <div
        className={`sticky top-28 w-full md:top-36 ${
          narrow ? "lg:max-w-[calc(55vw-10rem)]" : "mx-auto max-w-6xl"
        }`}
      >
        <div
          className="mb-10 h-px w-full"
          style={{ background: "var(--border-subtle)" }}
          aria-hidden="true"
        />
        <p className="text-muted text-[13px] font-medium tracking-[0.08em] uppercase">
          {t("continue.upNext")}
        </p>
        <Link
          href={href}
          className="group mt-3 flex items-end justify-between gap-6"
        >
          <span className="text-[clamp(3.5rem,14vw,9rem)] leading-[0.85] font-bold tracking-[-0.04em]">
            {label}
          </span>
          <span className="text-muted group-hover:text-primary mb-3 transition-transform group-hover:translate-x-1">
            <ChevronRightIcon size={28} />
          </span>
        </Link>
        <p className="text-tertiary mt-5 max-w-md text-[16px] leading-[1.6] md:text-[18px]">
          {t(`continue.descriptions.${id}`)}
        </p>
        <div
          className="mt-8 h-[2px] w-full overflow-hidden rounded-full"
          style={{ background: "var(--track-bg)" }}
          aria-hidden="true"
        >
          <div
            className="h-full origin-left rounded-full"
            style={{
              background: "rgb(118, 167, 158)",
              transform: `scaleX(${progress})`,
            }}
          />
        </div>
        <p className="text-muted mt-3 flex items-center gap-2 text-[13px]">
          <span className="continuous-next-hint" aria-hidden="true">
            ↓
          </span>
          {t("continue.keepScrolling")}
        </p>
      </div>
    </section>
  );
}
