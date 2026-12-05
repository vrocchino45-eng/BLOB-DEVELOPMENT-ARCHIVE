# E04 · Independent mounted output authentication

## Disposition

Design ready for Director review. E03 qualified physical input rejection. Output independence remains unqualified on receiver candidate `98e5f416ec057128fd9ce7cd81277c2bd7f36a58`. Its native output reader depends on live upstream contact even when the receiver body, outlet, conduit, and load remain mounted and unchanged. E04 ran no new trial.

| Build Strategy field | E04 decision |
| --- | --- |
| Mode and purpose | Design. Specify independent authentication for a draw against stored receiver inventory on one isolated Silt fixture. |
| Milestone | Maintain attributable local behavior after upstream interruption with measurable conservation. |
| Scope / inspected | Review `RegionalTerritoryExpansion` input, output, root and offer validation, `SiltShelfFunctionalReceiver`, and exact E03 evidence. |
| Exclusions / locks | Preserve input commissioning, accepted geometry and interlock, both meter owners, original source allowance, capacity, rating, carriers, load, timing, replay/stale and settlement controls. Production integration, generalized attachment, conversion, UI and gameplay are outside scope. |
| Delete or disable | None. Proposed work removes one inappropriate dependency from the output reader on the isolated branch. |
| Visual / feel | Existing visuals and controls. Physical separation should stay distinguishable from upstream interlock interruption. Continued downstream draw should be independently inspectable where contact and inventory permit. |
| Acceptance / regression | Matched positive, negative and parity controls below. |
| Next pass | Approve one mounted-datum verifier candidate and explicit numerical/ownership gates before implementation or launch. |

[Build Strategy](../../parallel-v0.1/references/BUILD_STRATEGY_REFERENCE.md) · [E03 evidence and 49 test results](../../w15-mf03/E03/REPORT.md) · [Exact candidate and input hashes](../../w15-mf03/E03/CANDIDATE.json) · [Raw geometry and settlement trace](../../w15-mf03/E03/NATIVE-CONTROL-TRACE.json.gz)

## Current call path and owner boundary

The exact receiver base has tree `b798553310b5d2fb30d1b53c9b76bf6ae8d24030`. E03 commit `e8d25e8d31fb2246b3e9d6934d8a1cd79b555eb0` added only its test/profile. Use the prior publication and receiver reconstruction receipts for unchanged evidence and blobs.

- `RegionalTerritoryExpansion.commissionNativeFunctionalFixture` gets the active Silt step/scope, reads output geometry, commissions the existing input through `#commissionNativeEnergyFixture`, and creates separate receiver and load owners. Its private functional state retains mount scope, output origin, interlock revision, and exact pending offer identity.
- `readNativeFunctionalOutput` (line 352) checks the regional root and calls `readNativeEnergyContact` for the root origin. Lines 355–377 then check outlet/sink sites and their local curve, endpoint positions, directions, gap, facing, groups and body parentage. `readNativeEnergyContact` also requires physically intact upstream commissioned terminals. `#functionalOutputValid` (line 394) and both draw phases therefore reject independently intact output during physical upstream separation.
- `prepareNativeFunctionalDraw` and `settleNativeFunctionalDraw` (lines 409 and 435) already require the active ordered step, exact offer, unchanged output interlock revision and current receiver/load proposals before settlement. Their direct-path and stale-step restrictions stay. `SiltShelfFunctionalReceiver.prepareInput`, `.prepareDraw`, `.isCurrent`, `.commit`, and `SiltDeepReservoirWitnessLoad.prepare`, `.isCurrent`, `.commit` own capacity, versioned inventory and the sink meter.
- `prepareNativeEnergyInterval` and `settleNativeEnergyInterval` (lines 539 and 601) keep native source/receiver ports, upstream root origin and geometry, input interlock revision, allowance, capacity, coordinate acceptance, source debit and loss. Direct mode depends on both input and output authentication in one transaction. E04 preserves that conjunction through the existing call order and branches. Regulated input storage can accept on its own valid upstream path when output is detached, as witnessed by E03.

[Published v18 receiver patch](../../../../EVIDENCE/director/wave-15/v18/fl-i02/CANDIDATE.patch) · [Published E03 test patch](../../w15-mf03/E03/CANDIDATE.patch)

## Proposed contract

1. Bind a private output datum in the existing world owner when functional commissioning succeeds. Bind the authenticated Silt Host/cell/mount, expansion root object and mounted route parent, expected frame and origin from the actual root world transform, existing receiver and sink site/port IDs, and both commissioned terminal groups, bodies and outlet link. Derive no datum from a caller claim, receipt, or the input path. At commissioning, independently read output geometry and retain existing upstream commissioning as a separate prerequisite. Keep the current commissioning authority.
2. At prepare and settle, require the existing `#nativeFunctionalStep` scope and timing. Re-read the same world-root object and parent. Update its world matrix and verify finite rigid translation-only constraints, unchanged commissioned origin, same outlet/link and terminal identities and parentage, and existing authored coordinates, gap, direction and facing tolerances. Preserve frame semantics. The output witness reads no upstream interlock, allowance or terminal geometry.
3. Keep the current single pending draw offer, datum witness and revision. Settle only for the same offer and ordered step after fresh output validation, same commissioned membership and unchanged interlock revision. Revalidate both owner versions before existing commit calls. Consume failed or stale pending offers through the current path. Mount exit/remount, root replacement, outlet removal and moved datum invalidate authentication. A continuous-topology claim for detach-and-restore between samples requires separate mutation-epoch evidence. These checks establish validity at both sampled boundaries.
4. Limit delivery to authenticated stored inventory and existing allowed modes. Unavailable source, exhausted allowance, upstream separation and upstream interlock must never refresh a meter or silently reroute source delivery. Failed checks leave settled business balances unchanged. Preserve once-only rejection and attempt semantics when a rejected action consumes its step identity.

`RegionalTerritoryExpansion` retains validation ownership. Inventory and sink accounting stay in the two existing meter owners. Prefer an output-local helper and private datum. Expanding lifecycle publication or touching a second runtime owner requires further authorization.

## Matched acceptance plan

Reuse pinned E03 controls, calibrated ports, 0.050 Lw physical separation, and 8 × 0.0125 Ts observations. Freeze initial stock, demand, zero downstream loss, identities and coordinates. Record source debit, acceptance/loss/allowance, receiver inventory and sink per step. Preserve existing numerical tolerances.

| Arm / control | Required result |
| --- | --- |
| Connected and upstream interlock-only after identical finite precharge | Each draws 0.100 E* across the same eight steps. Preserve input debit, acceptance, loss and allowance. |
| Physically separated upstream with authenticated intact outlet | Native input rejects `open-contact` with zero additional debit, incoming energy, line loss and allowance movement. Eight downstream draws consume 0.100 E* and the sink gains 0.100 E*. |
| Physically separated output with both interlocks closed | Reject draw with unchanged inventory and sink. An output-interlock-only negative also rejects. An unexhausted regulated input still accepts with authenticated input geometry. |
| Direct mode and exhausted regulated inventory | Direct requires intact intake and delivery for live output. No buffered or delivered energy during input separation. Empty regulated receiver rejects without credit. Re-run the separate 0.200 E* capacity/overflow fixture. |
| Prepare then change / replay | Upstream separation after regulated output prepare can settle if its own output proof stays valid. Output separation, moved/invalid datum, detached body, changed output interlock, mount or owner version mismatch and stale step reject without settlement. Retry/replay causes no duplicate. Input prepare followed by upstream separation still rejects. |
| Foreign but geometrically identical mount | Reject wrong root, route parent, terminal member or mount sequence even with matching transforms. Restoration requires a fresh step. Remount never inherits scope or credit. |

Proposed isolated implementation allowlist atop exact E03 is `src/world/RegionalTerritoryExpansion.js` and new `scripts/testE04MountedFunctionalOutput.mjs`. Keep the original E03 test and expectations on their pinned historical candidate. Re-run existing v18 receiver and F1/B5/CH02 tests, touched policy gates, and cumulative input/output accounting. Preserve prior physical input rejection, output failure history and all replay negatives. This design releases neither production nor IN06 promotion.
