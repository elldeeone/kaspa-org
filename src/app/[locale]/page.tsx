import SiteStack from "@/app/site/SiteStack";
import {
  createLocalizedPageAdapter,
  type LocalizedPageProps,
} from "@/i18n/page-route";

const routeId = "home";
const pageRoute = createLocalizedPageAdapter(routeId);

export const dynamicParams = false;

export function generateStaticParams() {
  return pageRoute.generateStaticParams();
}

export function generateMetadata(props: LocalizedPageProps) {
  return pageRoute.generateMetadata(props);
}

export default async function HomeRoute({ params }: LocalizedPageProps) {
  const { locale } = await pageRoute.resolve(params);
  return <SiteStack locale={locale} initialPage={routeId} />;
}
