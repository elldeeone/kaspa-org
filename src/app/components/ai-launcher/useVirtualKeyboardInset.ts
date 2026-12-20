"use client";

import { useEffect } from "react";

export function useVirtualKeyboardInset(active: boolean): void {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;

    // Keep the browser's default keyboard behavior. With overlaysContent
    // enabled, Android Chrome no longer shrinks the visual viewport.
    const style = document.documentElement.style;
    const update = () => {
      const bottom = viewport.offsetTop + viewport.height;
      style.setProperty(
        "--visual-inset",
        `${Math.max(0, window.innerHeight - bottom)}px`,
      );
      style.setProperty("--visual-height", `${viewport.height}px`);
    };

    update();
    window.addEventListener("resize", update);
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      window.removeEventListener("resize", update);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      style.removeProperty("--visual-inset");
      style.removeProperty("--visual-height");
    };
  }, [active]);
}
