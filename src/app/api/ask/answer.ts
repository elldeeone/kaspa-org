const ANCHOR_TAG_PATTERN = /<a\s+([^>]*?)>([\s\S]*?)<\/a>/gi;
const HREF_ATTRIBUTE_PATTERN = /\bhref\s*=\s*(["'])(.*?)\1/i;
const HTML_ENTITY_PATTERN = /&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi;
const SOURCE_HEADING_PATTERN = /^#{1,6}\s*Sources\s*$/im;
const PROTECTED_MARKDOWN_PATTERN =
  /```[\s\S]*?```|`[^`\n]+`|\[[^\]\n]+\]\([^)\n]+\)/g;
const CITATION_MARKER_PATTERN = /(?<!\[)\[(\d+)\](?![(:])/g;

export type KnowledgeLabReference = {
  n: number;
  label: string;
  url: string;
  date?: string;
  date_kind?: string;
  version?: string;
  revision?: string;
};

function isValidCodePoint(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 0x10ffff;
}

function decodeHtmlEntities(value: string): string {
  return value.replace(HTML_ENTITY_PATTERN, (entity, name: string) => {
    const normalized = name.toLowerCase();

    if (normalized.startsWith("#x")) {
      const codePoint = Number.parseInt(normalized.slice(2), 16);
      return isValidCodePoint(codePoint)
        ? String.fromCodePoint(codePoint)
        : entity;
    }

    if (normalized.startsWith("#")) {
      const codePoint = Number.parseInt(normalized.slice(1), 10);
      return isValidCodePoint(codePoint)
        ? String.fromCodePoint(codePoint)
        : entity;
    }

    switch (normalized) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      case "nbsp":
        return " ";
      default:
        return entity;
    }
  });
}

function escapeMarkdownLinkText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]");
}

function formatMarkdownUrl(rawUrl: string): string {
  return rawUrl.replace(/\(/g, "%28").replace(/\)/g, "%29");
}

function formatMarkdownLink(attributes: string, labelHtml: string): string {
  const href = HREF_ATTRIBUTE_PATTERN.exec(attributes)?.[2];
  const label = decodeHtmlEntities(labelHtml.replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

  if (!href || !label) {
    return label;
  }

  try {
    const url = new URL(decodeHtmlEntities(href));
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return label;
    }

    return `[${escapeMarkdownLinkText(label)}](${formatMarkdownUrl(url.toString())})`;
  } catch {
    return label;
  }
}

export function sanitizeReferences(input: unknown): KnowledgeLabReference[] {
  if (!Array.isArray(input)) {
    return [];
  }

  const references: KnowledgeLabReference[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const record = item as Record<string, unknown>;
    const n = record.n;
    const title = record.label ?? record.title;
    const label =
      typeof title === "string" ? title.replace(/\s+/g, " ").trim() : "";
    const rawUrl = typeof record.url === "string" ? record.url.trim() : "";

    if (!Number.isInteger(n) || (n as number) < 1 || !label || !rawUrl) {
      continue;
    }

    let safeUrl: string;
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== "https:") {
        continue;
      }
      safeUrl = parsed.toString();
    } catch {
      continue;
    }

    const ref: KnowledgeLabReference = {
      n: n as number,
      label,
      url: safeUrl,
    };

    if (typeof record.date === "string" && record.date.trim()) {
      ref.date = record.date.trim();
    }
    if (typeof record.date_kind === "string" && record.date_kind.trim()) {
      ref.date_kind = record.date_kind.trim();
    }
    if (typeof record.version === "string" && record.version.trim()) {
      ref.version = record.version.trim();
    }
    if (typeof record.revision === "string" && record.revision.trim()) {
      ref.revision = record.revision.trim();
    }

    references.push(ref);
  }

  return references;
}

function linkifyCitationsInSegment(
  segment: string,
  refByNumber: Map<number, KnowledgeLabReference>,
): string {
  return segment.replace(CITATION_MARKER_PATTERN, (match, numStr: string) => {
    const n = Number.parseInt(numStr, 10);
    const ref = refByNumber.get(n);
    if (!ref) {
      return match;
    }

    return `[\\[${n}\\]](${formatMarkdownUrl(ref.url)})`;
  });
}

function linkifyCitationMarkers(
  markdown: string,
  references: KnowledgeLabReference[],
): string {
  if (references.length === 0) {
    return markdown;
  }

  const refByNumber = new Map<number, KnowledgeLabReference>();
  for (const ref of references) {
    if (!refByNumber.has(ref.n)) {
      refByNumber.set(ref.n, ref);
    }
  }

  let result = "";
  let lastIndex = 0;

  for (const match of markdown.matchAll(PROTECTED_MARKDOWN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      result += linkifyCitationsInSegment(
        markdown.slice(lastIndex, index),
        refByNumber,
      );
    }
    result += match[0];
    lastIndex = index + match[0].length;
  }

  if (lastIndex < markdown.length) {
    result += linkifyCitationsInSegment(markdown.slice(lastIndex), refByNumber);
  }

  return result;
}

function formatSourcesSection(references: KnowledgeLabReference[]): string {
  if (references.length === 0) {
    return "";
  }

  const grouped: { numbers: number[]; label: string; url: string }[] = [];
  const byUrl = new Map<
    string,
    { numbers: number[]; label: string; url: string }
  >();

  for (const ref of references) {
    const existing = byUrl.get(ref.url);
    if (existing) {
      if (!existing.numbers.includes(ref.n)) {
        existing.numbers.push(ref.n);
      }
      continue;
    }

    const entry = {
      numbers: [ref.n],
      label:
        ref.date && /^\d{4}-\d{2}-\d{2}$/.test(ref.date)
          ? `${ref.label} · ${ref.date}`
          : ref.label,
      url: ref.url,
    };
    byUrl.set(ref.url, entry);
    grouped.push(entry);
  }

  const lines = grouped.map((entry) => {
    const markers = entry.numbers.join(", ");
    return `- [${markers}] [${escapeMarkdownLinkText(entry.label)}](${formatMarkdownUrl(entry.url)})`;
  });

  return `\n\n### Sources\n${lines.join("\n")}`;
}

export function normalizeAskAnswer(
  answer: string,
  references: KnowledgeLabReference[] = [],
): string {
  const normalizedAnchors = answer.replace(
    ANCHOR_TAG_PATTERN,
    (_match, attributes: string, labelHtml: string) =>
      formatMarkdownLink(attributes, labelHtml),
  );

  if (references.length === 0) {
    return normalizedAnchors;
  }

  const withInlineCitations = linkifyCitationMarkers(
    normalizedAnchors,
    references,
  );

  if (SOURCE_HEADING_PATTERN.test(withInlineCitations)) {
    return withInlineCitations;
  }

  return `${withInlineCitations.trimEnd()}${formatSourcesSection(references)}`;
}
