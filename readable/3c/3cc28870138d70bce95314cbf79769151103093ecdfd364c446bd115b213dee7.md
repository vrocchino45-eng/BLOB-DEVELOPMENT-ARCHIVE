# E03 · Physical energy disconnection

**Mode and purpose.** Isolated mounted qualification. Test whether physical contact loss stops input and whether the already charged receiver can independently deliver output through an intact downstream path. This order alters only fixture geometry. Delete or disable nothing. Preserve the exact isolated receiver, port and carrier identities, budgets, timing, losses, runtime owners, F1/B5 reserve, Shelf imprint, chemistry, material, receipts and progression. Visual target is an upstream terminal with a measurable gap and an unchanged downstream connection. Ordinary gameplay feel stays outside the trial.

## Provenance and fixture

The exact receiver candidate is `98e5f416ec057128fd9ce7cd81277c2bd7f36a58` with tree `b798553310b5d2fb30d1b53c9b76bf6ae8d24030`. Applying the archived three-file v18 patch to `dfaa970efa3900b58e2c142c206b76586dd34eee` in a separate Git index reconstructed that tree. All three file hashes matched. The original patch generated historical CRLF warnings under the default whitespace checker. Its bytes and resulting tree were preserved. The existing receiver helper and scope profile are hash-pinned. See the [candidate manifest](CANDIDATE.json) and [two-file test patch](CANDIDATE.patch).

Each matched lane starts from an independently commissioned legacy Silt mount, using the existing regulated receiver and identical charge and demand schedules. Four input intervals debit 0.300 E*, deliver 0.100 E*, accept 0.100 U and record 0.200 E* line loss. Eight ordered 0.0125 Ts steps then execute the frozen 0.100 Ts gap plan with demand multipliers 1,1,1,1,2,1,1,1. Native rating caps each accepted draw at 0.0125 E*. The legacy energy allowance stays 0.100 E* and the separate full-capacity fixture stays 0.200 E*.

The geometry control moves the existing upstream source terminal point and scene group outward 0.050 Lw along the negative commissioned inward normal. The conduit endpoint remains fixed and signed separation measures 0.050 Lw, beyond the existing 1e−8 Lw tolerance. The output-negative arm applies the same separate technique to the sink terminal. Both geometry arms leave both interlocks closed. The independent reader uses the actual route root matrix, terminal groups, path endpoints, directions, facing, and parentage. It confirms that the opposite path, receiver-body mount, and route root datum remain byte-for-byte equal for each gap step. No contact method, truth value, pressure, reserve, or owner is replaced. The [per-step raw trace](NATIVE-CONTROL-TRACE.json.gz) includes both the independent witness and actual native decisions.

- [Accepted E02 design](https://github.com/vrocchino45-eng/BLOB-HOST-CORE/blob/a25efe0a28976b8d3709da36352349a00916f0a0/docs/planning/w15-mf02/E02/REPORT.md)
- [Frozen v18 receiver inputs](../../../../EVIDENCE/director/wave-15/v18/fl-i02/FROZEN-NATIVE-RECEIVER.json)

## Measured results

All arms entered the gap with 0.100 E* stored and spent legacy input allowance. In each arm the gap delta was zero for source debit, incoming energy and coordinate accepted, modeled line loss, and allowances. The connected arm exhausted the calibrated source during precharge. Its native input rejection is the budget control.

| Matched arm | Input attempt, eight steps | Downstream result | End inventory E* | Sink delta E* |
| --- | --- | --- | ---: | ---: |
| Connected | `source-budget` | 8 accepted draws | 0.000 | 0.100 |
| Interlock-only upstream | `interrupted` | 8 accepted draws | 0.000 | 0.100 |
| Geometrically separated input, intact output | `open-contact` | 8 `functional-output-open` | 0.100 | 0.000 |
| Geometrically separated output, intact input | `source-budget` | 8 `functional-output-open` | 0.100 | 0.000 |

**Physical input rejection qualified.** Actual separation stopped native input with unchanged ledgers. A separate test staged a valid input before moving the geometry with available source and allowance. Settlement rejected `open-contact` and its replay rejected. Restoring the terminal still required a fresh ordered interval.

**Downstream independence failed on the current candidate.** Independent output geometry stayed intact while all native draws failed. The native function returned null, the sink gained zero, and the receiver retained the full 0.100 E*. Disconnecting input or output after preparing a draw rejected settlement and invalidated its offer. Reconnecting at a fresh step restored a rated 0.0125 E* draw. Spent allowance remained spent. A separate unexhausted arm still accepted input with output physically separated. The direct lane supplied no new output during physical input separation and never acquired inventory.

The diagnostic passes when it faithfully detects applicable geometry, admission and settlement behavior. These passes do not qualify continued output during physical input disconnection. The [machine summary](MEASUREMENTS.json) records residuals, reasons and ordinary gameplay parity.

## Acceptance and regression

Three focused tests passed. Four existing v18 receiver tests passed, including the original interlock-only outage, zero direct output, exhaustion, stale identity, remount, and independent 0.200 E* capacity/overfill/recovery logic. Forty-two existing F1/B5/CH02 tests passed. The mounted cases preserved Core reserve, Shelf imprint, material identity and Q8, player composition and chemistry, route progress flags, and Host receipts. No runtime changes, production build or hardware/human trial were performed. Raw results are linked as [E03 TAP](E03-REGRESSION.tap), [v18 TAP](V18-REGRESSION.tap), and [F1/B5/CH02 TAP](F1-B5-CH02-REGRESSION.tap).

## Next proposed bounded release

`RegionalTerritoryExpansion.readNativeFunctionalOutput` currently calls `readNativeEnergyContact` for `worldOrigin` before checking the outlet. `prepareNativeFunctionalDraw` and `settleNativeFunctionalDraw` then depend on that combined verifier. The smallest proposed contract is a receiver-scoped mounted datum verified directly against the already mounted region root. Bind it to Host, cell, mount identity, root object and approved rigid world transform at commissioning. Require a current valid simulation step, same root and mount, preserved receiver and sink terminal attachment, independent outlet geometry and exact output revision at prepare and settle. Keep input receiver geometry and validation, budgets, source and sink meters, and the atomic current-owner checks as separate protections. Reject wrong roots, moved root/datum, detached body or outlet, stale/remounted scope, changed interlock and replay. Require all existing geometry and accounting regressions, downstream continuity during geometric upstream interruption, and no downstream output during actual outlet interruption.

This contract is proposed for Director ownership review. The E03 allowlist contains only the new isolated test and frozen geometry spec. No verifier modification or runtime admission is authorized.
