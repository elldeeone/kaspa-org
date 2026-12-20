import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CloseIcon } from "../icons";

export type VideoSource = {
  id: string;
  start: number;
  href: string;
};

function youtubeVideo(url: URL): VideoSource | null {
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const [, path, segment] = url.pathname.split("/");
  let id;
  if (host === "youtu.be") id = path;
  else if (host === "youtube.com") {
    if (path === "watch") id = url.searchParams.get("v");
    else if (["embed", "shorts", "live"].includes(path)) id = segment;
  }
  if (!id || !/^[\w-]{11}$/.test(id)) return null;

  const time =
    url.searchParams.get("t") ??
    url.searchParams.get("start") ??
    (url.hash.startsWith("#t=") ? url.hash.slice(3) : "");
  const parts = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(time);
  const seconds =
    Number(parts?.[1] || 0) * 3600 +
    Number(parts?.[2] || 0) * 60 +
    Number(parts?.[3] || 0);
  return {
    id,
    start: Number.isSafeInteger(seconds) ? seconds : 0,
    href: url.href,
  };
}

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function AiSource({
  href,
  children,
  onPlay,
  inList,
}: {
  href?: string;
  children?: ReactNode;
  onPlay: (video: VideoSource) => void;
  inList: boolean;
}) {
  if (!href || !URL.canParse(href)) return <span>{children}</span>;
  const url = new URL(href);
  if (!["https:", "http:"].includes(url.protocol))
    return <span>{children}</span>;
  const video = youtubeVideo(url);
  const marker = typeof children === "string" && /^\[\d+\]$/.test(children);
  if (video) {
    return (
      <button
        type="button"
        className="ai-citation"
        onClick={() => onPlay(video)}
        title={url.href}
      >
        <span aria-hidden="true">▶</span> {children}
        {video.start > 0 && (
          <span className="tabular-nums">{timestamp(video.start)}</span>
        )}
      </button>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={marker ? "ai-citation" : undefined}
    >
      {marker && <span aria-hidden="true">↗</span>}
      {children}
      {inList && (
        <small className="block text-[var(--text-muted)]">
          {url.hostname} ↗
        </small>
      )}
    </a>
  );
}

export function AiVideoPlayer({
  video,
  onClose,
}: {
  video: VideoSource;
  onClose: () => void;
}) {
  const t = useTranslations("shared.ai.launcher");
  return (
    <div className="border-subtle sticky top-0 z-10 mx-auto max-w-sm rounded-xl border bg-[var(--surface)] p-2 shadow-lg">
      <div className="flex items-center justify-between text-xs">
        <a
          href={video.href}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2 hover:underline"
        >
          YouTube · {timestamp(video.start)} ↗
        </a>
        <button
          type="button"
          className="grid size-8 place-items-center"
          aria-label={`${t("closePanel")} · YouTube`}
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </div>
      <iframe
        className="aspect-video max-h-[40cqh] w-full rounded-lg"
        title="YouTube"
        src={`https://www.youtube-nocookie.com/embed/${video.id}?start=${video.start}&playsinline=1&autoplay=1`}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
