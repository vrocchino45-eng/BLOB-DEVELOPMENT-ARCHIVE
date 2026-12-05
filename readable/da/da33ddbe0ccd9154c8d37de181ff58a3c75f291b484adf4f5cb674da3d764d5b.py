from pathlib import Path
import sys
c=Path(sys.argv[1])
p=c/'src/world/RegionalTerritoryExpansion.js'
raw=p.read_bytes()
sep=b'\r\n' if b'\r\n' in raw else b'\n'
s=raw.decode().replace('\r\n','\n')
edits=[
("const rejectNativeEnergy = reason", """const NATIVE_ENERGY_CONTROLS = Object.freeze({
  'equal-potential': Object.freeze({ sourcePotential: 1 }),
  'varied-resistance': Object.freeze({ bulkResistance: 1.75 })
});
const rejectNativeEnergy = reason"""),
("|| !['nominal', 'source-limited', 'receiver-limited'].includes(profile))",
 """|| (!['nominal', 'source-limited', 'receiver-limited'].includes(profile)
        && !Object.hasOwn(NATIVE_ENERGY_CONTROLS, profile)))"""),
("""    const rate = (source.potential - receiver.potential) / (bulkR + interfaceR);
    const coordinate = rate * seconds;
    const debit = source.potential * coordinate;""",
"""    const { sourcePotential = source.potential, bulkResistance = bulkR } = NATIVE_ENERGY_CONTROLS[fixture.profile] ?? {};
    const drive = sourcePotential - receiver.potential;
    const totalResistance = bulkResistance + interfaceR;
    const measurement = { sourcePotential, receiverPotential: receiver.potential, drive,
      bulkResistance, interfaceResistance: interfaceR, totalResistance };
    if (drive === 0) return { ...rejectNativeEnergy('equal-potential'), ...measurement, ...step,
      geometry: contact, seconds, rate: 0, requestedTransfer: 0 };
    const rate = drive / totalResistance;
    const coordinate = rate * seconds;
    const debit = sourcePotential * coordinate;"""),
("const bulkLoss = rate ** 2 * bulkR * seconds;","const bulkLoss = rate ** 2 * bulkResistance * seconds;"),
("const offer = Object.freeze({ settlementId, requestedTransfer: debit, seconds,","const offer = Object.freeze({ settlementId, ...measurement, requestedTransfer: debit, seconds,")]
for a,b in edits:
    assert s.count(a)==1,a
    s=s.replace(a,b)
p.write_bytes(s.encode().replace(b'\n',sep))
p=c/'scripts/testFLI02NativeEnergySettlement.mjs'
p.write_bytes(p.read_bytes()+b"""
test('B11 equal potential has matched live contact and no physical settlement', t => {
  const nominal = setup(t);
  const reference = verifyTransfer(nominal);
  const equal = setup(t, 'equal-potential');
  assert.deepEqual(equal.commissioned.geometry, nominal.commissioned.geometry);
  const before = meter(equal);
  assert.deepEqual(before, reference.before);
  const traces = [];
  for (let i = 0; i < 4; i++) {
    const row = pending(equal);
    assert.deepEqual([row.status, row.reason], ['rejected', 'equal-potential']);
    assert.deepEqual([row.sourcePotential, row.receiverPotential, row.drive, row.totalResistance], [1, 1, 0, 1]);
    assert.deepEqual([row.seconds, row.rate, row.requestedTransfer, row.debit, row.acceptedDelivery, row.loss],
      [H, 0, 0, 0, 0, 0]);
    assert.deepEqual(row.geometry, reference.geometry);
    assert.deepEqual(meter(equal), before);
    assertRejection(equal, 'duplicate-or-stale-step', () => pending(equal));
    traces.push({ ...row, before, after: meter(equal) });
    advance(equal.game);
  }
  assertRejection(equal, 'duplicate-or-unknown-offer', () => complete(equal, {}));
  t.diagnostic('EQUAL-POTENTIAL ' + JSON.stringify({ reference, traces }));
});

test('B12 varied resistance changes only the bulk parameter and balances both meters', t => {
  const nominal = setup(t);
  const reference = [];
  for (let i = 0; i < 4; i++) {
    reference.push(verifyTransfer(nominal));
    advance(nominal.game);
  }
  const varied = setup(t, 'varied-resistance');
  assert.deepEqual(varied.commissioned.geometry, nominal.commissioned.geometry);
  assert.deepEqual(meter(varied), reference[0].before);
  const traces = [];
  for (const nominalStep of reference) {
    const before = meter(varied);
    const prepared = pending(varied);
    assert.equal(prepared.status, 'prepared');
    assert.deepEqual(meter(varied), before);
    const row = complete(varied, prepared.offer);
    assert.equal(row.status, 'settled');
    assert.deepEqual(row.geometry, nominalStep.geometry);
    assert.deepEqual([row.frame, row.substep, row.seconds, row.drive, row.interfaceResistance],
      [nominalStep.frame, nominalStep.substep, H, 2, 0.25]);
    assert.deepEqual([row.bulkResistance, row.totalResistance], [1.75, 2]);
    assert.deepEqual([nominalStep.bulkResistance, nominalStep.totalResistance], [0.75, 1]);
    near(row.rate, 1);
    near(row.coordinate, 0.0125);
    near(row.requestedTransfer, 0.0375);
    near(before.source.energy - row.after.source.energy, 0.0375);
    near(row.after.receiver.energyAccepted - before.receiver.energyAccepted, 0.0125);
    near(row.after.cumulativeLoss - before.cumulativeLoss, 0.025);
    near(row.bulkLoss, 0.021875);
    near(row.interfaceLoss, 0.003125);
    near(row.conservationResidual, 0);
    assert.deepEqual(row.after, meter(varied));
    traces.push(row);
    advance(varied.game);
  }
  assert.equal(new Set(traces.map(x => x.settlementId)).size, 4);
  t.diagnostic('VARIED-RESISTANCE ' + JSON.stringify({ reference, traces, final: meter(varied) }));
});

test('B13 an interrupted varied-resistance offer cannot be replayed', t => {
  const f = setup(t, 'varied-resistance');
  const prepared = pending(f);
  assert.equal(prepared.status, 'prepared');
  assert.equal(f.owner.setNativeEnergyInterlock(false, f.game.frame), true);
  assertRejection(f, 'interrupted', () => complete(f, prepared.offer));
  assert.equal(f.owner.setNativeEnergyInterlock(true, f.game.frame), true);
  assertRejection(f, 'duplicate-or-stale-step', () => pending(f));
  advance(f.game);
  near(complete(f, pending(f).offer).acceptedDelivery, 0.0125);
  assertRejection(f, 'duplicate-or-unknown-offer', () => complete(f, prepared.offer));
});
""")