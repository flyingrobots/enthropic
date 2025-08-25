# ADR: Forge-12 Polyvariant Hybrid

- **Context:** 12 implementations compete under a shared interface; we cherry-pick the fastest correct ideas.
- **Decision:** Start with size-based router. Thresholds/picks updated by A.P.E.S.H.I.T synth step.
- **Alternatives:** One-size-fits-all; runtime autotune.
- **Tradeoffs:** Slight complexity in routing; reproducibility handled via out/* provenance files.
- **Consequences:** Re-run benches when code or environment changes.
