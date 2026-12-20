"use client";

import PageSectionsNav from "../components/page-sections/PageSectionsNav";
import type { PageSectionLink } from "../components/page-sections/types";
import { useFloatingSectionNav } from "../components/page-sections/useFloatingSectionNav";

/** NEXT's "On this page" bar, the same floating nav HODL and BUILD use. */
export default function NextSectionsNav<T extends string>({
  links,
}: {
  links: readonly PageSectionLink<T>[];
}): React.JSX.Element {
  const nav = useFloatingSectionNav<T>({
    page: "next",
    links,
    initialSection: links[0].id,
  });

  return (
    <PageSectionsNav<T>
      sheetId="mobile-section-sheet-next"
      sectionLinks={links}
      mobileSectionLinks={links}
      activeSection={nav.activeSection}
      activeSectionLink={nav.activeSectionLink}
      showSectionNav={nav.showSectionNav}
      sectionNavIdle={nav.sectionNavIdle}
      mobileNavOpen={nav.mobileNavOpen}
      mobileCurrentLabel={nav.activeSectionLink.label}
      onNavInteract={nav.markSectionNavActive}
      onOpenMobileNav={nav.openMobileNav}
      onCloseMobileNav={nav.closeMobileNav}
      onHashClick={nav.handleHashClick}
      sheetLinkLabelKey="label"
    />
  );
}
