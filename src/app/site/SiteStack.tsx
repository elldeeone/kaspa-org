import { NextIntlClientProvider } from "next-intl";

import { HomeContent, HomeFixedLayer } from "@/app/HomePage";
import BuildPage from "@/app/build/BuildPage";
import Footer from "@/app/components/Footer";
import LocalizedAiLauncherEntry from "@/app/components/LocalizedAiLauncherEntry";
import Nav from "@/app/components/Nav";
import { DagPlaybackProvider } from "@/app/components/DagPlayback";
import HodlPage from "@/app/hodl/HodlPage";
import LoreArticle from "@/app/lore/LoreArticle";
import { getContributors } from "@/app/lore/contributors";
import NextContent from "@/app/next/NextContent";
import type { Locale } from "@/i18n/locale-registry";
import { routeManifest } from "@/i18n/manifest";
import {
  getBuildClientMessages,
  getHodlClientMessages,
  getRouteMessages,
} from "@/i18n/messages";
import { localizePathname } from "@/i18n/pathname";
import { isAiAvailable } from "@/i18n/site-capabilities";
import { getLocalizedWallets } from "@/i18n/wallets";

import SiteStackController from "./SiteStackController";
import { stackPageIds, type StackPageId } from "./stack";

/**
 * The whole site as one continuous document. Every menu page is rendered in
 * place, in menu order, so readers can scroll straight through. Each route
 * (/, /lore, /hodl, /build, /next) renders this same stack and opens at its
 * own page; the controller keeps the URL and title in step while scrolling
 * and turns menu clicks into smooth scrolls.
 */
export default async function SiteStack({
  locale,
  initialPage,
}: {
  locale: Locale;
  initialPage: StackPageId;
}): Promise<React.JSX.Element> {
  const aiAvailable = isAiAvailable(initialPage, locale);
  const { shown, total } = await getContributors();

  const pages = stackPageIds.map((id) => {
    const pathname =
      localizePathname(routeManifest[id].pathname, locale) ??
      routeManifest[id].pathname;
    const title = getRouteMessages(locale, id).metadata.title;
    return { id, pathname, title };
  });

  const content: Record<StackPageId, React.ReactNode> = {
    home: <HomeContent locale={locale} />,
    lore: (
      <LoreArticle
        contributors={shown}
        locale={locale}
        totalContributors={total}
      />
    ),
    hodl: (
      <NextIntlClientProvider
        locale={locale}
        messages={getHodlClientMessages(locale)}
      >
        <HodlPage
          aiAvailable={isAiAvailable("hodl", locale)}
          wallets={getLocalizedWallets(locale)}
        />
      </NextIntlClientProvider>
    ),
    build: (
      <NextIntlClientProvider
        locale={locale}
        messages={getBuildClientMessages(locale)}
      >
        <BuildPage aiAvailable={isAiAvailable("build", locale)} />
      </NextIntlClientProvider>
    ),
    next: <NextContent locale={locale} />,
  };

  return (
    <DagPlaybackProvider>
      <div className="relative flex min-h-screen flex-col">
        <Nav />
        <HomeFixedLayer aiAvailable={aiAvailable} locale={locale} />

        <main className="relative z-10 flex-1">
          {pages.map((page) => (
            <div
              key={page.id}
              id={`page-${page.id}`}
              data-stack-page={page.id}
              data-stack-path={page.pathname}
              data-stack-title={page.title}
              className="stack-page"
            >
              {content[page.id]}
            </div>
          ))}
        </main>

        <Footer reserveLauncherSpace={aiAvailable} />
        {aiAvailable ? <LocalizedAiLauncherEntry locale={locale} /> : null}
      </div>

      {/* Open at the requested page before first paint, so a direct visit to
          /hodl doesn't flash the home page first. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){try{var h=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));var t=h||document.getElementById(${JSON.stringify(`page-${initialPage}`)});document.documentElement.dataset.activePage=${JSON.stringify(initialPage)};if(${JSON.stringify(initialPage !== "home")}||h){history.scrollRestoration="manual";t.scrollIntoView({block:"start",behavior:"instant"});}}catch(e){}})();`,
        }}
      />
      <SiteStackController initialPage={initialPage} />
    </DagPlaybackProvider>
  );
}
