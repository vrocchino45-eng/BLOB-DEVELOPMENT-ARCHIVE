# MF-03 · Frozen first-rib movement diagnostic

**Mode and purpose.** Isolated native movement diagnostic, bounded to first-rib acceptance or the frozen 2,400-step budget. Exact runtime base `e99186e82885309c5816dfc3ae2c9bf91974430a`, with verified MF-02 infrastructure `9588ab9dbd96d593c6e9ca46ba193617e4554887`. Added one test file under `scripts/`. Keep controller, path, waypoint, 0.38 Lw radius, 12.5 ms interval, specimen `silt-grain-01` generation 0, Q=8, camera, environment, receipts and progression. Delete or disable nothing. The test uses the original normal camera and native movement recipients under a synthetic standard-pad policy. It does not qualify human feel.

## Results

| Arm | Consumed envelope, centered at entry | First-rib acceptance | Closest distance |
| --- | --- | --- | ---: |
| Authored and mounted | 13.8 × 6.25 × 26.8 Lw, tuned by `Act1RouteContractSystem` | Step 200 at 2.5000 Ts | 0.371147782740542 Lw |
| Historical fallback | 6.4 × 3.45 × 4.8 Lw, tuned by `default_first_slice_membrane` | Step 201 at 2.5125 Ts, exact archived position and time | 0.37599898537336673 Lw |

Both arms used the same frozen adaptive controller policy and initial pose. After the input and state feedback diverged, their subsequent numerical stick commands necessarily diverged. This comparison did not replace the historical feedback controller with a fixed command replay. At step 1, accepted displacement is identical and the camera pose/quaternion already differ. At step 2, at 0.025 Ts, the steering command and accepted displacement first differ. Distances are 2.905437107880237 and 2.9054389391679836 Lw. No positional boundary correction, boundary pressure, active player attachment or active tendril support was observed in either arm. The first sample carries native compression 0.62, pressure 0.8232, acceleration scale 0.78, speed scale 0.76 and flow-coupling scale 0.82. `SiltPressureRouteSystem` publishes the route feel and carries the authored bounds. `PlayerMovementController` consumes forces, restrictions and boundaries. `GameRuntime.updateCamera` consumes regional state in the original fixture. The observed divergence establishes ordering and association. No camera-specific intervention was authorized to isolate a single cause for the difference.

The 401 step samples record Host/cell/mount, real waypoint and distances, raw and resolved input, requested intent and acceleration, pre-boundary and accepted displacement, position/orientation/velocity, camera state, boundary correction, contact/support/attachment and route pressure. Both arms stopped before LT/X, appetite approach, acquisition or manipulation. Grain ledger identity, Q and receipts remained unchanged.

## Historical correction

The archived v18 run reached the first rib at 2.5125 Ts and advanced to LT/X and then the appetite route. Its reported 1.6271453788963501 Lw minimum was at the later point `(1.55, −0.62, −10.85)` after 37.9625 Ts in the stage “approach porous appetite and deliver native RT.” The prior planning summary and an initial MF-03 comparison assertion associated that value with the first rib. The underlying archived record is unchanged. The initial trace assertion failure is retained as evidence. The follow-up corrected only the historical comparison and passed by reviewing the captured data offline without another movement run.

[Exact v18 historical result](../../../../EVIDENCE/director/wave-15/v18/pi08/MANIPULATION-RESULT.json) · [Frozen protocol](../../../../EVIDENCE/director/wave-15/v18/pi08/FROZEN-MANIPULATION.json) · [New measurements](MEASUREMENTS.json) · [Raw 401-step trace](FIRST-RIB-TRACE.json.gz)

## Evidence, acceptance and next scope

The two bounded movement arm subtests passed. The separate exact historical comparison passed offline. The initial incorrect comparator failed and its relevant lines are retained in the published summary. The separate existing v8 compression regression remains 13/13, including the 25 ms rejection. The original MF-02 regression/build record still applies to its own base. No full-trial, later appetite attempt, production repair or calibration change was executed.

Reproduction: reconstruct the isolated MF-02 candidate, apply the one-file patch, and supply `BLOB_MF03_PROTOCOL`, `BLOB_MF03_HISTORICAL_RESULT` and `BLOB_MF03_TRACE`. Run `node --test --test-reporter=tap scripts/testMF03SiltFirstRib.mjs`. For published evidence verification without movement, decompress `FIRST-RIB-TRACE.json.gz` to a writable file and set `BLOB_MF03_REVIEW_ONLY=1`. Commit, source hashes and independent tree reconstruction are in the [candidate manifest](CANDIDATE.json).

Release only first-rib instrumentation and its observations. If the Director wants to investigate the actual failure boundary, propose a separately authorized test-only appetite-waypoint diagnostic with unchanged contact, native authorization and route constraints. Full manipulation remains gated.
