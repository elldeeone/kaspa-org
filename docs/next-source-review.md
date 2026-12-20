# NEXT source review

Reviewed December 16, 2026. Covers the English page, its metadata, the four stage descriptions, the PQAI feature, all 15 entries, link labels and the closing invitation. At the time of the review, the other locales reused this English copy with localized image descriptions.

## December 20 translation update

All nine non-English catalogs now include localized NEXT content, update history, source labels and metadata. The shared validator checks NEXT like other pages. Only the page brand, protocol names and release identifier stay identical across languages.

## December 17 layout update

NEXT now groups the work by topic. PQAI separates proposed consensus changes from wallet and migration work. DAGKnight separates implementation from further research. vProgs is labeled “Future direction.” The language about existing addresses describes compatibility under the proposal. Earlier releases are available in a disclosure below the roadmap. The review below records the December 16 version.

## December 17 attribution review

[The DAGKnight proposal](https://github.com/kaspanet/kips/blob/master/kip-0002.md) and [the vProgs design](https://research.kas.pa/t/concrete-proposal-for-a-synchronously-composable-verifiable-programs-architecture/387) credit both Yonatan Sompolinsky and Michael Sutton. The [February essay](https://hashdag.medium.com/in-which-it-was-never-my-choice-to-hold-the-fire-we-found-937314149402) describes the block interval targets and the rollup approach. NEXT dates those plans and credits the authors in the source links. The question about local payments during a split remains open.

## How to read the December 16 page

LORE starts with what Kaspa does on mainnet, then explains the mechanism and its consequence. NEXT follows that pattern. It separates a user's experience, such as keeping a receiving address, from the underlying change, such as rotating a signing key. LORE supplies the voice. The linked authors and implementations supply the evidence.

The four stages are editorial judgments. Research covers open questions. Planning covers published designs and proposed integrations. Development requires evidence of code, including prototypes. Live covers activated rules, released software and final conventions. A final convention carries no implication of universal adoption. The meters show categories, never a percentage complete.

## The featured proposal

The [PQAI roadmap, December 13](https://someone235.medium.com/kaspas-roadmap-to-the-pqai-era-f8a2560c194e) describes work by a group of contributors. End of January 2027 is their target for the proposed fork. The community still decides whether to adopt the rules. Removed the check marks, the unconditional “Up next” label and the repeated date on individual features. Neither that post nor [Sompolinsky's February essay](https://hashdag.medium.com/in-which-it-was-never-my-choice-to-hold-the-fire-we-found-937314149402) establishes a settled order for PQAI and DAGKnight.

- **Security.** Moving entirely to hashes is a longer-term aim. The proposed fork would retain existing signature schemes. Newman explicitly distinguishes a change in confidence about future classical attacks from an actual break of Schnorr or ECDSA. The [joint statement he cites](https://openai.com/index/joint-statement-recent-advances-cryptography/) provides context for his concern.
- **Size and capacity.** The comparison is one Schnorr P2PK input and two outputs versus an optimized native WOTS+C transaction. The 1–2 kB figure cannot be generalized to SPHINCS+ or every hash-based payment. The contributors estimate throughput of 800–1,800 transactions per second. There is no benchmark in the cited post.
- **Scope.** Signatures, the UTXO commitment and Stwo verification appear in the January section. Account abstraction, hardware support and possible future migration have their own scope. The secondary button now goes to the signature implementation proposed for Testnet 14. The old branch link only established activation parameters.

## Development

1. **Hash-based signatures.** [PR #1199](https://github.com/kaspanet/rusty-kaspa/pull/1199) is open against the pq branch. It implements OpSphincsPlus for SLH-DSA-SHA2-128s and OpSigHash. This does not demonstrate a running public deployment or native WOTS+C. Kept Newman's distinction between reusable SPHINCS+ keys and smaller one-time WOTS+C signatures.
2. **Stwo.** [PR #1195](https://github.com/kaspanet/rusty-kaspa/pull/1195/files) contains field arithmetic, BLAKE2s, OpHashChain and a Stwo proof test. These are primitives for a verifier in script. The code goes beyond a concept, but the open PR establishes neither activation nor a remedy for existing RISC Zero covenants.
3. **Account abstraction.** The [KAA authors](https://github.com/hmoog/kaa) say their code is unaudited, local and unsuitable for real funds. The [one-time example](https://github.com/hmoog/kaa/tree/main/examples/sigscheme/ots) changes the key for the whole account. KAA can accommodate different controllers. The proposed WOTS+C variant is one approach, not a requirement of KAA.
4. **DAGKnight.** [KIP-2](https://github.com/kaspanet/kips/blob/master/kip-0002.md) remains proposed. The [paper](https://eprint.iacr.org/2022/1494) puts a delay bound at the client. An honest mining majority conveys the threshold without suggesting an unconditional guarantee. The [implementation branch](https://github.com/kaspanet/rusty-kaspa/tree/dagknight) and [December work](https://github.com/kaspanet/rusty-kaspa/pull/1200) show continuing development. The February essay's end-of-Q3 2026 target has passed. No replacement date was established. Its 25–40 ms range concerns block intervals, not confirmation times.
5. **vProgs.** In [Sompolinsky and Sutton's design](https://research.kas.pa/t/concrete-proposal-for-a-synchronously-composable-verifiable-programs-architecture/387), a transaction can touch multiple programs while each retains control of its own state. The [Rust repository](https://github.com/kaspanet/vprogs) calls itself a prototype. The rollup and later L1 integration are the February design path, with no confirmed deployment date.

## Planning

6. **QuHash.** The [paper](https://arxiv.org/abs/2612.16808) bounds hash evaluations per update. That bound says nothing about constant storage or constant time to check the entire set. Newman names Michael Sutton as the intended implementer. A published design and an assignment alone do not establish implementation status.
7. **Hardware wallets.** The contributors expect direct support on some devices. Their interim plan for others still uses Schnorr or ECDSA, with key concealment and rotation. Labelling every such device post-quantum would give a false assurance. The roadmap gives no device or vendor support date.

## Research

8. **100 blocks per second.** The February essay targets 10 ms block intervals for a 2027 fork and identifies likely changes to tip selection and node performance. It does not tie this work to the January PQAI proposal.
9. **Network splits.** Footnote 3 of that essay limits the safety claim to transactions confirmed sufficiently before a split. Confirmation during the split is a separate problem. Sompolinsky hoped to develop ideas for local payments toward 2027. Removed the delivery target.
10. **Existing KAS.** A phaseout would need a separate decision. [Sattath and Wyborski](https://arxiv.org/abs/2303.06754) give conditions for signature lifting. The roadmap's seed-based recovery example assumes compatible key derivation. There is no migration deadline or generally available recovery feature in these sources.

## Live

11. **Toccata.** [v2.0.0](https://github.com/kaspanet/rusty-kaspa/releases/tag/v2.0.0) links KIPs 16, 17, 20 and 21. The [block at DAA 474,165,565](https://api.kaspa.org/blocks/13cef6bdbf70296d0da26259193e3461f120e5cd5c649b428415814c5c345931) confirms June 30 UTC. [Sutton's December 11 update](https://medium.com/@michaelsuttonil/what-the-risc-zero-advisory-means-for-kaspas-zk-covenants-e8cb067ea65b) supersedes the earlier Groth16 guidance in the same article. The [merged code](https://github.com/kaspanet/rusty-kaspa/blob/eb30fc43b56c33662c45cd3d1ee69c35fc652690/crypto/txscript/src/opcodes/mod.rs#L758-L772) covers both BN254 Groth16 and native RISC Zero STARK. [PR #1196](https://github.com/kaspanet/rusty-kaspa/pull/1196) removed SDK tooling. Deprecation in source does not deactivate consensus rules or alter an already published release.
12. **Silverscript.** Matched the [compiler's spelling](https://github.com/kaspanet/silverscript). The [release history](https://github.com/kaspanet/silverscript/releases) gives September 9 for v1.0.0 and November 23 for v1.0.2, both in 2026 UTC. Dated the release instead of calling it current indefinitely.
13. **KCC-20.** The [final specification](https://github.com/kaspanet/kccs/blob/main/kcc-0020.md) covers state and transfers, beyond token issuance. The [KCC process](https://github.com/kaspanet/kccs) distinguishes ecosystem conventions from consensus. Final is a status, not a launch date.
14. **Rusty Kaspa v2.1.0.** The [September 22 release](https://github.com/kaspanet/rusty-kaspa/releases/tag/v2.1.0) describes 20 MiB chunks for large initial sync payloads, peer limits and Stratum connection fixes. Avoided an unmeasured general speed claim.
15. **Crescendo.** [KIP-14](https://github.com/kaspanet/kips/blob/master/kip-0014.md) covers the Rust rewrite, block rate, storage and introspection. [KIP-15](https://github.com/kaspanet/kips/blob/master/kip-0015.md) covers transaction ordering. The [v1.0.0 activation score](https://github.com/kaspanet/rusty-kaspa/releases/tag/v1.0.0) and [block one DAA point later](https://api.kaspa.org/blocks/81c99d19589aaa4d0926b2bb11c754a2c82d659588fed6e012be93a0a4233621) support May 5, 2025 UTC.

## Navigation and maintenance

The page title and shared social image description retain the site convention. The search description names the proposal and projects. The footer expands KIPs and KCCs and describes the correction link as a GitHub suggestion because it opens the repository. Recheck the roadmap when PRs merge, a network activates or a contributor revises a target. LORE's closing sequence and its description of proof verification predate the December guidance and merit a separate review.
