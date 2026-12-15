import { Fragment, type ComponentProps, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/locale-registry";
import { Link } from "@/i18n/link";
import { localizedDestinationInventory } from "@/i18n/manifest";
import { getHomeClientLabels } from "@/i18n/messages";

import Nav from "./components/Nav";
import Footer from "./components/Footer";
import LocalizedAiLauncherEntry from "./components/LocalizedAiLauncherEntry";
import LiveDagBackground from "./components/LiveDagBackground";
import MobileDagLive from "./components/MobileDagLive";
import TypeWriter from "./components/TypeWriter";
import ProofTrigger from "./components/ProofTrigger";
import { ArrowUpRightIcon, ChevronRightIcon } from "./components/icons";
import { DagPlaybackProvider } from "./components/DagPlayback";

function HeroCta({
  children,
  className,
  href,
}: {
  children: ReactNode;
  className: string;
  href: ComponentProps<typeof Link>["href"];
}) {
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export default async function HomePage({
  aiAvailable,
  locale,
}: {
  aiAvailable: boolean;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tNext = await getTranslations({ locale, namespace: "next" });
  const exploreCards = [
    { id: "next", href: localizedDestinationInventory.navigationNext },
    { id: "lore", href: localizedDestinationInventory.navigationLore },
    { id: "hodl", href: localizedDestinationInventory.navigationHodl },
    { id: "build", href: localizedDestinationInventory.navigationBuild },
  ] as const;
  const alsoInProgress = [
    { id: "dagknight", stage: "development" },
    { id: "vprogs", stage: "development" },
    { id: "bps100", stage: "research" },
  ] as const;
  const heroLines = t("hero.heading").split("\n");
  const clientLabels = getHomeClientLabels(locale);

  return (
    <DagPlaybackProvider>
      <div className="relative flex min-h-screen flex-col">
        <Nav />

        {/* ─── DAG Visualization — Desktop (Fixed Right) ─── */}
        <LiveDagBackground
          reserveLauncherSpace={aiAvailable}
          annotation={clientLabels.dagAnnotation}
          locale={locale}
          playbackLabels={clientLabels.dagPlayback}
        />

        {/* ─── Main Content ─── */}
        <main className="relative z-10 flex-1">
          {/* ── Hero ── */}
          <section className="home-hero-viewport flex flex-col items-center sm:justify-center xl:flex-row xl:justify-start">
            {/* ─── DAG Visualization — Mobile ─── */}
            <MobileDagLive playbackLabels={clientLabels.dagPlayback} />

            <div className="home-hero-copy @container relative z-10 mx-auto w-full px-6 text-center sm:pt-8 md:px-12 md:pt-10 xl:mx-0 xl:max-w-[55vw] xl:px-20 xl:pt-20 xl:text-left">
              <h1 className="text-[clamp(1.75rem,10cqw,6rem)] leading-[0.9] font-bold tracking-[-0.03em] text-balance wrap-break-word md:tracking-[-0.04em]">
                {heroLines.map((line, index) => (
                  <Fragment key={`${line}-${index}`}>
                    {index > 0 ? <br /> : null}
                    {line}
                  </Fragment>
                ))}
              </h1>
              <p className="text-secondary mx-auto mt-5 max-w-[20rem] text-[20px] leading-[1.3] tracking-[-0.01em] md:text-[24px] xl:mx-0 xl:ml-1.25 xl:max-w-none xl:text-[28px]">
                {t("hero.tagline")}
              </p>

              <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center sm:gap-4 xl:justify-start">
                <HeroCta
                  href={localizedDestinationInventory.homeGetStarted}
                  className="btn-primary w-full justify-center py-5 text-[18px] sm:w-auto sm:justify-start sm:py-3 sm:text-[15px]"
                >
                  {t("hero.getStarted")} <ChevronRightIcon />
                </HeroCta>
                <HeroCta
                  href={localizedDestinationInventory.homeGetWallet}
                  className="btn-ghost w-full justify-center py-5 text-[18px] sm:w-auto sm:justify-start sm:py-3 sm:text-[15px]"
                >
                  {t("hero.getWallet")} <ChevronRightIcon />
                </HeroCta>
                <HeroCta
                  href={localizedDestinationInventory.homeBuyKaspa}
                  className="btn-ghost w-full justify-center py-5 text-[18px] sm:w-auto sm:justify-start sm:py-3 sm:text-[15px]"
                >
                  {t("hero.buyKaspa")} <ChevronRightIcon />
                </HeroCta>
              </div>
            </div>
          </section>

          {/* ── Verify Section ── */}
          <section id="verify" className="py-24 lg:py-40">
            <div className="px-6 md:px-12 lg:max-w-[55vw] lg:px-20">
              <h2 className="text-[32px] leading-[0.98] font-medium tracking-[-0.02em] md:text-[40px] lg:text-[44px]">
                <TypeWriter text={t("verify.heading")} speed={55} />
              </h2>

              <p className="text-tertiary mt-10 max-w-md text-[16px] leading-[1.7]">
                {t("verify.history")}
                <br />
                <br />
                {t("verify.fairLaunch")}
              </p>

              <p className="text-tertiary mt-6 max-w-md text-[16px] leading-[1.7]">
                {t("verify.explanation")}
              </p>

              <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap">
                <ProofTrigger
                  labels={clientLabels.proof}
                  className="btn-proof-action"
                />
                <a
                  href="https://github.com/kaspagang/kaspad-py-explorer/blob/main/src/genesis_proof.ipynb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost btn-proof-action"
                >
                  {t("verify.runProof")} <ArrowUpRightIcon size={14} />
                </a>
              </div>
            </div>
          </section>

          {/* ── What's next ── */}
          <section id="next" className="pb-24 lg:pb-32">
            <div className="px-6 md:px-12 lg:max-w-[55vw] lg:px-20">
              <Link
                href={localizedDestinationInventory.navigationNext}
                className="group border-subtle block rounded-[28px] border p-6 transition-colors hover:border-[var(--btn-ghost-hover-border)] md:p-8"
                style={{
                  background:
                    "radial-gradient(120% 140% at 100% 0%, rgba(118, 167, 158, 0.14), transparent 55%), var(--surface)",
                }}
              >
                <p className="text-muted inline-flex items-center gap-2.5 text-[13px] font-medium tracking-[0.08em] uppercase">
                  <span
                    className="kaspa-dot-pulse h-2 w-2 rounded-full"
                    style={{ background: "rgb(118, 167, 158)" }}
                  />
                  {tNext("teaser.label")} · {tNext("featured.target")}
                </p>
                <h2 className="mt-4 text-[28px] leading-[1.02] font-medium tracking-[-0.02em] md:text-[36px]">
                  {tNext("teaser.heading")}
                </h2>
                <p className="text-tertiary mt-4 max-w-xl text-[16px] leading-[1.7]">
                  {tNext("teaser.body")}
                </p>
                <p className="text-muted mt-6 text-[12px] font-medium tracking-[0.08em] uppercase">
                  {tNext("teaser.alsoLabel")}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {alsoInProgress.map((item) => (
                    <span
                      key={item.id}
                      className="text-secondary border-subtle inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px]"
                    >
                      {tNext(`items.${item.id}.title`)}
                      <span className="text-muted">
                        · {tNext(`stages.${item.stage}.label`)}
                      </span>
                    </span>
                  ))}
                </div>
                <span className="text-primary mt-7 inline-flex items-center gap-1.5 text-[15px] font-medium">
                  {tNext("teaser.cta")}
                  <span className="transition-transform group-hover:translate-x-0.5">
                    <ChevronRightIcon />
                  </span>
                </span>
              </Link>
            </div>
          </section>

          {/* ── Keep exploring ── */}
          <section id="explore" className="pb-24 lg:pb-40">
            <div className="px-6 md:px-12 lg:max-w-[55vw] lg:px-20">
              <p className="text-muted text-[13px] font-medium tracking-[0.08em] uppercase">
                {tNext("explore.label")}
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {exploreCards.map((card) => (
                  <Link
                    key={card.id}
                    href={card.href}
                    className="group border-subtle flex flex-col rounded-[22px] border p-5 transition-colors hover:border-[var(--btn-ghost-hover-border)]"
                    style={{ background: "var(--bg)" }}
                  >
                    <span className="flex items-center justify-between text-[20px] font-medium tracking-[0.02em] uppercase">
                      {tNext(`explore.${card.id}.title`)}
                      <span className="text-muted group-hover:text-primary transition-transform group-hover:translate-x-0.5">
                        <ChevronRightIcon />
                      </span>
                    </span>
                    <span className="text-tertiary mt-2 text-[14px] leading-[1.6]">
                      {tNext(`explore.${card.id}.description`)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </main>

        <Footer reserveLauncherSpace={aiAvailable} />
        {aiAvailable ? <LocalizedAiLauncherEntry locale={locale} /> : null}
      </div>
    </DagPlaybackProvider>
  );
}
