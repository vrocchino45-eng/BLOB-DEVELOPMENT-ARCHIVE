# Isolated regulator qualification

All 16 frozen cases passed. The authenticated synthetic port uses the FL-I02 accepted-delivery reference marks **0**, **0.0125**, and **0.025 E***. Capacity **0.200 E*** supersedes the provisional v14 laboratory value **0.075 E*** within the new fixture. Rating **1.000 E*/Ts**, interval **12.5 ms**, and receiver-side modeled loss **zero** were verified before testing. Each case commissioned an empty receiver, with any positive inventory derived through explicit accepted deliveries. [Compatibility](COMPATIBILITY.json) · [Frozen fixture and cases](FROZEN-FIXTURE.json)

In the matched arms, four accepted input deliveries of **0.025 E*** preceded the outage, followed by eight zero-supply intervals and a final positive recovery interval. The regulated arm stored **0.100 E*** before the outage. The independent sink then measured **0.0125 E*** each interval and **0.100 E*** in total across the **100 ms** interruption. The unbuffered direct arm measured **zero** in all eight intervals on identical source and demand schedules. In the exhaustion case, one **0.025 E*** charge funded exactly two draw intervals. The next six requests rejected, with the sink and inventory unchanged after exhaustion. [Full before/after and sink receipt traces](RESULTS.json)

| Full matched run | Accepted input E* | Independent sink E* | Closing E* | Modeled internal loss E* |
| --- | ---: | ---: | ---: | ---: |
| Regulated | 0.1250 | 0.1125 | 0.0125 | 0 |
| Direct | 0.1250 | 0.1250 | 0 | 0 |

The sink meters its own accepted service event with a bounded sink allowance. Its before and after values supply the output delta independently of receiver transaction status. The source-port allowance, receiver acceptance meter, receiver inventory and sink consumption are observed separately. Each accepted or refused interval closes the receiver equation. Authorized draw equals sink delivery plus internal loss, so conservation subtracts them as one expenditure. E* remains fixture-calibrated. The upstream FL-I02 path loss and the mounted source allowances remain outside the laboratory boundary.

| Frozen case | Result |
| --- | --- |
| Idle and empty demand | Empty system stayed at zero. Requested unsupported output refused. |
| Valid incoming storage | Port and stored inventory increased by 0.025 E*. |
| Capacity and partial headroom | Reached exactly 0.200 E*. Refused each whole overflow offer before draw, including the interval when a later valid draw freed space. |
| Controlled draw and insufficient inventory | Measured 0.0125 E* at rated demand. Refused full-rate draw from a 0.00625 E* balance. |
| Variable demand | Independent sink received 0.00625, 0.0125, and 0.0125 E* as demand rose past the rating. |
| Matched outage and exhaustion | Rated output during the eight funded steps, zero direct output, and refusal beyond available buffer in the exhaustion control. |
| Interrupted input and draw | Interlock invalidated prepared offers. Already accepted input remained accounted. Fresh subsequent interval recovered. |
| Duplicate, forged, stale and mismatched identity | Rejected without extra receipt, debit or draw. Positive controls retained their original amounts. |
| Sink refusal and retired lifecycle | Failed sink acceptance preserved the store. A fresh available sink recovered while a retired fixture retained the accounted final balance. |

To reproduce, run `node --test lab/regulator.test.mjs` from the v15 evidence directory. The suite verifies the frozen manifest hash. Optionally set `BLOB_V15_REGULATOR_RESULTS` to a separate output file for full measured traces.

This establishes isolated finite-buffer regulation and an independently measured output event. Native receiving-port authentication, passive material assembly, physical conversion, and connected machine operation each require their own qualification. [Execution log](REGULATOR.tap) · [Exact laboratory files](EXECUTABLES.json)
