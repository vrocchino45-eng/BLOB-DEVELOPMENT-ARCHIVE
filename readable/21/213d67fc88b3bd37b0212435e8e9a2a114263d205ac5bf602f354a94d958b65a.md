# MF-01 performance and benchmark protocols

## Fresh IN05 observation

Exact source `1d4e4c649723a10288dc18accd99a60cbaeb9d5a`, Windows 10 build 19045, Core i7-4790K, eight logical processors, approximately 32 GiB physical memory available to .NET. The registered hardware was GTX 1070 Ti driver 32.0.15.8157. Chromium actually ran ANGLE Vulkan SwiftShader (Subzero), a software renderer. Tool versions Chromium 151.0.7922.34, Playwright 1.62.1, Node 24.14.0, Vite 7.1.0. Fresh headless 960×540, DPR 1, visible/focused, with default gameplay flags, no video or forced game state. Use the existing telemetry API and one separate capped RAF tap. There were no page errors. The observer script digest is `a46a0d004c9c40c9337674610f5d705746fb1731e1484c51661c0739acdf59ff`.

| Direct measure | Neutral Surface | Ordinary WASD Surface |
| --- | ---: | ---: |
| Completed runtime callbacks over observation | 25 | 111 |
| Raw wall seconds advanced | 30.538 | 123.487 |
| Simulation seconds advanced | 3.734 | 16.615 |
| Discarded wall seconds | 26.805 | 106.873 |
| Separate browser RAF samples | 17 | 79 |
| Browser RAF interval p50 / p95 / p99 ms | 1533.3 / 2766.6 / 2766.6 | 1000.0 / 2233.3 / 6866.3 |
| Fully contained built-in observer windows | 2 | 11 |
| Registry time p50 range by completed window, ms per callback | 630.5–878.2 | 201.5–626.6 |
| Render dispatch/wait p50 range by completed window, ms per callback | 508.5–763.7 | 204.4–584.8 |
| Last render calls per completed window | 289–290 | 278–307 |
| V8 used heap start → end, bytes | 39,429,628 → 38,548,184 | 43,488,320 → 39,816,828 |
| DevTools main-thread TaskDuration change, s | 25.143 | 97.531 |

No scripted movement was staged. Normal key operations took longer than requested wall durations when delivery was delayed by the renderer/runtime. All completed observer windows in these samples reach median three substeps per callback. Built-in registry duration is across all substeps and cannot be interpreted as direct single-step cost. The software-tail p99 is effectively the maximum with these sample counts. One isolated telemetry update sample was 131.7 ms. An audio update was 26.3 ms in a different sample that also showed 27.4 ms for surface truth. These are point measurements, with insufficient joint evidence for hotspot ranking or sustained cost. Counts are end-of-window draws, not averages across all frames.

From process start the Vite listener took 0.413 s, browser ready 5.598 s, DOM ready 103.828 s and telemetry probe ready 106.045 s. These intervals were measured in one cold-cache browser run under the specified software setup. They are not reproduced PF11 durations and do not identify which stage caused its earlier timeout. PF11's separate warm staged C01 runs passed 18 assertions, and its four cold/warm trials did not reproduce the targeted historical failure. Retain both records. The successful hosted Linux mechanics from Wave 15 v3 and prior v18 browser replay were correctness evidence with staged inputs.

### Unavailable and interpretation limits

Independent GPU execution/occupancy, renderer-process CPU attribution, per-substep exact timings, browser/native/process-wide memory, allocation/GC attribution, sustained heap growth, separate real-time audio callback cost, native contact/energy settlement cost under population, and real-time transition timings outside Surface were unavailable or unmeasured. There was no physical-controller trial. Headless software rendering and queue delays dominate the observed workload sufficiently to prohibit extrapolation to normal GPU gameplay. JS heap endpoints span unknown GC phases. A source-based operation count or a Vite startup artifact is not a measured FPS improvement.

[Raw observer metrics](PERFORMANCE-IN05.json) · [Read-only collection script](observe-in05.mjs) · [Known startup exceptions](https://github.com/vrocchino45-eng/BLOB-HOST-CORE/blob/c24775933dc104d3e8fc6eb13945ad9c3c5f09e8/EVIDENCE/director/wave-15/v3/results/PF11-COLD-WARM.json)

## Proposed representative baseline and headroom

Use two fixed machine profiles, GPU-accelerated ordinary Windows and headless software diagnostic. Verify actual renderer through the graphics API. State CPU/GPU/driver, OS, browser/runtime, resolution/DPR, audio, power mode, input replay, cache and capture policy. Compare IN05 with an isolated candidate on identical native input and mount paths. Collect ordinary idle and input in Surface, Scar, Hub, Silt, Vascular and Grave, plus both Hub crossings and 3/6/12 Core Work transitions. Stage no physical fixture unless approved. Run separately cold boot, warm boot, steady play and transition. Include a long dwell session for memory and live state rollover. Use at least five matched passes and retain run order/median and p95/p99 with sample counts. Do not select only fast runs. Freeze target hardware and a frame deadline before interpreting headroom. Capture video outside scoring intervals. Record sim/wall ratio and dropped time to reject an apparent CPU improvement that merely executes fewer simulation steps.

Define provisional time headroom at the chosen deadline `B` as `(B − critical_service_p95)/B`. Identify the governing CPU and GPU critical path without summing unrelated quantiles or overlapping pipeline times. At an illustrative 60 Hz deadline of 16.667 ms, 30–40% headroom requires critical path p95 at or below 11.667–10.000 ms, with a separately reviewed p99 and no worsened dropped-time trend. GPU timer or trusted GPU profiling is optional if unavailable, but qualify only the measured CPU portion in that case. Measure observer on/off overhead in matched builds before judging a telemetry change. Require both exact gameplay parity and a reproducible gain larger than benchmark noise. **MF-01 has no qualifying representative headroom result.**

## Scalability benchmarks, staged for approval

Start at existing populations, then matched synthetic fixtures at 2×/4×/8×. Use explicit caps per platform. Collect operation counts, CPU/GPU where meaningful and bytes retained per actor, edge or receipt. Separate load/setup, mutation and steady-state. Equalize work and outputs for every comparison. These stress fixtures were not executed.

| Dimension | Independent comparison and expected scaling | Preservation gates |
| --- | --- | --- |
| Material populations | Q8 baseline versus increasing authentic distinct reservations. Current age scans O(n); free trajectory O(n·microsteps), snapshots O(n). Measure accepted units/s, contact probes, retained bytes. | Conservation and unique custody across unit and aggregate representations, no identity or lifecycle skipped. |
| Contacts | Sparse far-enough layouts versus clustered and adversarial overlap, fixed same accepted collisions. Naive future all-pair O(n²); existing pair fixture is O(1) and narrow. Compare candidate discovery with a spatial hash/BVH, and count candidate k separately. | Same native pose and accepted ordering; edge, grazing, mount, remount, generation and bounded continuous-collision controls. |
| Structure | Matched open/closed FE-S01 reference followed only on authority by independently supported native fixtures. Increase sparse edges and constraint islands, compare conditioning and rank, sparse vs dense solve costs. | Same pin/roller, independent loads/reaction, native closure proof, no physical promotion from a graph edge. |
| Energy | Calibrated single pair, chain, shared-source branch or sparse island. Enumeration O(V+E); concurrent reservation and cyclic solution costs measured independently. | Per-port conservation, ordering, isolated budgets, reality of accepted response, exact no double settlement, no thermodynamic claim beyond calibrated model. |
| Chemical channels | Current bounded authored domain lookup and existing recipe transformations, then approved sparse independently quantified channels. Compare event count and budget cost, no extra equations until calibration. | Same material identity/accounting, accepted outcomes and progression. No guessed workbook content. |
| Organisms | Increase actual residents vs active organisms independently. Separate lookup/filter costs from ecological updates and draw overhead. Compare stable per-cell membership partition. | Behavior, tender carryover, attention tie breaks and overlapping regions preserved; no unmounted effects. |
| Core organization | Existing 3/6/12 and matched valid radial counts/family swaps. Measure publishing, consumer lookup and instancing, including allocations. | Exact normalized performance and independent visual grammar, reproduction of earned/preview separation. |
| Regions and Host | Add dormant vs mounted groups in a harness, measure registry S·A membership checks, retained roots/assets and event replay. Increase links and receipt ages with matching final state. | Mount/prepare order, route entry/crossing, material lineage, timestamp continuity, bounded session memory. |

Future headroom priority is conditional. Source suggests render/transition/telemetry hitches to measure first on current content. If authors scale contact or structure degree, combinatorial candidate generation or constraint work could overtake them. Stored region assets and retained identities can become memory limits without growing active work. Native energy probes and three-harmonic arithmetic are currently bounded. None of these estimates implies a measured saving.

## Hierarchical ownership design

Use existing registry scheduling for mounted groups. Keep authoritative high-resolution updates for active contact, grip, transfer, progression boundaries and audible triggers. A typed read-only snapshot indexed by region/owner/revision could prune repeated discovery without centralizing state. Transition-prepared and inactive regions retain identity, prerequisites and authored presentation roots. Only advance coarse biological or ecological processes after proving a restriction/reconstruction pair for each process, including order, conserved quantities, full-precision counters, remount revalidation, and expired timers. Represent aggregates with exact amount and lineage summaries sufficient for later reconstruction. Where exact individual identity matters, retain it. Visual instancing, level of detail, reusable assets and reconstructible procedural geometry have independent scope from simulation resolution. Camera distance alone grants no loss of precision. No destructive compression or new authority is required.

For sparse contacts or repeated transforms, benchmark an index using current cell, mount and geometry-revision keys and stable tie breaks. For multirate evolution, compare an equal-elapsed stepped reference against an event-aware grouped schedule. Require identical threshold crossing/receipt ordering and bounded state error documented by the owner. Introduce neither async updates nor a different global rate until the comparison establishes benefit. 

## Existing validator results

- `validateHC031W2A4BoundedCatchUp.mjs` and `validateHC031W2A41CatchUpWorkPartition.mjs` passed on exact IN05. These check bounded scheduling and work partition, not hardware headroom.
- `verifyWave1CoreProfiles.mjs` passed the four arrangement previews and invalid-distribution guard. It checks the preview interface within its existing scope.
- `validateHC016NPerformanceCapture.mjs` failed in both the extracted source and existing IN05 checkout. The historical static validator requires the literal `hitchSampleThresholdMs = 45.0`. Accepted runtime uses `120.0` with a 30-frame hitch cooldown from HC031W2A1, plus periodic sampling every 60 frames. This is a reproducible validator/contract-drift witness, not an observed loss of profiling. The live observer exported timings. Keep the existing profiler parameters and classify the old check separately when reconciling validation. [Threshold change and rationale](https://github.com/vrocchino45-eng/BLOB-HOST-CORE/commit/34f2d7bd3ab0d3bac67ca03466680937d52f2238)
