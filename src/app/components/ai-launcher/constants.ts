import type { PanelState, ProviderLink } from "./types";

const DEFAULT_PUBLIC_SITE_ORIGIN = "https://kaspa.org";
const PUBLIC_SITE_ORIGIN =
  process.env.NEXT_PUBLIC_PUBLIC_SITE_ORIGIN ?? DEFAULT_PUBLIC_SITE_ORIGIN;

export const ASK_API_PATH = "/api/ask";
export const AI_KNOWLEDGE_DOCUMENT_URL = `${PUBLIC_SITE_ORIGIN}/llms.txt`;
export const PANEL_TRANSITION_MS = 500;
export const LOADING_MESSAGE_ROTATE_MS = 1400;

export const LOADING_MESSAGE_KEYS = [
  "atomicArc",
  "ibd",
  "ftr",
  "kip",
  "template",
  "commitment",
  "blueSet",
  "mergeDepth",
  "silverscript",
  "covenantId",
  "covenantState",
  "orphans",
  "mempool",
  "fees",
  "covenants",
  "blocks",
  "pruning",
  "dagLayer",
  "stack",
  "bps",
  "blueWork",
  "l2",
  "vprogBatch",
  "schnorr",
  "virtualState",
  "utxoSet",
  "anticone",
  "transactions",
  "utxo",
  "vprogs",
  "crescendo",
] as const;

export const SUGGESTED_QUESTION_KEYS = [
  "kaspaPurpose",
  "liveHashrate",
  "blockTimes",
  "premine",
] as const;

export type SuggestedQuestionKey =
  | "kaspaPurpose"
  | "liveHashrate"
  | "blockTimes"
  | "decentralization"
  | "premine"
  | "ghostdag"
  | "dagknight"
  | "hodlWallet"
  | "hodlBackup"
  | "hodlFees"
  | "buildStart"
  | "buildCovenants"
  | "buildSdk"
  | "buildNode";

const PAGE_SUGGESTION_KEYS: Record<string, readonly SuggestedQuestionKey[]> = {
  home: ["kaspaPurpose", "liveHashrate", "blockTimes", "premine"],
  lore: ["kaspaPurpose", "decentralization", "ghostdag", "dagknight"],
  hodl: ["hodlWallet", "hodlBackup", "hodlFees", "premine"],
  build: ["buildStart", "buildCovenants", "buildSdk", "buildNode"],
  next: ["dagknight", "buildCovenants", "kaspaPurpose", "liveHashrate"],
};

export function getSuggestedQuestionKeys(
  pathname: string | null | undefined,
): readonly SuggestedQuestionKey[] {
  const normalized = (pathname ?? "/").split(/[?#]/)[0].replace(/\/+$/, "");

  if (normalized === "/lore" || normalized.startsWith("/lore/")) {
    return PAGE_SUGGESTION_KEYS.lore;
  }

  if (normalized === "/hodl" || normalized.startsWith("/hodl/")) {
    return PAGE_SUGGESTION_KEYS.hodl;
  }

  if (normalized === "/build" || normalized.startsWith("/build/")) {
    return PAGE_SUGGESTION_KEYS.build;
  }

  if (normalized === "/next" || normalized.startsWith("/next/")) {
    return PAGE_SUGGESTION_KEYS.next;
  }

  return PAGE_SUGGESTION_KEYS.home;
}

type AiProviderLabels = {
  chatgpt: string;
  claude: string;
  grok: string;
};

export function createAiProviderLinks(
  prompt: string,
  labels: AiProviderLabels,
): readonly ProviderLink[] {
  const encodedPrompt = encodeURIComponent(prompt);

  return [
    {
      label: labels.chatgpt,
      href: `https://chatgpt.com/?q=${encodedPrompt}`,
    },
    {
      label: labels.claude,
      href: `https://claude.ai/new?q=${encodedPrompt}`,
    },
    {
      label: labels.grok,
      href: `https://grok.com/?q=${encodedPrompt}`,
    },
  ];
}

export function getPanelHeight(panelState: PanelState): string {
  if (panelState === "full") {
    return "var(--panel-full)";
  }

  if (panelState === "mid") {
    return "var(--panel-mid)";
  }

  return "0px";
}
