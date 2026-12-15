import "server-only";

import { NextIntlClientProvider } from "next-intl";

import { HomeContent } from "@/app/HomePage";
import BuildPage from "@/app/build/BuildPage";
import HodlPage from "@/app/hodl/HodlPage";
import LoreArticle from "@/app/lore/LoreArticle";
import { getContributors } from "@/app/lore/contributors";
import NextContent from "@/app/next/NextContent";
import type { Locale } from "@/i18n/locale-registry";
import { getBuildClientMessages, getHodlClientMessages } from "@/i18n/messages";
import { isAiAvailable } from "@/i18n/site-capabilities";
import { getLocalizedWallets } from "@/i18n/wallets";

import type { StackPageId } from "./stack";

/** The body of one page in the continuous site (no nav, footer or shell). */
export async function renderStackPageContent(
  id: StackPageId,
  locale: Locale,
): Promise<React.ReactNode> {
  switch (id) {
    case "home":
      return <HomeContent locale={locale} />;
    case "lore": {
      const { shown, total } = await getContributors();
      return (
        <LoreArticle
          contributors={shown}
          locale={locale}
          totalContributors={total}
        />
      );
    }
    case "hodl":
      return (
        <NextIntlClientProvider
          locale={locale}
          messages={getHodlClientMessages(locale)}
        >
          <HodlPage
            aiAvailable={isAiAvailable("hodl", locale)}
            wallets={getLocalizedWallets(locale)}
          />
        </NextIntlClientProvider>
      );
    case "build":
      return (
        <NextIntlClientProvider
          locale={locale}
          messages={getBuildClientMessages(locale)}
        >
          <BuildPage aiAvailable={isAiAvailable("build", locale)} />
        </NextIntlClientProvider>
      );
    case "next":
      return <NextContent locale={locale} />;
  }
}
