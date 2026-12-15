import { getFormatter, getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/locale-registry";

import ExternalLink from "../components/ExternalLink";
import LocalizedAiLauncherEntry from "../components/LocalizedAiLauncherEntry";
import MarketingPageShell from "../components/MarketingPageShell";
import { ArrowUpRightIcon } from "../components/icons";
import {
  ROADMAP_CHECKED_ON,
  SITE_REPO_URL,
  followLinks,
  itemsInStage,
  pqaiSources,
  roadmapItems,
  sectionOrder,
  stageOrder,
  type RoadmapItem,
  type RoadmapSource,
  type RoadmapStage,
} from "./roadmap";

const ACCENT = "118, 167, 158";

function StageMeter({
  stage,
  label,
}: {
  stage: RoadmapStage;
  label: string;
}): React.JSX.Element {
  const reached = stageOrder.indexOf(stage);
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-flex items-center gap-1"
    >
      {stageOrder.map((step, index) => (
        <span
          key={step}
          className={`h-1.5 w-5 rounded-full ${
            index === reached && stage !== "live" ? "next-meter-active" : ""
          }`}
          style={{
            background:
              index <= reached
                ? `rgba(${ACCENT}, ${0.45 + index * 0.18})`
                : "var(--track-bg)",
          }}
        />
      ))}
    </span>
  );
}

function Pill({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}): React.JSX.Element {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium whitespace-nowrap"
      style={{
        borderColor: accent ? `rgba(${ACCENT}, 0.35)` : "var(--border-subtle)",
        background: accent ? `rgba(${ACCENT}, 0.08)` : "var(--surface)",
        color: accent ? "var(--text-primary)" : "var(--text-secondary)",
      }}
    >
      {children}
    </span>
  );
}

function SourceLinks({
  label,
  sources,
}: {
  label: string;
  sources: readonly RoadmapSource[];
}): React.JSX.Element {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
      <span className="text-muted tracking-[0.06em] uppercase">{label}</span>
      {sources.map((source) => (
        <ExternalLink
          key={source.href}
          href={source.href}
          className="text-secondary hover:text-primary inline-flex items-center gap-1 underline decoration-[var(--border-subtle)] underline-offset-4 transition-colors hover:decoration-current"
        >
          {source.label}
          <ArrowUpRightIcon size={10} />
        </ExternalLink>
      ))}
    </div>
  );
}

export default async function NextPage({
  aiAvailable,
  locale,
}: {
  aiAvailable: boolean;
  locale: Locale;
}): Promise<React.JSX.Element> {
  const t = await getTranslations({ locale, namespace: "next" });
  const format = await getFormatter({ locale });
  const checkedOn = format.dateTime(
    new Date(`${ROADMAP_CHECKED_ON}T00:00:00Z`),
    {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    },
  );
  const pqaiItems = roadmapItems.filter((item) => item.pqai);

  function renderItem(item: RoadmapItem): React.JSX.Element {
    const key = `items.${item.id}` as const;
    const stageLabel = t(`stages.${item.stage}.label`);
    return (
      <article
        key={item.id}
        id={item.id}
        className="next-reveal border-subtle scroll-mt-32 rounded-[26px] border p-5 md:p-6"
        style={{ background: "var(--bg)" }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <StageMeter
            stage={item.stage}
            label={t("stageMeterAria", { stage: stageLabel })}
          />
          <span className="text-muted ml-1 text-[12px] font-medium tracking-[0.06em] uppercase">
            {stageLabel}
          </span>
          {item.pqai ? <Pill accent>{t("partOf")}</Pill> : null}
        </div>

        <h3 className="mt-4 text-[22px] leading-[1.15] font-medium tracking-[-0.02em]">
          {t(`${key}.title`)}
        </h3>
        <p className="text-tertiary mt-3 max-w-2xl text-[15px] leading-[1.72]">
          {t(`${key}.summary`)}
        </p>

        {item.hasTarget ? (
          <p className="mt-4 text-[14px]">
            <span className="text-muted">{t("targetLabel")}: </span>
            <span className="text-primary font-medium">
              {t(`${key}.target` as never)}
            </span>
            {item.targetBy ? (
              <span className="text-muted">
                {" "}
                · {t("targetBy", { name: item.targetBy })}
              </span>
            ) : null}
          </p>
        ) : null}

        {item.pqai ? (
          <p className="mt-4 text-[14px]">
            <span className="text-muted">{t("targetLabel")}: </span>
            <span className="text-primary font-medium">
              {t("featured.target")}
            </span>
            <span className="text-muted">
              {" "}
              · {t("targetBy", { name: "Ori Newman" })}
            </span>
          </p>
        ) : null}

        {item.hasDate ? (
          <p className="text-secondary mt-4 text-[14px] font-medium">
            {t(`${key}.date` as never)}
          </p>
        ) : null}

        {item.hasNote ? (
          <p
            className="text-secondary mt-4 rounded-2xl border px-4 py-3 text-[14px] leading-[1.6]"
            style={{
              borderColor: "rgba(214, 170, 92, 0.35)",
              background: "rgba(214, 170, 92, 0.07)",
            }}
          >
            {t(`${key}.note` as never)}
          </p>
        ) : null}

        <SourceLinks label={t("sourcesLabel")} sources={item.sources} />
      </article>
    );
  }

  return (
    <MarketingPageShell
      afterFooter={
        aiAvailable ? <LocalizedAiLauncherEntry locale={locale} /> : null
      }
    >
      {/* ── Hero ── */}
      <section className="px-6 pt-28 pb-12 md:px-12 lg:px-20 lg:pt-40">
        <div className="mx-auto max-w-6xl">
          <p className="text-muted text-[13px] font-medium tracking-[0.08em] uppercase">
            {t("hero.label")}
          </p>
          <h1 className="mt-3 text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.04em]">
            {t("hero.heading")}
          </h1>
          <p className="text-secondary mt-6 max-w-2xl text-[18px] leading-[1.6] md:text-[20px]">
            {t("hero.intro")}
          </p>
          <p className="text-tertiary mt-4 max-w-2xl text-[15px] leading-[1.7]">
            {t("hero.policy")}
          </p>
          <p className="text-muted mt-5 inline-flex items-center gap-2.5 text-[13px]">
            <span
              className="kaspa-dot-pulse h-2 w-2 rounded-full"
              style={{ background: `rgb(${ACCENT})` }}
            />
            {t("hero.checked", { date: checkedOn })}
          </p>

          {/* Stage pipeline */}
          <nav
            aria-label={t("hero.label")}
            className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4"
          >
            {stageOrder.map((stage, index) => {
              const count = itemsInStage(stage).length;
              return (
                <a
                  key={stage}
                  href={`#${stage}`}
                  className="group border-subtle relative rounded-[22px] border p-4 transition-colors hover:border-[var(--btn-ghost-hover-border)] md:p-5"
                  style={{ background: "var(--surface)" }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-muted text-[12px] font-medium tabular-nums">
                      0{index + 1}
                    </span>
                    <StageMeter
                      stage={stage}
                      label={t("stageMeterAria", {
                        stage: t(`stages.${stage}.label`),
                      })}
                    />
                  </div>
                  <p className="mt-6 text-[20px] font-medium tracking-[-0.02em] md:text-[22px]">
                    {t(`stages.${stage}.label`)}
                  </p>
                  <p className="text-tertiary mt-1 text-[13px] leading-[1.5]">
                    {t(`stages.${stage}.description`)}
                  </p>
                  <p className="text-secondary mt-3 text-[13px] font-medium">
                    {t("itemCount", { count })}
                  </p>
                </a>
              );
            })}
          </nav>
        </div>
      </section>

      {/* ── Featured: PQAI ── */}
      <section className="px-6 pb-8 md:px-12 lg:px-20">
        <div
          className="next-featured relative mx-auto max-w-6xl overflow-hidden rounded-[32px] border p-6 md:p-10"
          style={{
            borderColor: `rgba(${ACCENT}, 0.35)`,
            background: `radial-gradient(120% 140% at 100% 0%, rgba(${ACCENT}, 0.16), transparent 55%), var(--surface)`,
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Pill accent>
              <span
                className="kaspa-dot-pulse h-1.5 w-1.5 rounded-full"
                style={{ background: `rgb(${ACCENT})` }}
              />
              {t("featured.label")}
            </Pill>
            <Pill>
              {t("targetLabel")}: {t("featured.target")}
            </Pill>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <h2 className="text-[34px] leading-[1] font-semibold tracking-[-0.03em] md:text-[52px]">
                {t("featured.title")}
              </h2>
              <p className="text-secondary mt-5 text-[16px] leading-[1.7] md:text-[17px]">
                {t("featured.summary")}
              </p>
              <ul className="text-secondary mt-5 space-y-2 text-[15px] leading-[1.6]">
                <li className="flex gap-3">
                  <span style={{ color: `rgb(${ACCENT})` }}>✓</span>
                  {t("featured.keepsWorking")}
                </li>
                <li className="flex gap-3">
                  <span style={{ color: `rgb(${ACCENT})` }}>✓</span>
                  {t("featured.throughput")}
                </li>
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <ExternalLink
                  href={pqaiSources[0].href}
                  className="btn-primary py-3 text-[15px]"
                >
                  {t("featured.read")} <ArrowUpRightIcon size={12} />
                </ExternalLink>
                <ExternalLink
                  href={pqaiSources[1].href}
                  className="btn-ghost py-3 text-[15px]"
                >
                  {pqaiSources[1].label} <ArrowUpRightIcon size={12} />
                </ExternalLink>
              </div>
              <p className="text-muted mt-5 text-[13px]">
                {t("featured.consensusNote")}
              </p>
            </div>

            <div>
              <p className="text-muted text-[12px] font-medium tracking-[0.08em] uppercase">
                {t("featured.includes")}
              </p>
              <ol className="mt-4 space-y-3">
                {pqaiItems.map((item, index) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="group border-subtle flex items-center gap-4 rounded-[20px] border p-4 transition-colors hover:border-[var(--btn-ghost-hover-border)]"
                      style={{ background: "var(--bg)" }}
                    >
                      <span className="text-muted w-5 text-[13px] tabular-nums">
                        0{index + 1}
                      </span>
                      <span className="flex-1">
                        <span className="block text-[17px] font-medium tracking-[-0.01em]">
                          {t(`items.${item.id}.title`)}
                        </span>
                        <span className="mt-1.5 flex items-center gap-2">
                          <StageMeter
                            stage={item.stage}
                            label={t("stageMeterAria", {
                              stage: t(`stages.${item.stage}.label`),
                            })}
                          />
                          <span className="text-muted text-[12px]">
                            {t(`stages.${item.stage}.label`)}
                          </span>
                        </span>
                      </span>
                      <span className="text-muted group-hover:text-primary transition-transform group-hover:translate-y-0.5">
                        ↓
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stage sections ── */}
      {sectionOrder.map((stage) => {
        const items = itemsInStage(stage);
        return (
          <section
            key={stage}
            id={stage}
            className="scroll-mt-24 px-6 py-14 md:px-12 lg:px-20 lg:py-20"
          >
            <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
              <div className="h-fit lg:sticky lg:top-32">
                <StageMeter
                  stage={stage}
                  label={t("stageMeterAria", {
                    stage: t(`stages.${stage}.label`),
                  })}
                />
                <h2 className="mt-4 text-[30px] leading-[1.02] font-medium tracking-[-0.03em] md:text-[38px]">
                  {t(`stages.${stage}.label`)}
                </h2>
                <p className="text-tertiary mt-3 text-[16px] leading-[1.7]">
                  {t(`stages.${stage}.description`)}
                </p>
                <p className="text-muted mt-2 text-[13px]">
                  {t("itemCount", { count: items.length })}
                </p>
              </div>
              <div className="mt-8 space-y-4 lg:mt-0">
                {items.map(renderItem)}
              </div>
            </div>
          </section>
        );
      })}

      {/* ── Follow along ── */}
      <section className="px-6 pt-10 pb-24 md:px-12 lg:px-20 lg:pb-32">
        <div
          className="border-subtle mx-auto max-w-6xl rounded-[32px] border p-6 md:p-10"
          style={{ background: "var(--surface)" }}
        >
          <p className="text-muted text-[13px] font-medium tracking-[0.08em] uppercase">
            {t("follow.label")}
          </p>
          <h2 className="mt-3 text-[30px] leading-[1.02] font-medium tracking-[-0.03em] md:text-[38px]">
            {t("follow.title")}
          </h2>
          <p className="text-tertiary mt-3 text-[16px] leading-[1.7]">
            {t("follow.description")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {followLinks.map((link) => (
              <ExternalLink
                key={link.id}
                href={link.href}
                className="btn-ghost py-2.5 text-[14px]"
              >
                {t(`follow.links.${link.id}`)} <ArrowUpRightIcon size={11} />
              </ExternalLink>
            ))}
          </div>
          <p className="text-muted mt-8 text-[14px]">
            {t.rich("follow.correction", {
              link: (chunks) => (
                <ExternalLink
                  href={SITE_REPO_URL}
                  className="text-secondary hover:text-primary underline underline-offset-4"
                >
                  {chunks}
                </ExternalLink>
              ),
            })}
          </p>
        </div>
      </section>
    </MarketingPageShell>
  );
}
