"use client";

import { forwardRef, type ComponentProps } from "react";
import { useLocale } from "next-intl";

import { isLocale } from "./config";
import { getRouteIdForPathname, isContinuousSiteRoute } from "./manifest";
import { Link as LocalizedLink } from "./navigation";

type LocalizedLinkProps = ComponentProps<typeof LocalizedLink>;

function getHrefPathname(href: LocalizedLinkProps["href"]): string {
  if (typeof href === "string") return href.split(/[?#]/u, 1)[0];
  return href.pathname;
}

export function useIsKnownPathname(pathname: string): boolean {
  const requestedLocale = useLocale();
  return isLocale(requestedLocale) && getRouteIdForPathname(pathname) !== null;
}

export const Link = forwardRef<HTMLAnchorElement, LocalizedLinkProps>(
  function RouteAwareLink({ href, prefetch, ...props }, ref) {
    const pathname = getHrefPathname(href);
    const known = useIsKnownPathname(pathname);
    if (!known) return null;

    // Pages of the continuous site are already in the document (links to them
    // scroll instead of navigating), so prefetching their payload is wasted.
    const skipPrefetch = isContinuousSiteRoute(getRouteIdForPathname(pathname));

    return (
      <LocalizedLink
        {...props}
        ref={ref}
        href={href}
        prefetch={skipPrefetch ? false : prefetch}
      />
    );
  },
);
