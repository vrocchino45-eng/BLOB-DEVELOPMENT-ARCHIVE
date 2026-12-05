# E02 · Physically disconnected energy control

**Mode and purpose.** Specify a matched geometric input interruption in the isolated v18 receiver revision `98e5f416ec057128fd9ce7cd81277c2bd7f36a58`. Determine separately whether input power ceases, whether the downstream outlet remains physically intact, and whether it can draw already accepted inventory.

**Scope and locks.** Design only. Preserve IN05, the isolated receiver, calibrated ports, carrier, rate, loss, pressure, reserve, imprint, chemistry, material, progression and all ledgers. Delete or disable nothing. Visual target is a clear break at the upstream terminal while the downstream path stays visible. Read meter outcomes independently of the drawing. Player feel and ordinary gameplay remain outside this pass.

## Existing evidence and gate

The v18 fixture demonstrated an interlock-only 0.100 Ts outage in eight 0.0125 Ts intervals, charged with 0.100 E*. Direct output in the gap was zero. A separate fixture demonstrated 0.200 E* capacity. Keep the independent cumulative-allowance and capacity fixtures unchanged. Allowance constrains accepted delivery and coordinate across the run. Capacity bounds instantaneous inventory. Neither can be replenished by toggling an interlock or replaying an offer. E* is the calibrated energy coordinate. Operational reserve and Shelf imprint have separate owners.

In `src/world/RegionalTerritoryExpansion.js`, `readNativeEnergyContact` authenticates the upstream path, terminal planes, parentage, gap and facing. Prepare and settlement recheck geometry, step, and revision. The functional draw verifies both receiver and load owner versions before committing. `readNativeFunctionalOutput` at line 352 still calls the upstream contact reader for the world datum before checking the independently authored outlet route. Removing upstream geometry can therefore yield `functional-output-open` or `functional-output-interrupted` even when the output remains physically intact. That result would establish the shared validation dependency. Outage inventory remains measurable independently.

- [Frozen receiver profile](../../../../EVIDENCE/director/wave-15/v18/fl-i02/FROZEN-NATIVE-RECEIVER.json)
- [Accepted E01 record](../../parallel-v0.1/results/E01/REPORT.md)
- [Exact receiver owner](https://github.com/vrocchino45-eng/BLOB-HOST-CORE/blob/98e5f416ec057128fd9ce7cd81277c2bd7f36a58/src/world/RegionalTerritoryExpansion.js)

## Proposed fixture for Director approval

1. Independently reconstruct and hash the v18 fixture. Mount Silt at the same datum. Authenticate Host, cell, mount, frame, substep, action, carrier and both ports. Use 0.995 minimum facing, 1e−8 Lw contact-gap tolerance, 1e−10 E* mechanical tolerance and 0.0125 Ts intervals. Freeze a single upstream terminal translation along its separation axis, strictly larger than the authored contact tolerance. Record pre/post point, signed gap, parentage and mount transform. Change isolated fixture geometry only. Never replace contact truth with a cached boolean.
2. Match connected, interlock-only, and physically separated input arms. The physical arm keeps both interlocks closed, receiver-body mount and output datum unchanged. Inspect output curve, source and sink independently of the upstream helper. Add a separate physically disconnected output control with input intact. Preserve the charge sequence, stock, demand, port orientation, time, and output acceptance. Distinguish separation from full scene-root unmount.
3. Over eight ordered gap steps measure source debit, coordinate, input delivery, line loss, accepted energy, allowance, inventory, downstream draw and sink meter. Geometry rejection requires zero input debit, loss, acceptance and allowance change. A valid rated draw, if independently admitted, uses the frozen 0.0125 E* per interval, totaling 0.100 E*. Verify inventory delta = accepted input − draw − declared loss. Preserve an output rejection and unchanged stock if the current implementation vetoes delivery. Record this outcome as a dependency.
4. Interrupt a separately prepared offer before settling. Reconnect to the original datum on a fresh step. Verify stale or duplicate offers reject, remount needs fresh binding, failed attempts leave budgets intact, exhausted inventory cannot draw, and the separate capacity fixture saturates at 0.200 E*. Recovery requires valid input, remaining allowance and fresh identities. Preserve the first mismatch if any arm fails.

## Acceptance, regression and release scope

Accept physical input rejection only with independently witnessed separation, stable output geometry and balanced owner deltas. Accept output independence only when authenticated downstream transfer occurs during physical disconnection. Keep the verdicts separate.

Run the existing receiver, interlock, direct, exhaustion, allowance, capacity, reconnect, duplicate and interrupted-settlement tests before any future physical trial. Confirm no F1/B5 reserve, Shelf imprint, material, C2 or progression changes. Proposed next scope is one new isolated fixture script and evidence. No production allowlist is admitted. Request approval for the exact geometry fixture before execution. A failed output independence claim requires a separate mounted-datum ownership decision before any runtime change.
