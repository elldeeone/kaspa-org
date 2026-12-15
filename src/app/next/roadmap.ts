// Roadmap data for /next.
//
// Sourcing rule: every item must trace to a core-developer primary source
// (their own posts, kaspanet repositories, KIPs/KCCs, papers they authored).
// Third-party explainers are not sources. A `target` only appears when a core
// developer has stated one, and it names who stated it.

export const ROADMAP_CHECKED_ON = "2026-12-16";

export const stageOrder = [
  "research",
  "planning",
  "development",
  "live",
] as const;
export type RoadmapStage = (typeof stageOrder)[number];

// Display order of the stage sections on the page: closest-to-shipping work
// first, shipped work last.
export const sectionOrder: readonly RoadmapStage[] = [
  "development",
  "planning",
  "research",
  "live",
];

export type RoadmapSource = { label: string; href: string };

export type RoadmapItemId =
  | "pqSignatures"
  | "starkOpcodes"
  | "quhash"
  | "kaa"
  | "hardwareWallets"
  | "dagknight"
  | "vprogs"
  | "migration"
  | "bps100"
  | "netsplit"
  | "toccata"
  | "silverscript"
  | "kcc20"
  | "rustyKaspa21"
  | "crescendo";

export type RoadmapItem = {
  id: RoadmapItemId;
  stage: RoadmapStage;
  /** Part of the proposed PQAI hard fork (Ori Newman, Dec 13, 2026). */
  pqai?: boolean;
  /** Who stated the target, when the item's `target` message is a dated target. */
  targetBy?: string;
  hasTarget?: boolean;
  hasDate?: boolean;
  hasNote?: boolean;
  sources: readonly RoadmapSource[];
};

const ORI_PQAI: RoadmapSource = {
  label: "Ori Newman, Dec 13, 2026",
  href: "https://someone235.medium.com/kaspas-roadmap-to-the-pqai-era-f8a2560c194e",
};
const YONATAN_FEB_2026: RoadmapSource = {
  label: "Yonatan Sompolinsky, Feb 16, 2026",
  href: "https://hashdag.medium.com/in-which-it-was-never-my-choice-to-hold-the-fire-we-found-937314149402",
};

export const roadmapItems: readonly RoadmapItem[] = [
  // ── Development ──
  {
    id: "pqSignatures",
    stage: "development",
    pqai: true,
    sources: [
      ORI_PQAI,
      {
        label: "rusty-kaspa #1199 (testnet 14)",
        href: "https://github.com/kaspanet/rusty-kaspa/pull/1199",
      },
    ],
  },
  {
    id: "starkOpcodes",
    stage: "development",
    pqai: true,
    sources: [
      ORI_PQAI,
      {
        label: "rusty-kaspa #1195",
        href: "https://github.com/kaspanet/rusty-kaspa/pull/1195",
      },
    ],
  },
  {
    id: "kaa",
    stage: "development",
    sources: [
      ORI_PQAI,
      { label: "KAA on GitHub", href: "https://github.com/hmoog/kaa" },
    ],
  },
  {
    id: "dagknight",
    stage: "development",
    hasTarget: true,
    sources: [
      {
        label: "KIP-2",
        href: "https://github.com/kaspanet/kips/blob/master/kip-0002.md",
      },
      {
        label: "dagknight branch",
        href: "https://github.com/kaspanet/rusty-kaspa/tree/dagknight",
      },
      YONATAN_FEB_2026,
    ],
  },
  {
    id: "vprogs",
    stage: "development",
    hasTarget: true,
    sources: [
      { label: "vprogs on GitHub", href: "https://github.com/kaspanet/vprogs" },
      YONATAN_FEB_2026,
    ],
  },
  // ── Planning ──
  {
    id: "quhash",
    stage: "planning",
    pqai: true,
    sources: [
      ORI_PQAI,
      { label: "QuHash paper", href: "https://arxiv.org/abs/2612.16808" },
    ],
  },
  {
    id: "hardwareWallets",
    stage: "planning",
    sources: [ORI_PQAI],
  },
  // ── Research ──
  {
    id: "bps100",
    stage: "research",
    hasTarget: true,
    targetBy: "Yonatan Sompolinsky",
    sources: [YONATAN_FEB_2026],
  },
  {
    id: "netsplit",
    stage: "research",
    hasTarget: true,
    targetBy: "Yonatan Sompolinsky",
    sources: [YONATAN_FEB_2026],
  },
  {
    id: "migration",
    stage: "research",
    sources: [
      ORI_PQAI,
      {
        label: "Signature lifting paper",
        href: "https://arxiv.org/abs/2303.06754",
      },
    ],
  },
  // ── Live ──
  {
    id: "toccata",
    stage: "live",
    hasDate: true,
    hasNote: true,
    sources: [
      {
        label: "Rusty Kaspa v2.0.0",
        href: "https://github.com/kaspanet/rusty-kaspa/releases/tag/v2.0.0",
      },
      {
        label: "rusty-kaspa #1196",
        href: "https://github.com/kaspanet/rusty-kaspa/pull/1196",
      },
    ],
  },
  {
    id: "silverscript",
    stage: "live",
    hasDate: true,
    sources: [
      {
        label: "SilverScript releases",
        href: "https://github.com/kaspanet/silverscript/releases",
      },
    ],
  },
  {
    id: "kcc20",
    stage: "live",
    hasDate: true,
    sources: [
      {
        label: "KCC-20",
        href: "https://github.com/kaspanet/kccs/blob/master/kcc-0020.md",
      },
    ],
  },
  {
    id: "rustyKaspa21",
    stage: "live",
    hasDate: true,
    sources: [
      {
        label: "Rusty Kaspa v2.1.0",
        href: "https://github.com/kaspanet/rusty-kaspa/releases/tag/v2.1.0",
      },
    ],
  },
  {
    id: "crescendo",
    stage: "live",
    hasDate: true,
    sources: [
      {
        label: "KIP-14",
        href: "https://github.com/kaspanet/kips/blob/master/kip-0014.md",
      },
    ],
  },
];

export const pqaiSources: readonly RoadmapSource[] = [
  ORI_PQAI,
  {
    label: "pq-activation branch (testnet 14)",
    href: "https://github.com/kaspanet/rusty-kaspa/tree/pq-activation",
  },
];

export const followLinks = [
  { id: "telegram", href: "https://t.me/kasparnd" },
  { id: "research", href: "https://research.kas.pa/" },
  { id: "kips", href: "https://github.com/kaspanet/kips" },
  { id: "kccs", href: "https://github.com/kaspanet/kccs" },
  { id: "releases", href: "https://github.com/kaspanet/rusty-kaspa/releases" },
] as const;

export const SITE_REPO_URL = "https://github.com/kaspamedia/kaspa-org";

export function itemsInStage(stage: RoadmapStage): RoadmapItem[] {
  return roadmapItems.filter((item) => item.stage === stage);
}
