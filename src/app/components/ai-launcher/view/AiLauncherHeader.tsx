"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

import { SparklesIcon } from "../../icons";
import { CloseIcon, CollapseIcon, ExpandIcon, NewChatIcon } from "../icons";
import type { PanelState } from "../types";

type AiLauncherHeaderProps = {
  hasMessages: boolean;
  onClose: () => void;
  onReset: () => void;
  onToggleSize: () => void;
  panelState: PanelState;
};

const TOOLTIP_WIDTH = 240;

function PrivacyInfoTooltip({
  ariaLabel,
  children,
}: {
  ariaLabel: string;
  children: ReactNode;
}): React.JSX.Element {
  const [visible, setVisible] = useState(false);
  const [tipRect, setTipRect] = useState<DOMRect | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const tooltipId = useId();

  const cancelScheduledClose = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const open = () => {
    cancelScheduledClose();
    if (buttonRef.current) {
      setTipRect(buttonRef.current.getBoundingClientRect());
      setVisible(true);
    }
  };

  const close = () => {
    cancelScheduledClose();
    setVisible(false);
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimeoutRef.current = window.setTimeout(() => {
      setVisible(false);
      closeTimeoutRef.current = null;
    }, 150);
  };

  useEffect(() => {
    return () => cancelScheduledClose();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const handlePointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        !buttonRef.current?.contains(target) &&
        !tooltipRef.current?.contains(target)
      ) {
        setVisible(false);
      }
    };
    const handleScroll = () => setVisible(false);
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("touchstart", handlePointer, { passive: true });
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("touchstart", handlePointer);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [visible]);

  const tooltipLeft = tipRect
    ? Math.max(8, Math.min(window.innerWidth - TOOLTIP_WIDTH - 8, tipRect.left))
    : 0;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={visible}
        aria-describedby={visible ? tooltipId : undefined}
        aria-label={ariaLabel}
        className="relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 text-[var(--text-muted)]/70 transition-colors before:absolute before:-inset-2 before:content-[''] hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-1"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") open();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") scheduleClose();
        }}
        onClick={(event) => {
          event.stopPropagation();
          if (visible) close();
          else open();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
        }}
      >
        <svg
          className="h-3 w-3"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm9-2.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 7a.75.75 0 0 1 1.5 0v3.5a.75.75 0 0 1-1.5 0V7z"
          />
        </svg>
      </button>
      {visible &&
        tipRect &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="fixed z-[9999] w-60 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg)] p-3 text-[11px] leading-[1.5] text-[var(--text-secondary)] shadow-md"
            style={{
              top: tipRect.bottom + 6,
              left: tooltipLeft,
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") cancelScheduledClose();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") scheduleClose();
            }}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}

export function AiLauncherHeader({
  hasMessages,
  onClose,
  onReset,
  onToggleSize,
  panelState,
}: AiLauncherHeaderProps): React.JSX.Element {
  const t = useTranslations("shared.ai.launcher");

  return (
    <div className="border-subtle shrink-0 border-b px-4 py-2.5 sm:px-5 sm:py-3 md:px-8 lg:px-10">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-2">
          <span className="shrink-0 text-[var(--text-muted)]">
            <SparklesIcon size={15} />
          </span>
          <div className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[13px] leading-tight font-medium whitespace-nowrap text-[var(--text-primary)]">
                {t("askAnything")}
              </span>
              <span
                className="shrink-0 rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10 px-1.5 py-px text-[9px] leading-tight font-semibold tracking-wider text-[var(--accent-primary)] uppercase"
                title={t("betaTitle")}
                aria-label={t("betaAria")}
              >
                {t("beta")}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[10.5px] leading-tight whitespace-nowrap text-[var(--text-muted)]/75 sm:mt-0 sm:text-[10px]">
              <span>
                {t.rich("poweredBy", {
                  provider: (chunks) => (
                    <a
                      href="https://lab.kaspa.news"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-2 transition-colors hover:text-[var(--text-secondary)] hover:underline"
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </span>
              <PrivacyInfoTooltip ariaLabel={t("privacyInfoLabel")}>
                {t.rich("privacyNotice", {
                  lab: (chunks) => (
                    <a
                      href="https://lab.kaspa.news/docs#privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-current/40 underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:decoration-current"
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </PrivacyInfoTooltip>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {hasMessages ? (
            <button
              type="button"
              onClick={onReset}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--btn-ghost-hover-bg)] hover:text-[var(--text-secondary)]"
              aria-label={t("newChat")}
              title={t("newChat")}
            >
              <NewChatIcon size={14} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onToggleSize}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--btn-ghost-hover-bg)] hover:text-[var(--text-secondary)]"
            aria-label={
              panelState === "full" ? t("collapsePanel") : t("expandPanel")
            }
          >
            {panelState === "full" ? (
              <CollapseIcon size={14} />
            ) : (
              <ExpandIcon size={14} />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--btn-ghost-hover-bg)] hover:text-[var(--text-secondary)]"
            aria-label={t("closePanel")}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
