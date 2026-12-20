import SiteStack from "@/app/site/SiteStack";
import {
  createLocalizedPageAdapter,
  type LocalizedPageProps,
} from "@/i18n/page-route";

const routeId = "hodl";
const pageRoute = createLocalizedPageAdapter(routeId);

export const dynamicParams = false;

export function generateStaticParams() {
  return pageRoute.generateStaticParams();
}

export function generateMetadata(props: LocalizedPageProps) {
  return pageRoute.generateMetadata(props);
}

export default async function HodlRoute({ params }: LocalizedPageProps) {
  const { locale } = await pageRoute.resolve(params);
  return <SiteStack locale={locale} initialPage={routeId} />;
}
