import { Fragment } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getFormatter, getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/locale-registry";
import { getNextClientMessages } from "@/i18n/messages";

import { MetaPill } from "../build/ui";
import ExternalLink from "../components/ExternalLink";
import SectionHeading from "../components/SectionHeading";
import { ArrowUpRightIcon } from "../components/icons";
import type { PageSectionLink } from "../components/page-sections/types";
import NextSectionsNav from "./NextSectionsNav";
import {
  ROADMAP_CHECKED_ON,
  itemsInStage,
  pqaiSources,
  sectionOrder,
  type RoadmapItem,
  type RoadmapStage,
} from "./roadmap";

type NextSectionId = "pqai" | RoadmapStage;

// The left column + rail layout of BUILD's Developments section.
function SectionShell({
  id,
  heading,
  children,
}: {
  id: NextSectionId;
  heading: React.ReactNode;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section
      id={id}
      className="scroll-mt-32 px-6 py-16 md:scroll-mt-40 md:px-12 lg:px-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
        <div className="h-fit lg:sticky lg:top-32">{heading}</div>
        <div className="mt-10 lg:mt-0">{children}</div>
      </div>
    </section>
  );
}

export default async function NextContent({
  locale,
}: {
  locale: Locale;
}): Promise<React.JSX.Element> {
  const t = await getTranslations({ locale, namespace: "next" });
  const format = await getFormatter({ locale });
  const checkedOn = format.dateTime(
    new Date(`${ROADMAP_CHECKED_ON}T00:00:00Z`),
    { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" },
  );

  const sectionLinks: PageSectionLink<NextSectionId>[] = [
    {
      id: "pqai",
      label: "PQAI",
      compactLabel: "PQAI",
      href: "#pqai",
      description: t("featured.title"),
    },
    ...sectionOrder.map((stage) => ({
      id: stage,
      label: t(`stages.${stage}.label`),
      compactLabel: t(`stages.${stage}.label`),
      href: `#${stage}` as const,
      description: t(`stages.${stage}.description`),
    })),
  ];

  function renderItem(item: RoadmapItem): React.JSX.Element {
    const key = `items.${item.id}` as const;
    return (
      <div key={item.id} className="relative">
        <span
          className="absolute top-1/2 left-[-26px] h-3.5 w-3.5 -translate-y-1/2 rounded-full border md:left-[-40px]"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border-subtle)",
          }}
        />
        <article
          id={item.id}
          className="border-subtle scroll-mt-32 rounded-[26px] border p-5 md:p-6"
          style={{ background: "var(--bg)" }}
        >
          {item.pqai ? (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <MetaPill>{t("partOf")}</MetaPill>
            </div>
          ) : null}
          <h3 className="text-[22px] font-medium tracking-[-0.02em]">
            {t(`${key}.title`)}
          </h3>
          <p className="text-tertiary mt-3 max-w-2xl text-[15px] leading-[1.72]">
            {t(`${key}.summary`)}
          </p>
          {item.hasDate ? (
            <p className="text-secondary mt-3 text-[14px] font-medium">
              {t(`${key}.date` as never)}
            </p>
          ) : null}
          {item.hasNote ? (
            <p className="text-tertiary mt-3 max-w-2xl text-[15px] leading-[1.72]">
              {t(`${key}.note` as never)}
            </p>
          ) : null}
          <p className="text-tertiary mt-4 text-[13px] leading-[1.7]">
            {t("sourcesLabel")}:{" "}
            {item.sources.map((source, index) => (
              <Fragment key={source.href}>
                {index > 0 ? " · " : null}
                <ExternalLink
                  href={source.href}
                  className="text-secondary hover:text-primary underline decoration-[var(--border-subtle)] underline-offset-4 transition-colors hover:decoration-current"
                >
                  {source.label}
                </ExternalLink>
              </Fragment>
            ))}
          </p>
        </article>
      </div>
    );
  }

  return (
    <>
      <NextIntlClientProvider
        locale={locale}
        messages={getNextClientMessages(locale)}
      >
        <NextSectionsNav links={sectionLinks} />
      </NextIntlClientProvider>

      {/* ── Hero ── */}
      <section className="px-6 pt-24 pb-8 md:px-12 md:pt-28 md:pb-10 lg:px-20 lg:pt-36 lg:pb-14">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h1 className="text-[40px] leading-[0.92] font-bold tracking-[-0.04em] sm:text-[46px] md:text-[60px] lg:text-[72px]">
              {t("hero.heading")}
            </h1>
            <p className="text-secondary mt-5 text-[17px] leading-[1.7] sm:text-[18px] md:text-[20px]">
              {t("hero.intro")}
            </p>
            <p className="text-tertiary mt-5 text-[14px]">
              {t("hero.checked", { date: checkedOn })}
            </p>
          </div>
        </div>
      </section>

      {/* ── PQAI proposal ── */}
      <SectionShell
        id="pqai"
        heading={
          <SectionHeading
            label={t("featured.label")}
            title={t("featured.title")}
            description={t("featured.summary")}
          />
        }
      >
        <div className="max-w-2xl space-y-4 text-[16px] leading-[1.72]">
          <p className="text-tertiary">{t("featured.motivation")}</p>
          <p className="text-tertiary">{t("featured.keepsWorking")}</p>
          <p className="text-tertiary">{t("featured.throughput")}</p>
          <p className="text-secondary pt-2 text-[15px] font-medium">
            {t("targetLabel")}: {t("featured.target")}
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <ExternalLink
            href={pqaiSources[0].href}
            className="btn-primary w-full justify-center sm:w-auto"
          >
            {t("featured.read")} <ArrowUpRightIcon />
          </ExternalLink>
          <ExternalLink
            href={pqaiSources[1].href}
            className="btn-ghost w-full justify-center sm:w-auto"
          >
            {pqaiSources[1].label} <ArrowUpRightIcon />
          </ExternalLink>
        </div>
        <p className="text-tertiary mt-6 max-w-2xl text-[14px] leading-[1.7]">
          {t("featured.consensusNote")}
        </p>
      </SectionShell>

      {/* ── Stages ── */}
      {sectionOrder.map((stage) => (
        <SectionShell
          key={stage}
          id={stage}
          heading={
            <SectionHeading
              title={t(`stages.${stage}.label`)}
              description={t(`stages.${stage}.description`)}
            />
          }
        >
          <div className="relative pl-6 md:pl-10">
            <div className="absolute top-2 bottom-2 left-[4px] w-0.5 bg-[var(--border-subtle)] md:left-[6px]" />
            <div className="space-y-4">
              {itemsInStage(stage).map(renderItem)}
            </div>
          </div>
        </SectionShell>
      ))}
    </>
  );
}
