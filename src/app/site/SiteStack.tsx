import { HomeFixedLayer } from "@/app/HomePage";
import Footer from "@/app/components/Footer";
import LocalizedAiLauncherEntry from "@/app/components/LocalizedAiLauncherEntry";
import Nav from "@/app/components/Nav";
import { DagPlaybackProvider } from "@/app/components/DagPlayback";
import type { Locale } from "@/i18n/locale-registry";
import { routeManifest } from "@/i18n/manifest";
import { getRouteMessages } from "@/i18n/messages";
import { localizePathname } from "@/i18n/pathname";
import { isAiAvailable } from "@/i18n/site-capabilities";

import DeferredStackPage from "./DeferredStackPage";
import SiteStackController from "./SiteStackController";
import { renderStackPageContent } from "./pageContent";
import { stackPageIds, type StackPageId } from "./stack";

/**
 * Runs before first paint. A fresh visit to /hodl (or /build#developments)
 * opens at that page. Reloads and back/forward return to the reader's offset
 * within the page (saved in history.state by the controller); the browser's
 * own restoration can't, because the other pages aren't in the HTML yet.
 */
function openAtPageScript(initialPage: StackPageId): string {
  const pageId = JSON.stringify(`page-${initialPage}`);
  const page = JSON.stringify(initialPage);
  return `(function(){try{
document.documentElement.dataset.activePage=${page};
window.__kaspaStackOpened=true;
if("scrollRestoration" in history)history.scrollRestoration="manual";
var p=document.getElementById(${pageId});
var nav=performance.getEntriesByType("navigation")[0];
var restoring=nav&&(nav.type==="reload"||nav.type==="back_forward");
var off=restoring&&history.state&&typeof history.state.stackOffset==="number"?history.state.stackOffset:null;
if(off!==null){window.scrollTo({top:p.getBoundingClientRect().top+window.scrollY+off,behavior:"instant"});return;}
var h=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));
if(!h&&${page}==="home")return;
(h||p).scrollIntoView({block:"start",behavior:"instant"});
}catch(e){}})();`;
}

/**
 * The whole site as one continuous document: every menu page in menu order,
 * so readers can scroll straight through. Each route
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

  const pages = stackPageIds.map((id) => {
    const pathname =
      localizePathname(routeManifest[id].pathname, locale) ??
      routeManifest[id].pathname;
    const title = getRouteMessages(locale, id).metadata.title;
    return { id, pathname, title };
  });

  // Only this URL's page is in the HTML; the rest load right after first
  // paint (or as soon as the reader heads for them).
  const initialContent = await renderStackPageContent(initialPage, locale);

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
              {page.id === initialPage ? (
                initialContent
              ) : (
                <DeferredStackPage
                  id={page.id}
                  initialPage={initialPage}
                  locale={locale}
                />
              )}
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
          __html: openAtPageScript(initialPage),
        }}
      />
      <SiteStackController initialPage={initialPage} locale={locale} />
    </DagPlaybackProvider>
  );
}
