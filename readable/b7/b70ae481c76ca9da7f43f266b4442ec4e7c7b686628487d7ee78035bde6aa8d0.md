# MF-02 · Dry Silt route dependency preflight

**Disposition.** Passed for fixture dependency verification and the bounded regression suite. Full entry-to-manipulation remains unexecuted and gated.

**Mode and purpose.** Isolated test infrastructure. Identify the first missing route dependency before accepting mechanical samples. Match exact v18 schema, runtime and frozen inputs. Keep IN05, IN06 isolation, authored controls, trajectories, collision, energy, chemistry, material, outcomes, timing and historical failures. No runtime source edits, fixture calibration changes, repair, seeds, or departure from authority. Delete or disable nothing. Visual and feel target is parity with applicable gameplay references. The dry check observes in-memory mounted geometry and advances zero simulation time.

## Exact owner and recipe

| Source at the v18 mechanical commit | Role |
| --- | --- |
| `src/data/RecipeDataSystem.js` lines 198–218 | Loads Nursery data from `public/data/world/localCellRecipes.json`, global/mount data from `public/data/runtime/act1RuntimeProfile_HC016M.json`, the playable recipe from `public/data/routes/siltPressureRouteCircuit_HC012A.json`, and actual route contract from `public/data/routes/act1RouteContracts_HC012A.json`. |
| `src/core/GameRuntime.js` lines 2657, 2659, 2688 | Registers contract before Silt, both active-region, and then global player movement. |
| `src/core/SystemRegistry.js` lines 165–189, 301–307 | Requires active system membership. Lazy initialization and mount hooks run before first update in registration order. |
| `src/routes/Act1RouteContractSystem.js` | `init` validates and indexes the contract. `onRuntimeMount` captures the unchanged player entry anchor. `applyPhysicalFeel` publishes the entry-anchored envelope with movement as consumer. |
| `src/routes/SiltPressureRouteSystem.js` | `init` builds the authored spline and scene geometry. `onRuntimeMount` positions it at the entry anchor. `applyDynamicPressure` preserves inherited movement bounds. |
| `src/player/PlayerMovementController.js` | `syncMovementBoundary` consumes the bound and configures existing C0E2 pockets. Movement, contact, obstacles and trajectory execution are outside this check. |

Scope is Host `HOST_ALPHA_WOUNDED_NURSERY`, cell `CELL_SILT_PRESSURE_ROUTE_001`, region `silt_burrow_route`. The authored HC016M membership is exactly `act1RouteContractSystem` and `siltPressureRouteSystem`. `playerMovement` is scheduled globally. The test imports exact native registration, registry, owner, real Silt init/mount and real movement-boundary synchronization. The Silt simulation and complete movement update are replaced by fixture reads at their scheduled slots. No Pulse, Absorb, Stabilize, specimen motion, progress, receipt or camera movement runs. The observed order is contract init → contract mount → contract update → Silt init → Silt mount → Silt bound read → movement sync. Both mount identities produce the same local waypoint coordinates.

[Frozen v18 test input](../../../../EVIDENCE/director/wave-15/v18/pi08/FROZEN-MANIPULATION.json) · [Pinned sources and candidate fingerprints](CANDIDATE.json) · [Existing v18 result](../../../../EVIDENCE/director/wave-15/v18/pi08/MANIPULATION-RESULT.json)

## Geometric observations

The authored movement envelope radii are 13.8 × 6.25 × 26.8 Lw. The default fallback radii are 6.4 × 3.45 × 4.8 Lw around world origin. Using the same 0.38 Lw geometric acceptance neighborhood, all five frozen rib-to-packet waypoints fit inside the authored base ellipsoid. Maximum conservative normalized neighborhood radius is 0.558460 (inside at radius <1). This suffices without relying on C0E2 expansion pockets.

| Authored point | Local position Lw | Authored base normalized center | Fallback normalized center at origin |
| --- | --- | ---: | ---: |
| First rib | (−0.514697, −0.284823, −2.847011) | 0.121462 | 0.604221 |
| Route point | (0.95, −0.68, −5.15) | 0.231308 | 1.100924 |
| Route point | (−1.35, −1.02, −7.95) | 0.352421 | 1.695603 |
| Route point | (1.55, −0.62, −10.85) | 0.431695 | 2.280446 |
| Porous packet | (3.581994, −0.239539, −11.333018) | 0.497660 | 2.427469 |

The first rib`s center and full 0.38 Lw neighborhood also fit within the fallback base envelope at the original anchor. Thus the missing owner is a confirmed harness wiring problem and is consequential for the nominal envelope of later points. The exact cause of the historical first-rib miss remains unresolved. The old run recorded a minimum reach error of 1.627145 Lw against 0.38 Lw; geometry alone gives no trajectory, contact, pressure, or reachability guarantee.

[Mounted measurements and negative evidence](DRY-RESULTS.json)

## Acceptance and regression

Eight dry checks passed: exact prepared inputs, native mounted order and original anchor, translated anchor, missing registered owner despite membership, registered owner without membership, wrong update order, historical combined omissions and wrong mounted cell. Every negative stopped before mount or update, with zero recorded lifecycle calls. Native simulation time stayed zero. The frozen 12.5 ms step, 2,400-step waypoint budget, 1.2 Lw grip setup, aim cosine 0.94 and grain-01 generation-0 identity are unchanged future-test constraints.

Fresh existing tests passed: PI08 13, v8 support calibration 13, PI03/PI04 24, F1/B5/CH02 42, Hub return 10, separate PI07 reference 14, exact IN06 isolated 17, and v17 bounded retrieval 1. That is 134 passed, zero failed. The v8 suite retained its native 25 ms rejection and matched 50 ms short-step witness. Rerun counts overlap historical coverage and do not create new qualifications. Build passed with Vite 7.1.0 and 186 transformed modules. It reported the existing bundle-size advisory and the isolated out-directory notice. The initial sparse checkout missed a tracked GSL root adapter and an early dry capture admitted a nonparticipating chemistry registration. Those infrastructure attempts are logged separately. Both were corrected only in checkout/test preparation and rerun. Historical PF11 and LS1 exceptions, browser/human feel and full from-entry tests were outside this execution.

[Counts, test fingerprints and build products](REGRESSIONS.json) · [Isolated two-file patch](DRY-PREFLIGHT.patch)

## Reproduction and proposed release

Reconstruct the exact v18 candidate from its prior patch if needed. Apply the isolated patch, use a byte-exact checkout and normal tracked root modules plus dependencies. Set `BLOB_MF02_PROTOCOL` to the exact frozen JSON linked above and optionally `BLOB_MF02_DRY_REPORT` to a fresh output path. Run `node --test --test-reporter=tap scripts/testMF02SiltDryPreflight.mjs`. The candidate manifest lists the independent two-file reconstruction and tree verification. Only the planning/evidence checkpoint is eligible for publication.

Next proposed scope is a separate, Director-authorized bounded first-rib movement diagnostic. It must start from this admitted dry harness, record actual contact and movement bounds, and retain the first divergence under the unchanged frozen input. Release a test-only allowlist if approved. Any full from-entry qualification or production remedy requires its own order.
