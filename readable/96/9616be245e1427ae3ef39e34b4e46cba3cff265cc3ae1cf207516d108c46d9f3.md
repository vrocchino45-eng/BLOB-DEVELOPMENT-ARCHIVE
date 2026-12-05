# PF · Cold readiness and multi-region graphics qualification

**Mode and scope.** Performance test preparation on exact IN05 `1d4e4c649723a10288dc18accd99a60cbaeb9d5a`. Preserve timing, calibrated audio, visual defaults, camera, movement, progression and historical PF11/CI10 evidence. No new profiling trial, tuning or threshold change. Delete or disable nothing. Ordinary player rendering and input should remain the same. Timing runs use no recording. A separately labeled matched run can capture visuals.

## Existing evidence

The accepted Windows restart used Chromium `151.0.7922.34`, Playwright `1.62.1`, Node `24.14.0`, Vite `7.1.0`, ANGLE NVIDIA GTX 1070 Ti D3D11 at 960×540 DPR 1. The cold run timed out at 60 seconds and did not isolate a readiness phase. The warmed Surface run recorded callback p50/p95/p99 of 83.4/183.4/249.9 ms neutral (236 samples) and 100.0/150.0/216.7 ms with WASD (277 samples). These are elapsed callback intervals. They include scheduling and update overhead. GPU headroom and multi-region performance remain unqualified.

- [Accepted restart evidence](../../parallel-v0.1/results/G01/REPORT.md)
- [IN05](https://github.com/vrocchino45-eng/BLOB-HOST-CORE/tree/1d4e4c649723a10288dc18accd99a60cbaeb9d5a)

## Proposed hardware protocol

**Cold startup.** On the physical GTX 1070 Ti record driver, VRAM, Windows build, CPU/RAM, refresh, power plan, software versions, renderer, GPU selection and temperature. Record remote desktop or virtualization as confounders. Freeze exact production distribution and hashes. Use five independent browser/server launches with fresh profiles and normal OS cache policy. Report the first run after reboot separately and keep dev-server diagnostics in a separate group. Record server listen, first response, file loads, DOM readiness, renderer/first draw, visible world, input-ready and first accepted movement on a common monotonic clock. Keep the historical 60-second watchdog and identify the phase of any timeout. Require five valid readiness witnesses as a proposed gate. Capture browser traces only in separate matched diagnostic replicates.

**Warmed timing.** Use the same production baseline, foreground focus and graphics settings. Repeat historical 960×540 DPR 1, then separately qualify the proposed 1920×1080 DPR 1 tier at 60 Hz. Warm each segment with an ordinary traversal and 10 seconds of residency, then measure at least 30 seconds per segment, five times. Preserve transitions as separate windows. Pin exact ordinary input recordings and expected native owner events before timing. Debug jumps are separate diagnostics when a route stalls.

| Segment | Required workload and witness |
| --- | --- |
| Surface → Scar → Hub | Neutral, WASD and camera orbit, then ordinary traversal with region mount witnesses. |
| Hub | Neutral, orbit across destinations, approach to real commit offer and separate transition window. |
| Silt → Hub | Circulating grains, normal Shelf approach and one grip. If also profiling the experimental Flow profile, use a separate config and require accepted-delivery evidence. |
| Vascular → Hub | Native current, valve and Relay, recording receipt/recovery events only if actually reached. |
| Grave I → Hub | Ordinary read, authenticated consequence if available and return. |
| Core Work and further routes | Enter and exit through existing controls after a fixed placement sequence. Comb and Aperture get separate windows when reachable through the pinned input route. |

Record callbacks and presented frame cadence where accessible, wall/simulation advancement, discarded elapsed time, substeps, CPU update/submit, GPU busy and nondisjoint GPU timestamps where supported, memory/VRAM, and transition stalls. Keep raw segments and per-run p50/p95/p99, maximum gap and stall counts. Do not attribute elapsed CPU timing to GPU execution. Record unsupported probes and rejected runs.

**Proposed acceptance and regression.** Require exact input/build, verified hardware renderer, all required segments and five valid repeat measurements. Proposed 60 Hz target-tier review gates are settled-segment callback p95 ≤16.7 ms, p99 ≤33.3 ms, sim-to-wall ≥0.98 and nondisjoint GPU work p95 ≤13.3 ms. Use accepted GPU timestamps to claim headroom. These fresh proposal gates leave PF11 and CI10 thresholds intact. Keep bootstrap faults, transition stalls, missing hardware probes and incomplete scenarios separately visible. Check route outcomes, receipts, input, audio policy and Core Work against exact IN05 before making performance claims.

**Next scope.** Approve and freeze one reproducible multi-region input script and startup/timing tooling in a new isolated test worktree. Reproduce on the named physical hardware before proposing optimization.
