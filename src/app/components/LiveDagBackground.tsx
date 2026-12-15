"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import type { Locale } from "@/i18n/locale-registry";

import { useStackPageActive } from "@/app/site/useStackPageActive";

import { DagPlaybackControl, useDagPlayback } from "./DagPlayback";

const DesktopDagScene = dynamic(() => import("./DesktopDagScene"), {
  ssr: false,
});

export default function LiveDagBackground({
  annotation,
  locale,
  playbackLabels,
  reserveLauncherSpace,
}: {
  annotation: string;
  locale: Locale;
  playbackLabels: { play: string; pause: string };
  reserveLauncherSpace: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const [showDag, setShowDag] = useState(false);
  const { paused: playbackPaused, preferenceReady } = useDagPlayback();
  // Stop rendering while another page of the continuous site is in view.
  const homeActive = useStackPageActive("home");
  const paused = playbackPaused || !homeActive;

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1280px)");

    const update = () => {
      setShowDag(desktopQuery.matches);
    };

    // Initial check on mount
    update();

    const addListener = (query: MediaQueryList) => {
      if (query.addEventListener) {
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
      }

      query.addListener(update);
      return () => query.removeListener(update);
    };

    const removeDesktopListener = addListener(desktopQuery);

    return () => {
      removeDesktopListener();
    };
  }, []);

  if (!showDag || !preferenceReady) return null;

  const isDark = resolvedTheme === "dark";
  const maskColor = isDark ? "#16161a" : "#f5f5f7";

  return (
    <>
      <div className="pointer-events-none fixed top-0 right-0 z-0 h-screen w-[56vw] overflow-hidden 2xl:-right-[5vw] 2xl:w-[70vw]">
        <DesktopDagScene
          annotation={annotation}
          locale={locale}
          maskColor={maskColor}
          paused={paused}
        />
      </div>
      <DagPlaybackControl
        labels={playbackLabels}
        className={`fixed right-4 z-20 hidden xl:inline-flex 2xl:right-6 ${
          reserveLauncherSpace ? "bottom-20" : "bottom-4 2xl:bottom-6"
        }`}
      />
    </>
  );
}
