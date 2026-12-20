"use client";

import {
  Component,
  startTransition,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { compensateScroll } from "../components/useBodyScrollLock";
import type { StackPageId } from "./stack";
import { getDeferredPage, subscribeDeferredPages } from "./stackLoader";

type SlotProps = { id: StackPageId; content: ReactNode | undefined };

/**
 * Swaps the placeholder for the real page. When the page sits above the
 * viewport, its growth would push the reader's content down, so the scroll
 * position is corrected in the same frame (no visible jump, no CLS).
 */
class DeferredSlot extends Component<SlotProps> {
  getSnapshotBeforeUpdate(prevProps: SlotProps): number | null {
    if (prevProps.content !== undefined || this.props.content === undefined) {
      return null;
    }
    const page = document.getElementById(`page-${this.props.id}`);
    if (!page) return null;
    const rect = page.getBoundingClientRect();
    return rect.top < 0 ? rect.height : null;
  }

  componentDidUpdate(
    _prevProps: SlotProps,
    _prevState: unknown,
    heightBefore: number | null,
  ): void {
    if (heightBefore === null) return;
    const page = document.getElementById(`page-${this.props.id}`);
    if (!page) return;
    const delta = page.getBoundingClientRect().height - heightBefore;
    if (delta !== 0) compensateScroll(delta);
  }

  render(): ReactNode {
    return (
      this.props.content ?? (
        <div data-stack-placeholder aria-hidden="true" className="min-h-svh" />
      )
    );
  }
}

/** A page of the continuous site that isn't in this URL's HTML. */
export default function DeferredStackPage({
  id,
  initialPage,
  locale,
}: {
  id: StackPageId;
  initialPage: StackPageId;
  locale: string;
}): React.JSX.Element {
  const [content, setContent] = useState<ReactNode | undefined>(undefined);

  useEffect(() => {
    const update = (): void => {
      const next = getDeferredPage(locale, initialPage, id);
      if (next !== undefined) startTransition(() => setContent(next));
    };
    update();
    return subscribeDeferredPages(update);
  }, [id, initialPage, locale]);

  return <DeferredSlot id={id} content={content} />;
}
