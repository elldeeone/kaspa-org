"use client";

import { useMemo } from "react";

import { ChevronRightIcon } from "../build/icons";
import { useIsClient } from "./useIsClient";

type Props = {
  prompts: readonly string[];
  count?: number;
  onSelect: (prompt: string) => void;
  className?: string;
};

function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function ShuffledPromptPills({
  prompts,
  count = 4,
  onSelect,
  className = "mt-4 grid gap-2 sm:flex sm:flex-wrap",
}: Props) {
  const isClient = useIsClient();
  const size = prompts.length;
  // Hydrate static HTML in its original order. Deferred pages mount directly
  // on the client, so their first layout already includes the shuffled rows.
  // Keep the order when a parent recreates the translated prompt array.
  const order = useMemo(() => {
    const indices = Array.from({ length: size }, (_, index) => index);
    return isClient ? shuffle(indices) : indices;
  }, [isClient, size]);
  const visible = order.slice(0, count).map((index) => prompts[index]);

  return (
    <div className={className}>
      {visible.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onSelect(prompt)}
          className="border-subtle text-secondary hover:text-primary inline-flex w-full items-center justify-between gap-3 rounded-full border px-4 py-3 text-left text-[13px] font-medium transition-colors hover:border-[var(--btn-ghost-hover-border)] hover:bg-[var(--btn-ghost-hover-bg)] sm:w-auto sm:justify-start sm:py-2"
        >
          {prompt}
          <ChevronRightIcon size={11} />
        </button>
      ))}
    </div>
  );
}
