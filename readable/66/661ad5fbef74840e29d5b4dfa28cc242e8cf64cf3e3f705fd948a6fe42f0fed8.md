# MF-04 · Native Silt appetite-waypoint diagnostic

**Mode and purpose.** Isolated bounded test. Diagnose the archived failure at the actual nominated waypoint rather than extending the run into material manipulation. Preserve the v18 calibration, authored route positions and 12.5 ms interval, at most 2,400 samples per waypoint, 0.38 Lw radius, prior first-rib result, identity, total material Q=8, control mappings, camera and progression. Delete or disable nothing. Ordinary player presentation and feel remain at the native baseline. This test used controller-equivalent input in a mounted Node fixture.

## Native route and stopping result

| Milestone | Result |
| --- | --- |
| First rib | 200 steps, 2.5000 Ts, 0.371147782740542 Lw. Position and count match the prior authored MF-03 run exactly. |
| Pressure read and brace | Existing LT/X pressure read and held Stabilize completed. Route entered authored brace passage by step 301. |
| Approach point `(0.95, −0.68, −5.15)` | Reached at step 445, 5.5625 Ts, 0.3613622235820448 Lw. |
| Approach point `(−1.35, −1.02, −7.95)` | Reached at step 633, 7.9125 Ts, 0.37665074734278353 Lw. |
| Nominated point `(1.55, −0.62, −10.85)` | **Reached at step 756, 9.4500 Ts, 0.34176540766938374 Lw.** This approach used 123 steps. Stopped on acceptance. |

The matched archived fallback trace reached the preceding points at 5.5875 and 7.9625 Ts. Its nominated point remained out of range at 37.9625 Ts with minimum distance **1.6271453788963501 Lw**. The same frozen feedback steering policy governs both. The archived fallback remains prior evidence. No fallback rerun was needed.

## Owner and first divergence

- `GameRuntime.registerRuntimeSystems` schedules `Act1RouteContractSystem` before the Silt and movement owners. HC016M regional membership includes it. HC012A publishes the entry-centered authored radii 13.8 × 6.25 × 26.8 Lw. `SiltPressureRouteSystem.applyDynamicPressure` carries those bounds while updating viscous flow, pressure and route modifiers. `PlayerMovementController` consumes them and owns positional/velocity settlement. `GameRuntime.updateCamera` retains its existing world follow.
- First camera divergence occurs at step 1 (0.0125 Ts) and first input and accepted positional divergence at step 2 (0.025 Ts), consistent with the matched MF-03 first-rib history. The controller policy is closed-loop. Raw stick vectors differ after the camera poses diverge.
- Across 756 new rows the native route published pressure 0.531372–0.823200, acceleration scale 0.78–1.07 and speed scale 0.76–1.07, with compression, brace and porous-pocket states observed. Maximum consumed normalized radius was 0.422295. There was no positional boundary correction, boundary pressure, active player attachment or tendril support in the authored arm. No new grip, transfer, receipt or appetite absorption was recorded. Specimen identity and total Q remained unchanged.
- The archived target lies outside the simple fallback base ellipsoid (normalized radius about 2.280446), and the archived endpoint also lies outside that base ellipsoid. Existing movement supports C0E2 union pockets. Historic telemetry does not reconstruct per-step correction and active volume at the failure. This diagnosis establishes recovery with correct mounted ownership and native inputs. It leaves the exact historical restriction and contribution of camera feedback unresolved.

## Test evidence and release boundary

The one fresh focused test passed against the exact one-file isolated candidate `b250f2247f1865e70735e94e71718d6f943b6105`. The initial dependency startup attempt ran before the dependency junction existed and failed to import Three. It advanced no simulation. The exact launch failure is archived separately. The successful run used the same native test and frozen inputs after provisioning completed. Independent patch reconstruction matched the candidate tree. Runtime and authored data trees are identical to the preceding test commit. Prior MF-02, MF-03 and native regression evidence is carried forward for the exact existing lineage, with builds and broader gates unchanged in status.

Reproduce with `BLOB_MF04_PROTOCOL` pointing at the frozen v18 manipulation JSON, `BLOB_MF04_HISTORICAL` at the archived v18 result, `BLOB_MF04_FIRST_RIB` at the prior decompressed and verified MF-03 trace, and `BLOB_MF04_TRACE` at a new output path. Run `node --test --test-reporter=tap scripts/testMF04SiltAppetiteWaypoint.mjs` only after both the mounted worktree and dependencies are installed. The target and last allowed input come from pinned sources.

[Focused output](FOCUSED.tap) · [Measurements and exact prior comparison](MEASUREMENTS.json) · [Raw trace](APPETITE-TRACE.json.gz) · [Candidate manifest](CANDIDATE.json) · [One-file patch](CANDIDATE.patch) · [First-rib evidence](../../w15-mf03/MF03/REPORT.md) · [Historical v18 record](../../../../EVIDENCE/director/wave-15/v18/pi08/MANIPULATION-RESULT.json)

**Next release.** Review a separate bounded appetite interaction or further restricted cause isolation. Both need explicit Director scope. Full manipulation, automated promotion and production repair remain outside the admitted test.
