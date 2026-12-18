import { isAiDeploymentEnabled } from "./config.ts";
import type { Locale } from "./locale-registry.ts";
import type { RouteId } from "./manifest.ts";

export type SiteSurfaceId = RouteId | "not-found";

const allLocalesEnabled: Record<Locale, boolean> = {
  en: true,
  es: true,
  fr: true,
  "zh-CN": true,
  ru: true,
  de: true,
  "id-ID": true,
  "pt-BR": true,
  ja: true,
  ko: true,
};

const allLocalesDisabled: Record<Locale, boolean> = {
  en: false,
  es: false,
  fr: false,
  "zh-CN": false,
  ru: false,
  de: false,
  "id-ID": false,
  "pt-BR": false,
  ja: false,
  ko: false,
};

const aiLocaleContracts: Record<SiteSurfaceId, Record<Locale, boolean>> = {
  home: allLocalesEnabled,
  lore: allLocalesEnabled,
  build: allLocalesEnabled,
  assets: allLocalesDisabled,
  hodl: allLocalesEnabled,
  next: allLocalesEnabled,
  "not-found": allLocalesEnabled,
};

export function isAiAvailable(
  surfaceId: SiteSurfaceId,
  locale: Locale,
): boolean {
  return isAiDeploymentEnabled && aiLocaleContracts[surfaceId][locale];
}

export function hasAiLocaleDecision(
  surfaceId: SiteSurfaceId,
  locale: Locale,
): boolean {
  return typeof aiLocaleContracts[surfaceId][locale] === "boolean";
}

export function getAiLocaleDecision(
  surfaceId: SiteSurfaceId,
  locale: Locale,
): boolean {
  return aiLocaleContracts[surfaceId][locale];
}
