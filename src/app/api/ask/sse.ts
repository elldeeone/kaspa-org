export type SseFrame =
  | {
      kind: "comment";
      text: string;
    }
  | {
      kind: "event";
      event: string;
      data: string;
    };

export function createSseParser(): {
  push: (chunk: string) => SseFrame[];
  flush: () => SseFrame[];
} {
  let buffer = "";

  const parseBlock = (block: string): SseFrame[] => {
    const frames: SseFrame[] = [];
    const lines = block.split("\n");
    let eventName = "";
    const dataLines: string[] = [];

    for (const line of lines) {
      if (!line) {
        continue;
      }

      if (line.startsWith(":")) {
        frames.push({ kind: "comment", text: line.slice(1).trim() });
        continue;
      }

      if (line.startsWith("event:")) {
        eventName = line.slice("event:".length).trim();
        continue;
      }

      if (line.startsWith("data:")) {
        const value = line.slice("data:".length);
        dataLines.push(value.startsWith(" ") ? value.slice(1) : value);
      }
    }

    if (eventName && dataLines.length > 0) {
      frames.push({
        kind: "event",
        event: eventName,
        data: dataLines.join("\n"),
      });
    }

    return frames;
  };

  return {
    push(chunk: string): SseFrame[] {
      buffer += chunk.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
      const frames: SseFrame[] = [];

      let separatorIndex: number;
      while ((separatorIndex = buffer.indexOf("\n\n")) >= 0) {
        const block = buffer.slice(0, separatorIndex);
        buffer = buffer.slice(separatorIndex + 2);
        frames.push(...parseBlock(block));
      }

      return frames;
    },
    flush(): SseFrame[] {
      if (!buffer.trim()) {
        buffer = "";
        return [];
      }

      const remaining = buffer;
      buffer = "";
      return parseBlock(remaining);
    },
  };
}

export function formatSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export function formatSseComment(comment: string): string {
  return `: ${comment}\n\n`;
}
