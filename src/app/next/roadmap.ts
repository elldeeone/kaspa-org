// Roadmap data for /next.
//
// Sourcing rule: every item must trace to a core-developer primary source
// (their own posts, kaspanet repositories, KIPs/KCCs, papers they authored).
// Third-party explainers are not sources. Attribute targets to the people
// proposing them. A post’s byline alone does not establish who set a target.
// A target for a fork is not a schedule for each feature.

export const topics = ["pqai", "dagknight", "vprogs"] as const;
export type Topic = (typeof topics)[number];
export type RoadmapSource = { label: string; href: string };

export const ORI_PQAI: RoadmapSource = {
  label: "PQAI roadmap by Ori Newman, Dec 13, 2026",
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

export const topicSources = {
  dagknight: [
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
  vprogs: [
    {
      label: "Sompolinsky and Sutton, vProgs design",
      href: "https://research.kas.pa/t/concrete-proposal-for-a-synchronously-composable-verifiable-programs-architecture/387",
    },
    { label: "vProgs on GitHub", href: "https://github.com/kaspanet/vprogs" },
    YONATAN_FEB_2026,
  ],
} satisfies Record<Exclude<Topic, "pqai">, RoadmapSource[]>;

export const groups = {
  fork: ["pqSignatures", "quhash", "starkOpcodes"],
  wallets: ["kaa", "hardwareWallets", "migration"],
  consensus: ["bps100", "netsplit"],
  history: ["toccata", "silverscript", "kcc20", "rustyKaspa21", "crescendo"],
} as const;
export type RoadmapItemId = (typeof groups)[keyof typeof groups][number];

// Editorial stages describe the evidence for a task, not a completion percentage.
// Past releases already have dates or a final status in the history disclosure.
export const stages = ["research", "planning", "development", "live"] as const;
type TaskId = Exclude<RoadmapItemId, (typeof groups.history)[number]>;
export const taskStages = {
  pqSignatures: "development",
  quhash: "planning",
  starkOpcodes: "development",
  kaa: "development",
  hardwareWallets: "planning",
  migration: "research",
  bps100: "research",
  netsplit: "research",
} satisfies Record<TaskId, (typeof stages)[number]>;

export function isTask(id: RoadmapItemId): id is TaskId {
  return id in taskStages;
}

export const itemSources = {
  pqSignatures: [ORI_PQAI, TESTNET_SIGNATURES],
  quhash: [
    ORI_PQAI,
    { label: "QuHash paper", href: "https://arxiv.org/abs/2612.16808" },
  ],
  starkOpcodes: [
    ORI_PQAI,
    {
      label: "Stwo opcodes PR #1195",
      href: "https://github.com/kaspanet/rusty-kaspa/pull/1195",
    },
  ],
  kaa: [
    ORI_PQAI,
    { label: "KAA on GitHub", href: "https://github.com/hmoog/kaa" },
  ],
  hardwareWallets: [ORI_PQAI],
  migration: [
    ORI_PQAI,
    {
      label: "Signature lifting paper",
      href: "https://arxiv.org/abs/2303.06754",
    },
  ],
  bps100: [YONATAN_FEB_2026],
  netsplit: [YONATAN_FEB_2026],
  toccata: [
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
  silverscript: [
    {
      label: "Silverscript compiler",
      href: "https://github.com/kaspanet/silverscript",
    },
    {
      label: "Silverscript releases",
      href: "https://github.com/kaspanet/silverscript/releases",
    },
  ],
  kcc20: [
    {
      label: "KCC conventions",
      href: "https://github.com/kaspanet/kccs",
    },
    {
      label: "KCC-20",
      href: "https://github.com/kaspanet/kccs/blob/main/kcc-0020.md",
    },
  ],
  rustyKaspa21: [
    {
      label: "Rusty Kaspa v2.1.0",
      href: "https://github.com/kaspanet/rusty-kaspa/releases/tag/v2.1.0",
    },
  ],
  crescendo: [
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
} satisfies Record<RoadmapItemId, RoadmapSource[]>;
