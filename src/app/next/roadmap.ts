// Roadmap data for /next.
//
// Sourcing rule: every item must trace to a core-developer primary source
// (their own posts, kaspanet repositories, KIPs/KCCs, papers they authored).
// Third-party explainers are not sources. Attribute future targets to the contributor
// who proposed them. A target for a fork is not a schedule for each feature.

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
  hasDate?: boolean;
  hasNote?: boolean;
  sources: readonly RoadmapSource[];
};

const ORI_PQAI: RoadmapSource = {
  label: "Ori Newman, Dec 13, 2026",
  href: "https://someone235.medium.com/kaspas-roadmap-to-the-pqai-era-f8a2560c194e",
};
const TESTNET_SIGNATURES: RoadmapSource = {
  label: "Testnet 14 proposal #1199",
  href: "https://github.com/kaspanet/rusty-kaspa/pull/1199",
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
    sources: [ORI_PQAI, TESTNET_SIGNATURES],
  },
  {
    id: "starkOpcodes",
    stage: "development",
    pqai: true,
    sources: [
      ORI_PQAI,
      {
        label: "Stwo opcodes PR #1195",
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
    sources: [
      {
        label: "KIP-2",
        href: "https://github.com/kaspanet/kips/blob/master/kip-0002.md",
      },
      {
        label: "DAGKnight branch",
        href: "https://github.com/kaspanet/rusty-kaspa/tree/dagknight",
      },
      { label: "DAGKnight paper", href: "https://eprint.iacr.org/2022/1494" },
      YONATAN_FEB_2026,
    ],
  },
  {
    id: "vprogs",
    stage: "development",
    sources: [
      {
        label: "Sompolinsky and Sutton, vProgs design",
        href: "https://research.kas.pa/t/concrete-proposal-for-a-synchronously-composable-verifiable-programs-architecture/387",
      },
      { label: "vProgs on GitHub", href: "https://github.com/kaspanet/vprogs" },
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
    sources: [YONATAN_FEB_2026],
  },
  {
    id: "netsplit",
    stage: "research",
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
        label: "Michael Sutton, Dec 11 update",
        href: "https://medium.com/@michaelsuttonil/what-the-risc-zero-advisory-means-for-kaspas-zk-covenants-e8cb067ea65b",
      },
      {
        label: "OpZkPrecompile deprecation",
        href: "https://github.com/kaspanet/rusty-kaspa/blob/eb30fc43b56c33662c45cd3d1ee69c35fc652690/crypto/txscript/src/opcodes/mod.rs#L758-L772",
      },
      {
        label: "ZK SDK removal #1196",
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
        label: "Silverscript compiler",
        href: "https://github.com/kaspanet/silverscript",
      },
      {
        label: "Silverscript releases",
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
        label: "KCC conventions",
        href: "https://github.com/kaspanet/kccs",
      },
      {
        label: "KCC-20",
        href: "https://github.com/kaspanet/kccs/blob/main/kcc-0020.md",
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
        label: "Rusty Kaspa v1.0.0",
        href: "https://github.com/kaspanet/rusty-kaspa/releases/tag/v1.0.0",
      },
      {
        label: "KIP-15",
        href: "https://github.com/kaspanet/kips/blob/master/kip-0015.md",
      },
      {
        label: "KIP-14",
        href: "https://github.com/kaspanet/kips/blob/master/kip-0014.md",
      },
    ],
  },
];

export const pqaiSources: readonly RoadmapSource[] = [
  ORI_PQAI,
  TESTNET_SIGNATURES,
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
