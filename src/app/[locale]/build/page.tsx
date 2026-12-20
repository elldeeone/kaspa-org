import SiteStack from "@/app/site/SiteStack";
import {
  createLocalizedPageAdapter,
  type LocalizedPageProps,
} from "@/i18n/page-route";

const routeId = "build";
const pageRoute = createLocalizedPageAdapter(routeId);

export const dynamicParams = false;

export function generateStaticParams() {
  return pageRoute.generateStaticParams();
}

export function generateMetadata(props: LocalizedPageProps) {
  return pageRoute.generateMetadata(props);
}

export default async function BuildRoute({ params }: LocalizedPageProps) {
  const { locale } = await pageRoute.resolve(params);
  return <SiteStack locale={locale} initialPage={routeId} />;
}
