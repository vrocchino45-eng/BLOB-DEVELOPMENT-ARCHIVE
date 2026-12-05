import assert from 'node:assert/strict';
import { test } from 'node:test';
import { admitWarm, percentile, protocol, summarizeFrameWindow } from './performance-recorder.mjs';

const sha = 'a'.repeat(64);
const inputs = [{ kind: 'down', ms: 0, code: 'KeyW' }, { kind: 'up', ms: 500, code: 'KeyW' }];
const witnessed = () => ({
  buildCommit: protocol.buildCommit, inputSHA256: sha, rawNativeEvidenceSHA256: sha, buildManifestSHA256: sha,
  scenarioId: protocol.id, classification: 'reviewed-ordinary-native-route',
  segments: protocol.requiredSegments.map((row, i) => ({
    ...row, startMs: 40000 * i, endMs: 40000 * (i + 1), mounted: true,
    mountEventId: 'synthetic-fixture-mount-' + i, activityEventId: 'synthetic-fixture-action-' + i,
    exitOrContextEventId: 'synthetic-fixture-context-' + i,
  })),
});
test('valid schema and keyboard timing can be admitted offline', () => admitWarm(witnessed(), inputs, sha));
test('wrong build and changed input fingerprint fail before browser startup', () => {
  const bad = witnessed();
  bad.buildCommit = 'other';
  assert.throws(() => admitWarm(bad, inputs, sha));
  assert.throws(() => admitWarm(witnessed(), inputs, 'b'.repeat(64)));
});
test('Surface-only, staged and missing mount evidence fail', () => {
  const only = witnessed();
  only.segments.length = 1;
  assert.throws(() => admitWarm(only, inputs, sha));
  const staged = witnessed();
  staged.classification = 'fixture-browser';
  assert.throws(() => admitWarm(staged, inputs, sha));
  const absent = witnessed();
  absent.segments[4].mounted = false;
  assert.throws(() => admitWarm(absent, inputs, sha));
});
test('short, unordered and open keyboard traces fail', () => {
  const short = witnessed();
  short.segments[1].endMs -= 1;
  assert.throws(() => admitWarm(short, inputs, sha));
  assert.throws(() => admitWarm(witnessed(), inputs.toReversed(), sha));
  assert.throws(() => admitWarm(witnessed(), inputs.slice(0, 1), sha));
});
test('percentiles do not include a callback interval crossing the selected window', () => {
  assert.deepEqual(summarizeFrameWindow([1, 10, 15, 21, 33, 40, 55], 11, 40),
    { samples: 3, p50: 7, p95: 12, p99: 12, max: 12, intervals: [6,12,7] });
  assert.equal(percentile([], .95), null);
});
