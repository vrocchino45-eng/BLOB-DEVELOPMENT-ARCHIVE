# DEV-01 · Development execution efficiency

**Mode and purpose.** Audit and convergence for one bounded Director checkpoint. Preserve the established Build Strategy, protected originals, architecture decisions, recovery archives, tests, limits and release gates. Deletion and disable targets are workflow candidates only. No production owner, control, timing, visual or feel changes. The qualitative target is the same playable behavior and the same required evidence with fewer repeated administrative operations.

[Canonical Build Strategy](../parallel-v0.1/references/BUILD_STRATEGY_REFERENCE.md) · [Accepted MF-03 prior report](../w15-mf03/DIRECTOR-REPORT.md)

## Existing infrastructure and duplication

| Area | Owner/evidence at accepted checkpoint | Finding |
| --- | --- | --- |
| Pass format and intent | Build Strategy §3 and §14, with §9 acceptance and §10 regression | The Director order repeats several fields for safety. Keep contextual overrides and required fields. Use the work-order schema as a structural reference to the original authority. |
| Authorization and separation | WC01 authorization, publication and inspection documents | Repeated original checkout read, hashes, interpretation of release boundaries and one-purpose clone setup can use a single immutable receipt within one checkpoint. Director/inspector decisions stay explicit. |
| Current status and source precedence | MF-02/MF-03 dependency registers; registered AR-05 sources and amendments | Candidate IDs and exact source pins recur across reports. One versioned discovery index plus pinned original files reduces per-lane retrieval. A new answer still requires the relevant owner's source. |
| CI and regression | Connection 62 validator and existing Actions runner; CI10 deterministic and Chromium candidate workflows and separate hosted evidence | Reuse exact runner commands, platform limits, failure signatures and artifact formats. Maintain archived and absent gates as explicit dispositions. Candidate CI10 workflows have their own ref and scope. Adding a default workflow or replacing them is outside DEV-01. |
| Native test infrastructure | Existing package scripts, Node tests, frozen v18 fixtures, MF-02 admitted dry harness and scoped MF-03 diagnostic | Keep fixture lineage, authored bounds, native scheduler and independent outputs. Start new investigative arms from matched admitted inputs. Avoid recreating or replaying completed arms simply to reprint a result. |
| Evidence publication | Existing source-overlay verifier, MF-02/MF-03 staged blob checks, exact remote ref and fresh readback receipts | Separate raw capture, lightweight summary, local bundle, forecast, uploaded file and fresh proof status. Previous readback can establish exact bytes for invariant dependency claims. Fresh readback remains mandatory for a new publication. Treat archived raw logs as one source, linked by hashes. |

[WC01 authorization](../../construction/WC01/operations/AUTHORIZATION_MATRIX.md) · [WC01 publication procedure](../../construction/WC01/operations/BASELINE_PUBLICATION.md) · [Connection 62 workflow](../../../.github/workflows/blob-connection62.yml) · [CI10 tooling manifest](../../../EVIDENCE/director/wave-15/v1/CI10-tooling-manifest.json)

## Keep, consolidate and quarantine

| Disposition | Item and release rule |
| --- | --- |
| **Keep** | Original Build Strategy and authorities, each prior decision, raw evidence, historical exception, exact candidate patch and archive, CI workflows, locked qualification gates, human and hardware evidence boundaries. |
| **Consolidate prospectively** | One coordinator source packet, common before/after ref and scope verdict, dependency graph, per-workstream raw/evidence index, one branch and final receipt. Retain prior copies and history. |
| **Consolidate after a pilot** | Local verification scripts that loop one Git subprocess per file. Adopt a checked batched read and one report inventory. Reuse WC01 overlay verification for dirty source admissions rather than adding a second overlay system. Keep existing platform runners for actual tests. |
| **Quarantine from automated decisions** | Loose temp scripts and unsourced summaries, generated outputs, duplicate raw captures, exploratory observations and missing prerequisites. Retain evidence. Do not let a file glob or proposed text silently add or waive authority. |
| **Delete or disable** | None in DEV-01. On adoption, stop creating duplicate instructions and scratch-script copies after equivalence review. No historical removal. |

## Proposed infrastructure and execution lanes

1. Start from [the compact AGENTS.md proposal](AGENTS-PROPOSAL.md) and [current-state v1](CURRENT-STATE.v1.json). Keep entry and dependency metadata small. Read only relevant canonical sections, original reports, fixtures and actual owner code. The proposal stays out of the repository root pending approval.
2. Validate [the work-order schema](WORK-ORDER.schema.v1.json) and review each execution lane against the Director's actual scope. It covers all required pass fields, owner, source, baseline, gates, actions, locks, authority decisions, evidence and stop conditions. The [sample DEV-02 order](DEV-02-PROPOSED-ORDER.json) is proposed. Schema/example syntax, required fields and mode were checked. A full Draft 2020-12 validation was unavailable in the current Python environment and remains a pilot gate.
3. Produce one shared preflight with immutable ref set, exact HEAD/tree, filesystem index and status fingerprints, source/receipt fingerprints, scoped paths, candidate base, fixture (including clock/calibration), runtime/tool versions and known exceptions. Only the coordinator admits the publication branch. Recheck the live original and remote before and after any authorized write. Attach each lane to the same pinned receipt and list only additional sources for that order. Exercise negative controls before claiming proof. A tool output describes the checked identity, not authority in isolation.
4. Derive the changed paths and operation type from Git and known untracked scope. Select tier coverage using the [dependency rule proposal](REGRESSION-RULES.v1.json). Unknown paths, shared driver coupling and missing evidence trigger review rather than empty test success. A selected check remains planned until executed on exact inputs. Record status separately as fresh pass/fail, carried forward, not-run, blocked, or expected baseline exception.
5. Run existing runners on approved scopes. Use local Node for proven deterministic cases, CI10 or exact historical hosted environment when required, and native browser or human evidence for real-time/controller/performance outcomes. Output a raw run record with command, input hashes, environment, timings, return code, counts and warnings. Store binary traces once with checksum and classification. Keep earlier failed tests and setup logs separately.
6. Produce deterministic per-order summaries from the receipt fields and raw outcomes. Validate schema, links, candidate diff, branch ancestry, bytes and public disclosure before a normal authorized push only to the exact new destination. Freshly fetch the exact publication and compare every new blob against the candidate manifest. Attach the resulting receipt and preserve all other refs and archives. This stage remains an explicit coordinator action.
7. Keep one Coordinator and up to three lanes. Engineering owns MF/E/B validation and proposals, Architecture owns A/F/G, Qualification owns C/PF. During this pass the coordinator ran the isolated MF-04 harness in support of the Engineering lane. Each workstream keeps its ID and result. Checkpoint each finished order immediately. On agent interruptions resume only unfinished work from exact receipts.

The [read-only workflow prototype](tools/workflow_preflight.py) isolates ref snapshot, comparison, scope, deterministic selection and evidence hashing, without running arbitrary receipt commands or mutating Git. It passed seven tooling tests. Actual integration with canonical runners, portable Python validation and publication inspection remain pilot scope.

## Regression tiers

| Tier | Required execution |
| --- | --- |
| Focused | Per-order acceptance, fail-closed ref/scope proof, native changed-dependency and locked-adjacent checks as specified. A docs-only lane uses applicable documentation/evidence checks. Prior exact records can support unchanged observations with their original platform and status. |
| Candidate | Focused obligations plus required cross-owner, parity, build, negative, and candidate-specific gates. Run any Director-named witness even if no filename rule selects it. |
| Integration | All applicable approved qualification gates on the reconstructed integrated candidate, including broader suites and actual cross-owner witnesses. Selection can add scope. |
| Release | Full applicable release and integration qualification, exact fixture/hardware/controller gates when required, build, provenance, authorized promotion and fresh publication verification. Previous candidate results remain provenance. |

The scope and interpretation of existing known exception classes continue unchanged. Carried-forward evidence requires exact dependency, fixture, platform, authority, coverage and result identity. Its original result appears in the audit record and does not satisfy a requirement to execute a fresh gate.

## Measured efficiency and pilot targets

A matched comparison verified 12 exact prior Git blobs and preserved every byte. Individual reads took **8,053.74 ms** across 12 Git processes. One batched read took **509.12 ms**, a 91.7% reduction in process launches and a 93.7% elapsed reduction for this one local sample. The compact entry is 210 whitespace-counted words versus 2,508 in the complete Build Strategy, a 91.6% reduction in entry volume before dependency-specific reading. This is not measured token usage, a network/qualification speedup, or a substitute for reading applicable originals. Three consolidated lanes retained all workstream identities. [Measurement record](EFFICIENCY-MEASUREMENTS.json)

For a DEV-02 pilot run three comparable legacy/shared samples with the same exact work-order coverage. Measure median local preflight and Git process count, source bytes/read requests by role, deduplicated hash coverage, time to first valid test, handoff rework, test runtime versus administrative time, archive size and new/blocked/fresh verdict counts. Where the platform reports tokens, record input/cache/output separately without publishing private prompts. Proposed pilot targets are ≥50% fewer administrative Git subprocesses, ≥25% lower median preflight time, and zero missing accepted evidence or missed mandatory tests in the negative fixture. Keep hardware, network and qualification timing as independent measurements. A missed required gate or unexplained difference blocks adoption.

**Next release scope.** Validate the [proposed DEV-02 implementation order](DEV-02-PROPOSED-ORDER.json) and run one matched pilot using existing runner integration points. Require demonstrated parity before root AGENTS.md installation, new shared operational tooling location or any CI wiring.
