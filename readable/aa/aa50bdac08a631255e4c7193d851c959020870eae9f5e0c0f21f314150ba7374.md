# B03 · Isolated metabolic accounting implementation

**Disposition.** Offline accounting passes all 20 cases in the published B02 specification and three supplemental checks. Native metabolism remains unqualified. The simulation settles synthetic, in-memory accounting cases and imports only Node built-ins plus the exact B02 JSON.

## Authority and execution scope

| Build Strategy field | B03 decision |
| --- | --- |
| Mode and purpose | Isolated deterministic test implementation for one admitted fixture item and its custody, lineage, constituent and permit accounts. |
| Allowed paths | `docs/planning/w15-mf03/B03/` in the independent `work/w15-mf03-b03` branch. |
| Pinned source | Accepted parent `a25efe0a28976b8d3709da36352349a00916f0a0`. B02 JSON SHA-256 `bc4f40c0fe93d836e7fc825c5641dd6cfa167e00d0bea380073ad84b753862f1`, verified at runner startup. |
| Locked systems | IN05 `1d4e4c649723a10288dc18accd99a60cbaeb9d5a`, existing production chemistry, absorb, reserve, growth, material custody, Silt Q8, Flow E*, Host receipts, progression and all history. |
| Delete or disable | None. Endpoint and permit identities are local fixture semantics. |
| Visual and feel target | Preserve all gameplay presentation and input. Future design should make the current custody and refused, refined, accepted or quarantined state legible. |
| Acceptance and regression | Whole transfers, exact integer conservation, one current owner, one receipt per commit and no business-state writes on rejection or retry. Tracked source parity is checked with Git. Native gameplay behavior is outside the runner. |

[Accepted B02 test specification](../../w15-mf02/B02/ACCOUNTING-TEST-SPEC.json) · [Build Strategy](../../parallel-v0.1/references/BUILD_STRATEGY_REFERENCE.md)

## Observed results

| Campaign | Counted final inventory | Permit balance | Commits and receipts |
| --- | --- | --- | --- |
| Refine | Silt `product@g0 [6,2]`. Recovery `recovered@g0 [1,1]`. Quarantine `remainder@g0 [1,1]`. `feed@g4` and `residue@g0` retired. | 0 available, 4 spent | 5 each |
| Intact bypass | Silt original `feed@g4 [8,4]` with the original form token. | 4 available, 0 spent | 3 each |
| Explicit cancellation | Original `feed@g4 [8,4]` returned to source. | 4 available, 0 spent | 2 each |

Split and recovery use the exact synthetic input, child vectors and unchanged costs of three and one permits. Both output endpoints must admit their entire allocations before a split or recovery can commit. Child identities and their lineage attest to the same accepted action and parent generation. Retired parents remain in diagnosis history outside live inventory. Each commit repeats the exact `[8,4]` live total and closes the permit account. An alternate two-permit stock is used only in the existing insufficient-budget case.

The 17 specified cases covered receipt-only forgery, reusing stale or copied roles, wrong Host/cell/epoch, capacity and budget, wrong recipient, out-of-order delivery, cancelling a retired parent, interruption before commit, competing preparations and replay in the same or a renewed mount. Changed intent reusing a committed operation key rejected without receiving its old receipt. Exact current-scope retry returned the original receipt and preserved the business snapshot. The runner rechecks mounted recipient and custodian version at settlement. The three additional checks covered remount between prepare and commit, repeatable child identities across reset, and absence of an authorized quarantine return path.

[Raw TAP output](RESULTS.tap) · [Raw scenario snapshots and verdicts](ACCOUNTING-EVIDENCE.json) · [Byte and source manifest](MANIFEST.json)

## Proposed native interface requirements

- A calibrated admission witness must identify the material, constituent units, form, finite quantity, generation and current owner. The existing chemistry recipe writer remains responsible for its existing outputs. Its deltas cannot attest to a material handoff.
- One approved settlement owner would need atomic comparison of source custody and independently authorized recipient acceptance, with Host, cell, role, mount, exact identity and current version observed in the same transaction. Native chemical, material, progression and receipt owners retain the state they already write. No owner has been admitted for a new transform or cross-regional custody write.
- An approved transform must define a calibrated conversion and output forms. The settlement must retire the original generation from counted stock, assign deterministic child identity, and publish the versioned receipt once. Recovery and quarantine need capacity and release policies. A stale, refused or interrupted action preserves all accounts at their prior commit.
- Navigation, grip, attachment, conduction, and Host history are separate witnesses. None grants custody, spending authority or delivery acceptance by itself. The fixture's permits are dimensionless test quantities and carry no conversion to reserve, energy, pressure or material.

Next release scope is an ownership and calibration audit of one existing intake and one recipient, with independent admission-read evidence and a fixture-only integration specification. Runtime admission, UI and gameplay implementations need a separate Director decision.

## Reproduction

Run `node --test --test-reporter=tap docs/planning/w15-mf03/B03/test-offline-accounting.mjs` from the repository root using Node `v24.14.0`. Set `BLOB_B03_ACCOUNTING_EVIDENCE` to a separate output path to regenerate the deterministic snapshot bundle. TAP contains per-test wall durations, so later reruns can produce different TAP bytes with the same verdicts. This work order executed the isolated qualification only.
