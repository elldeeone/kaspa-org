import { continuousSiteRouteIds } from "@/i18n/manifest";

/** Pages that make up the continuous site, in menu order. */
export const stackPageIds = continuousSiteRouteIds;

export type StackPageId = (typeof stackPageIds)[number];
