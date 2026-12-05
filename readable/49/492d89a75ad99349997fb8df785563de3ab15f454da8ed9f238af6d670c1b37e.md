# Proposed isolated regulator acceptance matrix

This matrix is a specification. Cases are unexecuted and all proposed calibration values remain provisional. Use one owner-issued 12.5 ms interval, 0.075 E* capacity, 1 E*/Ts rated output and zero receiver loss. Values below are exact reference decimals with maximum residual 1e-10 E*. Control E* contains no conserved material or Core reserve debit. [Receiver contract](REGULATOR-SPEC.md)

| Case | Opening | Offered | Requested output | Required outcome and independent witness |
| --- | ---: | ---: | ---: | --- |
| Idle | 0 | 0 | 0 | Closing and sink delta both zero. No draw or invented incoming receipt. |
| No incoming energy or store | 0 | 0 | 0.0125 | Underfunded refusal, all meters unchanged. |
| Valid incoming | 0 | 0.025 | 0 | Incoming owner accepts 0.025 exactly once. Closing 0.025. Sink remains zero. |
| Insufficient available | 0.00625 | 0 | 0.0125 | No partial service. Store retains 0.00625. |
| Headroom overflow | 0.06875 | 0.0125 | 0 | Whole offer rejected. No source debit, input receipt or output. Closing 0.06875. |
| Exact capacity | 0.0625 | 0.0125 | 0 | Closing 0.075 exactly. Next nonzero offer to full storage refuses unless prior committed draw freed headroom. |
| Controlled draw | 0.025 | 0 | 0.0125 | Closing 0.0125, independent sink delta 0.0125, measured rate 1 E*/Ts. |
| Requested rate above rating | 0.050 | 0 | 0.025 | Closing 0.0375, independently observed sink delta 0.0125, rated clamp 1 E*/Ts. |
| Interrupted input before commit | 0.0125 | 0.025 | 0 | Open interlock before commit. Source, store and sink unchanged. Old offer cannot settle. |
| Interrupted draw after input commit | 0 | 0.025 | 0.0125 | Accepted input stays accounted. Sink remains zero and closing is 0.025. |
| Duplicate and stale authorization | 0.025 | 0.0125 | 0.0125 | First authenticated delivery/draw settles once. Replayed IDs or older step change neither side, sink, losses, nor residual. Also reject wrong assembly, generation, port, mount and incompatible load. |
| Recovered fresh interval | 0.025 | 0 | 0.0125 | With valid fresh scope and interlock, output settles once at 0.0125 and closing becomes 0.0125. Old interrupted request cannot be replayed. |
| Downstream rejects service | 0.025 | 0 | 0.0125 | Independent sink rejects incompatible or full destination. Store remains 0.025 with no draw. |
| Conservation across all cases | — | — | — | Use independently recorded source, receiver and sink before/after values. Close input-path and receiver residuals independently. Check Q8, unchanged unrelated gameplay reports, and sink exactly-once consumption. |

## Matched distinguishing experiment

Same authored incoming schedule `[0.025, 0.0125, 0, 0.025]` E*, initial empty stores, same eligible geometry and source allowances, and a metering sink with enough capacity to expose the output. Demand remains one rated interval of **0.0125 E*** on all four steps. The schedule represents selected FL-I02 per-interval reference magnitudes. It does not retune the existing FL-I02 mounted fixture.

| Arm | Independently observed sink deltas (E*) | Closing regulator inventory (E*) | Mechanical interpretation |
| --- | --- | ---: | --- |
| Regulated | [0.0125, 0.0125, 0.0125, 0.0125] | 0.0125 | Sink remains at 1 E*/Ts through the zero-input step by reducing the verified receiver store. |
| Direct transmission comparator | [0.025, 0.0125, 0, 0.025] | 0 | An unbuffered metering sink records incoming delivery. Its overflow witness is an observation of throughput, with no demand-control behavior. |

Supply totals 0.0625 E* in both arms. The regulated sink receives 0.050 E* and the receiver retains 0.0125 E*. Compare an additional demand schedule of `[0.00625, 0.0125, 0.025]` E* at steady input 0.0125 E* with adequate stored energy. The regulated sink must report `[0.00625, 0.0125, 0.0125]` E*. This confirms both demand tracking and the declared rating at matched supply.

Qualify the independent sink measurement, declared capacity and rate standards, exact lifecycle identities, and ownership of failed versus accepted operations before executable or mounted work. Distinguish logical output from physical dissipation, transformation, and machine construction.
