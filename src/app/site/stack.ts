import type { RouteId } from "@/i18n/manifest";

/** Pages that make up the continuous site, in menu order. */
export const stackPageIds = [
  "home",
  "lore",
  "hodl",
  "build",
  "next",
] as const satisfies readonly RouteId[];

export type StackPageId = (typeof stackPageIds)[number];
