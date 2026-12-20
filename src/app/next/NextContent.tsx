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
  releases,
  sources,
  stages,
  topics,
  type RoadmapItem,
  type RoadmapGroup,
  type RoadmapTopic,
  type RoadmapUpdate,
  type SourceId,
} from "./roadmap";

export default async function NextContent({
  locale,
}: {
  locale: Locale;
}): Promise<React.JSX.Element> {
  const t = await getTranslations({ locale, namespace: "next" });
  const sectionLinks: PageSectionLink<RoadmapTopic["id"]>[] = topics.map(
    ({ id }) => ({
      id,
      href: `#${id}`,
      label: t(`topics.${id}.title`),
      compactLabel: t(`topics.${id}.title`),
      description: t(`topics.${id}.label`),
    }),
  );

  const dates = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  function renderSource(id: SourceId) {
    const source = sources[id];
    return (
      <ExternalLink
        href={source.href}
        className="text-secondary hover:text-primary underline decoration-[var(--border-subtle)] underline-offset-4 transition-colors hover:decoration-current"
      >
        {"ref" in source ? (
          <span className="whitespace-nowrap">{source.ref}</span>
        ) : (
          t(`sourceLabels.${source.label}`)
        )}
      </ExternalLink>
    );
  }

  function renderSources(ids: readonly SourceId[]) {
    return (
      <p className="text-tertiary mt-3 text-[13px] leading-[1.8]">
        {t("sourcesLabel")}:{" "}
        {ids.map((id, index) => (
          <Fragment key={id}>
            {index > 0 ? " · " : null}
            {renderSource(id)}
          </Fragment>
        ))}
      </p>
    );
  }

  function renderUpdate(update: RoadmapUpdate, latest: boolean) {
    return (
      <div key={update.id} data-update={update.id} className="relative">
        <div className="text-tertiary flex flex-wrap items-center gap-x-2 text-[13px]">
          <span
            aria-hidden="true"
            className={`absolute top-1.5 -left-[21px] size-2 rounded-full ring-4 ring-[var(--bg)] ${latest ? "bg-[var(--accent)]" : "bg-[var(--text-muted)]"}`}
          />
          {latest && (
            <span className="text-primary font-medium">
              {t("updates.latest")}
            </span>
          )}
          <time dateTime={update.date}>
            {dates.format(new Date(update.date))}
          </time>
        </div>
        <p className="text-secondary mt-1 text-[15px] leading-relaxed">
          {t(`updates.${update.id}`)}{" "}
          <span className="text-[13px]">{renderSource(update.source)}</span>
        </p>
      </div>
    );
  }

  function renderHistory({ updates }: RoadmapTopic) {
    const [latest, ...earlier] = updates;
    return (
      <div className="border-subtle mt-7 ml-1 border-l pl-4">
        {renderUpdate(latest, true)}
        {earlier.length > 0 && (
          <details className="group/history mt-1">
            <summary className="text-secondary hover:text-primary flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
              {t("updates.earlier")}
              <span
                aria-hidden="true"
                className="rotate-90 transition-transform group-open/history:-rotate-90 motion-reduce:transition-none"
              >
                <ChevronRightIcon size={13} />
              </span>
            </summary>
            <div className="space-y-5 pt-2 pb-1">
              {earlier.map((update) => renderUpdate(update, false))}
            </div>
          </details>
        )}
      </div>
    );
  }

  function renderItem(item: RoadmapItem) {
    const { id } = item;
    const stage = "stage" in item ? item.stage : null;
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
        {!("stage" in item) && (
          <p className="text-tertiary mt-1 text-sm">
            {t(`items.${item.id}.date`)}
          </p>
        )}
        <p className="text-tertiary mt-2 text-[15px] leading-[1.72]">
          {t(`items.${id}.summary`)}
        </p>
        {"note" in item && item.note && (
          <p className="text-tertiary mt-3 text-[15px] leading-[1.72]">
            {t(`items.${item.id}.note`)}
          </p>
        )}
        {renderSources(item.sources)}
      </article>
    );
  }

  function renderGroup(group: RoadmapGroup) {
    return (
      <div key={group.id} className="mt-8">
        <h3 className="mb-5 text-[24px] font-medium tracking-[-0.025em]">
          {t(`groups.${group.id}`)}
        </h3>
        <div className="border-subtle divide-y divide-[var(--border-subtle)] rounded-[26px] border p-5 md:p-7">
          {group.items.map(renderItem)}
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

      {topics.map((topic) => {
        const { id } = topic;
        return (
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
                      href={sources[topic.target.source].href}
                      className="btn-primary mt-6"
                    >
                      {t("topics.pqai.read")} <ArrowUpRightIcon />
                    </ExternalLink>
                  </>
                ) : (
                  <>
                    <p className="text-secondary mt-4 text-[16px] leading-[1.72]">
                      {t(`topics.${id}.implementation`)}
                    </p>
                    {renderSources(topic.sources)}
                  </>
                )}
                {renderHistory(topic)}
                {topic.groups.map(renderGroup)}
              </div>
            </div>
          </section>
        );
      })}
      <div className="px-6 pb-24 md:px-12 lg:px-20">
        <details
          id="live"
          className="border-subtle mx-auto max-w-6xl scroll-mt-36 border-y"
        >
          <summary className="text-secondary cursor-pointer py-5 text-[16px] font-medium">
            {t("groups.history")}
          </summary>
          <div className="max-w-2xl divide-y divide-[var(--border-subtle)] py-6 lg:ml-[344px]">
            {releases.map(renderItem)}
          </div>
        </details>
      </div>
    </>
  );
}
