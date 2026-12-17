import { Fragment } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/locale-registry";
import { getNextClientMessages } from "@/i18n/messages";

import ExternalLink from "../components/ExternalLink";
import SectionHeading from "../components/SectionHeading";
import { ArrowUpRightIcon, ChevronRightIcon } from "../components/icons";
import type { PageSectionLink } from "../components/page-sections/types";
import NextSectionsNav from "./NextSectionsNav";
import {
  ORI_PQAI,
  groups,
  isTask,
  itemSources,
  stages,
  taskStages,
  topics,
  topicSources,
  type RoadmapItemId,
  type RoadmapSource,
  type Topic,
} from "./roadmap";

export default async function NextContent({
  locale,
}: {
  locale: Locale;
}): Promise<React.JSX.Element> {
  const t = await getTranslations({ locale, namespace: "next" });
  const sectionLinks: PageSectionLink<Topic>[] = topics.map((id) => ({
    id,
    href: `#${id}`,
    label: t(`topics.${id}.title`),
    compactLabel: t(`topics.${id}.title`),
    description: t(`topics.${id}.label`),
  }));

  function renderSources(sources: readonly RoadmapSource[]) {
    return (
      <p className="text-tertiary mt-3 text-[13px] leading-[1.8]">
        {t("sourcesLabel")}:{" "}
        {sources.map((source, index) => (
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
    );
  }

  function renderItem(id: RoadmapItemId) {
    const stage = isTask(id) ? taskStages[id] : null;
    const Heading = stage ? "h4" : "h3";
    return (
      <article
        key={id}
        id={id}
        className="scroll-mt-36 py-5 first:pt-0 last:pb-0"
      >
        <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <Heading className="text-[19px] font-medium tracking-[-0.02em]">
            {t(`items.${id}.title`)}
          </Heading>
          {stage && (
            <span
              data-stage={stage}
              className="text-secondary inline-flex shrink-0 items-center gap-2 text-xs sm:min-w-32"
            >
              <span aria-hidden="true" className="inline-flex gap-1">
                {stages.map((step, index) => (
                  <span
                    key={step}
                    className={`size-[7px] rounded-full ${index <= stages.indexOf(stage) ? "bg-[var(--accent)]" : "bg-[var(--track-bg)]"}`}
                  />
                ))}
              </span>
              {t(`stages.${stage}`)}
            </span>
          )}
        </div>
        {!isTask(id) && (
          <p className="text-tertiary mt-1 text-sm">{t(`items.${id}.date`)}</p>
        )}
        <p className="text-tertiary mt-2 text-[15px] leading-[1.72]">
          {t(`items.${id}.summary`)}
        </p>
        {(id === "toccata" || id === "pqSignatures") && (
          <p className="text-tertiary mt-3 text-[15px] leading-[1.72]">
            {t(`items.${id}.note`)}
          </p>
        )}
        {renderSources(itemSources[id])}
      </article>
    );
  }

  function renderGroup(group: Exclude<keyof typeof groups, "history">) {
    return (
      <div className="mt-10">
        <h3 className="mb-5 text-[24px] font-medium tracking-[-0.025em]">
          {t(`groups.${group}`)}
        </h3>
        <div className="border-subtle divide-y divide-[var(--border-subtle)] rounded-[26px] border p-5 md:p-7">
          {groups[group].map(renderItem)}
        </div>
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

      <section className="px-6 pt-32 pb-10 md:px-12 md:pt-28 lg:px-20 lg:pt-36 lg:pb-16">
        <div className="mx-auto grid max-w-6xl gap-7 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-16">
          <div className="max-w-2xl">
            <h1 className="text-[40px] leading-[0.96] font-bold tracking-[-0.04em] sm:text-[46px] md:text-[60px] lg:text-[72px]">
              {t("hero.heading")}
            </h1>
            <p className="text-secondary mt-5 max-w-lg text-[17px] leading-[1.6] md:text-[20px]">
              {t("hero.intro")}
            </p>
          </div>
          <nav
            aria-label={t("hero.navigation")}
            className="divide-y divide-[var(--border-subtle)]"
          >
            {sectionLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="group flex items-center justify-between gap-3 py-4"
              >
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-lg font-medium tracking-tight underline-offset-4 group-hover:underline">
                    {link.label}
                  </span>
                  <span className="text-tertiary text-sm">
                    {link.description}
                  </span>
                </span>
                <span aria-hidden="true" className="text-secondary rotate-90">
                  <ChevronRightIcon size={16} />
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {topics.map((id) => (
        <section
          key={id}
          id={id}
          className="scroll-mt-28 px-6 md:px-12 lg:scroll-mt-32 lg:px-20"
        >
          <div className="border-subtle mx-auto grid max-w-6xl gap-5 border-t py-12 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16 lg:py-20">
            <div className="h-fit lg:sticky lg:top-36">
              <p className="text-tertiary mb-3 text-[13px] font-medium tracking-[0.08em] uppercase">
                {t(`topics.${id}.label`)}
              </p>
              <SectionHeading
                title={t(`topics.${id}.title`)}
                description={t(`topics.${id}.description`)}
              />
            </div>
            <div className="max-w-2xl min-w-0">
              <p className="text-secondary text-[16px] leading-[1.72]">
                {t(`topics.${id}.summary`)}
              </p>
              {id === "pqai" ? (
                <>
                  <p className="text-primary mt-4 text-[16px] leading-[1.72] font-medium">
                    {t("topics.pqai.compatibility")}
                  </p>
                  <p className="text-secondary mt-4 text-[16px] leading-[1.72]">
                    {t("topics.pqai.target")}
                  </p>
                  <ExternalLink
                    href={ORI_PQAI.href}
                    className="btn-primary mt-6"
                  >
                    {t("topics.pqai.read")} <ArrowUpRightIcon />
                  </ExternalLink>
                  {renderGroup("fork")}
                  {renderGroup("wallets")}
                </>
              ) : (
                <>
                  <p className="text-secondary mt-4 text-[16px] leading-[1.72]">
                    {t(`topics.${id}.implementation`)}
                  </p>
                  {renderSources(topicSources[id])}
                  {id === "dagknight" && renderGroup("consensus")}
                </>
              )}
            </div>
          </div>
        </section>
      ))}
      <div className="px-6 pb-24 md:px-12 lg:px-20">
        <details
          id="live"
          className="border-subtle mx-auto max-w-6xl scroll-mt-36 border-y"
        >
          <summary className="text-secondary cursor-pointer py-5 text-[16px] font-medium">
            {t("groups.history")}
          </summary>
          <div className="max-w-2xl divide-y divide-[var(--border-subtle)] py-6 lg:ml-[344px]">
            {groups.history.map(renderItem)}
          </div>
        </details>
      </div>
    </>
  );
}
