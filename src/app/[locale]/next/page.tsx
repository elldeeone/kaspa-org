import LocalizedAiLauncherEntry from "@/app/components/LocalizedAiLauncherEntry";
import MarketingPageShell from "@/app/components/MarketingPageShell";
import NextContent from "@/app/next/NextContent";
import {
  createLocalizedPageAdapter,
  type LocalizedPageProps,
} from "@/i18n/page-route";
import { isAiAvailable } from "@/i18n/site-capabilities";

const routeId = "next";
const pageRoute = createLocalizedPageAdapter(routeId);

export const dynamicParams = false;

export function generateStaticParams() {
  return pageRoute.generateStaticParams();
}

export function generateMetadata(props: LocalizedPageProps) {
  return pageRoute.generateMetadata(props);
}

export default async function NextRoute({ params }: LocalizedPageProps) {
  const { locale } = await pageRoute.resolve(params);
  const aiAvailable = isAiAvailable(routeId, locale);
  return (
    <MarketingPageShell
      afterFooter={
        aiAvailable ? <LocalizedAiLauncherEntry locale={locale} /> : null
      }
    >
      <div id="page-next">
        <NextContent locale={locale} />
      </div>
    </MarketingPageShell>
  );
}
