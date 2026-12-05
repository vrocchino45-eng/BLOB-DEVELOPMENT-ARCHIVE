# PI08 native circulation and Shelf contact audit

## Frozen observation

The single neutral observation used PI08 `982934a9d2ec076436297a2d67cadd1564f06a09` with the unchanged v12 mounted input/route fixture. The inherited 02-first launch at frame 1014 and ingress at frame 1026 matched the v13 release and ingress records exactly. The observed interval began there and continued for **9,600 steps of 12.5 ms, or 120 Ts**, with a fixed fixture Core pose, same Host/cell/mount, neutral inputs, all eight material units, and zero new release or support requests. Phase returns occurred in one continuous run without reset, respawn, remount, or manufactured contact. The protocol, observer bytes, and stopping conditions were hashed before execution. [Frozen protocol](FROZEN-OBSERVATION.json) · [v13 handoff record](../../v13/pi08/HANDLING-RESULTS.json)

The observer records local and world Core pose, grain position, velocity and native attractor, generation, phase age, custody sequence, signed boundary gap along the ellipsoid normal, the normal itself, ingress identities, same-time reach and facing, and scoped contact preconditions. Both grains used their existing free-trajectory records from inherited ordinary or directed release, with no manual post-release motion edits. Fixture positioning and carry increments are inherited setup. The stationary reach witness establishes the actual range from the existing Shelf station; live movement to a second release has no demonstrated route in this run. [Full trace](CIRCULATION-TRACE.json.gz) · [Observer](observe-circulation.mjs)

## Measurements

| Witness | Grain 01 | Grain 02 |
| --- | --- | --- |
| At frame 1026 | Generation 0, settled, visible, environment-owned. 9.579741 Lw from Core. Its earlier release was ordinary. | Generation 0, visible, environment-owned. Directed release sequence 4 and first authenticated Shelf ingress. |
| Ecology returns to reservoir | 41.9375 and 92.5375 Ts after origin | 47.5375 and 92.5375 Ts after origin |
| Later generations | Same ID observed through generation 2 | Same ID observed through generation 2 |
| Scoped Shelf contact | Zero ingress records and zero eligible geometric samples | Twelve authenticated ingress records, all within one continuous initial geometric episode. Last fresh ingress at 0.3125 Ts. |
| Initial geometric episode | No coincident episode | Frames 1026–1062, 37 samples spanning 0.4500 Ts. Next sample outside the envelope. |
| Closest to the fixed Core | 8.776853 Lw across the full run. **9.502447 Lw** during the other grain’s initial contact. | 0.154934 Lw, after the initial contact episode. |

The twelve grain-02 ingress stamps reflect repeated small recontacts during one launch episode. The sample stream records **zero returns to the Shelf after that envelope ends**, zero jointly fresh generation-0 samples, and zero times grain 01 passed the existing grip filter while grain 02 was in the envelope. Q8, custody, and the Host receipt ledger stayed consistent. The second grain remains over seven Lw beyond authored range during that opportunity. The inherited 0.80-Ts charge also exceeds the 0.45-Ts envelope even under immediate hypothetical local acquisition. This timing comparison applies to the frozen launch, with no universal bound on legally reachable schedules. [Per-grain results and timestamped ingress](CIRCULATION-RESULTS.json)

## Authority and predictability

- `SiltPressureRouteSystem.update` owns mounted scheduling. The route updates grip and material custody, advances `SiltLivingMaterialCycle`, resolves released trajectories, and publishes their positions. `SiltLivingMaterialCycle.advance` advances age, capacity-limited reservoir release, paired settling and generation. That is native ecological circulation. Paired settling and transport availability vary the elapsed period. Reservoir return increments generation without replacing a material ID or creating mass.
- `SiltPressureRouteSystem.createLivingMaterialCycle` constructs authored Catmull-Rom curves from `public/data/routes/siltPressureRouteCircuit_HC012A.json`. `copyNativeGrainPosition` samples phase/age and these curves, or the resident Garden/reservoir position. `SiltTrajectoryMemory.nativeVelocity/advance` uses the authored phase position as an attractor for previously released grains, with bounded acceleration, damping, and velocity. `resolveFreeContact` supplies actual Shelf ingress and an inward-stop response. Ecology and released motion have separate ownership. The return circuit is Garden-to-reservoir, while the physical Shelf is the entry ellipsoid.
- Observable phase age, active transport occupancy, settled-pair progress and current drift can explain the paths and their timing. They do not authenticate a later ingress. The solver requires an actual free directed release, same Host/cell/mount/generation, a recorded ingress and its consecutive next step for initial support, plus the normal/patch constraints. A later generation cannot reuse generation-0 provenance. Geometric eligibility is a precondition; loaded success still requires independent native reactions, the existing 5.732° limit and residual checks.
- `SiltPressureRouteSystem.updateSiltGrip` and `SiltGripAuthority.tryGrip` enforce the 2.2 Lw range, one held ID, visibility, phase, aim, and context. `InputSystem.readSiltLaunchCharge` binds the physical X press to the currently held ID and valid LT state. The first authenticated launch cannot furnish a second grain’s charge or custody. The v12 atomic dual solver and v13 isolated acceptance remain intact. The missing capability is a legitimate second acquisition and release that delivers both live ingress stamps together for the prescribed 50 ms. Native loaded and free comparison arms therefore remain unexecuted.

## Proposed next decision

An authored handling opportunity is justified for design review. The neutral cycle offers no tested near-Shelf delivery for the required spare grain. A future proposal could give the route one explicitly authored passive waiting site adjacent to the approach, upstream of the measured Shelf envelope. Examine the Garden site’s custody/extraction pattern before proposing new state. This would need its own contact, finite dwell/release, ordinary range, identity and environment authority, and the staged grain still must leave via authentic grip and directed release. Bind neither body to the qualification surface and preserve continuous free motion during measurement. Staging alone would not prove aligned same-step ingress; a separately frozen and legal launch sequence would remain a gate. Alternative design work may first identify an existing natural approach before proposing such a site. [Decision register](../OWNERSHIP-AND-BLOCKERS.md)

## Reproduce

Place `observe-circulation.mjs` beside the isolated checkout directory `pi08`, using the committed Node dependencies. Copy the frozen observation and hash into its expected `evidence/v14/pi08/` directory. From a location where those relative paths resolve, use Node 24.14.0 with the isolated runner:

```
node --test --test-name-pattern "^Wave 15 v14 frozen neutral circulation$" --test-reporter=tap observe-circulation.mjs
```

The observer verifies the source and freeze hashes and writes the compressed trace alongside the protocol. [Focused test and replay dispositions](../REGRESSIONS.json)
