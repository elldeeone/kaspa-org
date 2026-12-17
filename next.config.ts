import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { discoveryLinkHeader } from "./src/data/agent-discovery";

import { supportedLocaleCodes } from "./src/i18n/locale-registry";

const legacyRedirects = [
  { source: "/.well-known/llms.txt", destination: "/llms.txt" },
  { source: "/.well-known/llms-full.txt", destination: "/llms-full.txt" },
  { source: "/about-kaspa", destination: "/lore" },
  { source: "/kaspa-overview", destination: "/lore" },
  { source: "/vision", destination: "/lore" },
  { source: "/developer", destination: "/build" },
  { source: "/developers-resources", destination: "/build" },
  { source: "/developers-resourses", destination: "/build" },
  { source: "/developments", destination: "/build#developments" },
  { source: "/roadmap", destination: "/next" },
  { source: "/swaps", destination: "/hodl#buy" },
  {
    source: "/where-to-buy-kaspa-cryptocurrency-exchanges-for-trading-kas",
    destination: "/hodl#buy",
  },
  {
    source: "/kaspa-wallets-non-custodial-wallet-options-for-kas",
    destination: "/hodl#wallet",
  },
  {
    source: "/resources/block-explorer",
    destination: "https://explorer.kaspa.org/",
  },
  { source: "/about-kaspa/contact-us", destination: "/lore" },
  { source: "/about-kaspa/press-room", destination: "/lore" },
  { source: "/features", destination: "/lore" },
  { source: "/publications", destination: "/lore" },
  { source: "/whitepapers", destination: "/lore" },
  { source: "/resources/white-papers", destination: "/lore" },
  { source: "/kaspa-faq", destination: "/lore" },
] as const;

const allowedDevOrigins = Array.from(
  new Set([
    "127.0.0.1",
    "::1",
    ...(process.env.NEXT_DEV_ALLOWED_ORIGINS?.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean) ?? []),
  ]),
);

const withNextIntl = createNextIntlPlugin({
  requestConfig: "./src/i18n/request.ts",
});

export default async function createNextConfig(): Promise<NextConfig> {
  const [manifest, siteValidation, { buildExampleContract: sdk }] =
    await Promise.all([
      import("./src/i18n/manifest.ts"),
      import("./src/i18n/site-validation.ts"),
      import("./src/i18n/build-example-contract.ts"),
    ]);
  for (const locale of supportedLocaleCodes) {
    siteValidation.assertLocaleComplete(locale);
  }

  const nextConfig: NextConfig = {
    allowedDevOrigins,
    // Use the request's original production-server origin for proxy rewrites.
    // Otherwise Next can emit default-locale rewrites against localhost even
    // when `next start` is bound to another host, turning them into redirects.
    skipProxyUrlNormalize: true,
    experimental: {
      globalNotFound: true,
    },
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "avatars.githubusercontent.com",
        },
      ],
      dangerouslyAllowSVG: true,
      contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    },
    async headers() {
      return [
        {
          source: "/:path*",
          headers: [
            { key: "Link", value: discoveryLinkHeader },
            {
              key: "Content-Signal",
              value: "search=yes, ai-input=yes, ai-train=yes",
            },
          ],
        },
      ];
    },
    async redirects() {
      // Keep shared demo links working, including localized pages and returnTo.
      const demos = [
        ...sdk.examples.map(({ name }) => `${name}.html`),
        ...sdk.artifactManifest.localizedPaths.filter((path) =>
          path.endsWith(".html"),
        ),
      ];
      return [
        ...legacyRedirects.map((route) => ({ ...route, permanent: true })),
        ...demos.map((file) => ({
          source: `/vendor/kaspa-wasm/2.0.0/examples/web/${file}`,
          destination: `${sdk.examplesPublicBasePath}/${file}`,
          permanent: true,
        })),
        // Cached supply workers still request this pair of RPC files.
        ...["kaspa.js", "kaspa_bg.wasm"].map((file) => ({
          source: `/vendor/kaspa-wasm/2.0.0/web/kaspa-rpc/${file}`,
          destination: `${sdk.sdkPublicBasePath}/web/kaspa-rpc/${file}`,
          permanent: false,
        })),
      ];
    },
    async rewrites() {
      return {
        beforeFiles: [],
        afterFiles: [
          {
            source: "/:path*",
            has: [
              {
                type: "header",
                key: manifest.ROUTE_MISS_HEADER,
                value: "1",
              },
            ],
            destination: manifest.RESERVED_NOT_FOUND_PATHNAME,
          },
        ],
        fallback: [],
      };
    },
  };

  return withNextIntl(nextConfig);
}
