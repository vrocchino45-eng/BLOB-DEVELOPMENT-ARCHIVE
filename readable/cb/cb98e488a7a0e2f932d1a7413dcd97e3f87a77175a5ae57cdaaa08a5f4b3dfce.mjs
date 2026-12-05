import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export const protocol = JSON.parse(await readFile(new URL('./WORKLOAD.json', import.meta.url), 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');
const validHash = text => typeof text === 'string' && /^[a-f0-9]{64}$/.test(text);

export function percentile(values, q) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(q * sorted.length) - 1];
}

export function admitWarm(witness, recording, recordingHash) {
  assert.equal(witness.buildCommit, protocol.buildCommit);
  assert.equal(witness.scenarioId, protocol.id);
  assert.equal(witness.inputSHA256, recordingHash);
  assert.ok(validHash(recordingHash) && validHash(witness.rawNativeEvidenceSHA256) && validHash(witness.buildManifestSHA256));
  assert.equal(witness.classification, 'reviewed-ordinary-native-route');
  assert.ok(witness.segments.length === protocol.requiredSegments.length);
  assert.deepEqual(witness.segments.map(entry => [entry.id, entry.cell]),
    protocol.requiredSegments.map(entry => [entry.id, entry.cell]));
  let lastExit = 0;
  for (const entry of witness.segments) {
    assert.ok(entry.mountEventId && entry.activityEventId && entry.exitOrContextEventId && entry.mounted);
    assert.ok(Number.isFinite(entry.startMs) && Number.isFinite(entry.endMs));
    assert.ok(entry.startMs >= lastExit && entry.endMs - entry.startMs >= protocol.warmResidencyMs + protocol.minimumSampleMs);
    lastExit = entry.endMs;
  }
  let previous = 0;
  const held = new Set();
  for (const row of recording) {
    assert.ok(Number.isFinite(row.ms) && row.ms >= previous && row.ms <= lastExit);
    assert.ok((row.kind === 'down' || row.kind === 'up') && /^Key[A-Z]$|^Digit[0-9]$|^Arrow(?:Up|Down|Left|Right)$|^Escape$|^Space$|^(?:Shift|Control|Alt)(?:Left|Right)$/.test(row.code));
    if (row.kind === 'down') {
      assert.ok(!held.has(row.code));
      held.add(row.code);
    } else {
      assert.ok(held.delete(row.code));
    }
    previous = row.ms;
  }
  assert.ok(recording.length && !held.size, 'frozen ordinary keyboard recording required');
}

export function summarizeFrameWindow(frameStamps, startMs, endMs) {
  const inside = frameStamps.filter(t => t >= startMs && t <= endMs);
  const intervals = inside.slice(1).map((stamp, i) => stamp - inside[i]);
  assert.ok(intervals.every(dt => dt > 0));
  return { samples: intervals.length, p50: percentile(intervals, .5), p95: percentile(intervals, .95),
    p99: percentile(intervals, .99), max: intervals.length ? Math.max(...intervals) : null, intervals };
}

function installObserver() {
  const state = { firstFrame: null, timestamps: [], input: [], visibility: [], armed: false };
  globalThis.__blobPFObserve = state;
  function onFrame(now) {
    if (state.firstFrame === null) state.firstFrame = now;
    if (state.armed && state.timestamps.length < 300_000) state.timestamps.push(now);
    requestAnimationFrame(onFrame);
  }
  requestAnimationFrame(onFrame);
  const key = kind => event => {
    if (state.armed && event.isTrusted && !event.repeat && state.input.length < 10_000) {
      state.input.push({ kind, ms: performance.now(), code: event.code });
    }
  };
  addEventListener('keydown', key('down'), { passive: true });
  addEventListener('keyup', key('up'), { passive: true });
  document.addEventListener('visibilitychange', () => state.visibility.push([performance.now(), !document.hidden]));
}

async function snapshot(page) {
  return page.evaluate(() => {
    const session = globalThis.BLOB_TELEMETRY?.getSession?.();
    const canvas = document.querySelector('canvas');
    const gl = canvas?.getContext('webgl2');
    const id = gl?.getExtension('WEBGL_debug_renderer_info');
    return {
      t: performance.now(), foreground: !document.hidden && document.hasFocus(),
      renderer: id ? gl.getParameter(id.UNMASKED_RENDERER_WEBGL) : null,
      firstRaf: globalThis.__blobPFObserve.firstFrame, hasCanvas: !!canvas,
      native: session?.session ?? null, frameTruth: session?.developerTruth?.frameTruth?.total ?? null,
      movement: session?.movementSamples?.slice(-3) ?? [], events: session?.events?.slice(-4) ?? [],
    };
  });
}

async function main() {
  const [mode, configFile, output] = process.argv.slice(2);
  assert.ok(['cold', 'record', 'warm'].includes(mode) && configFile && output,
    'usage: node performance-recorder.mjs <cold|record|warm> <config.json> <new-output.json>');
  const config = JSON.parse(await readFile(configFile, 'utf8'));
  assert.equal(new URL(config.url).hostname, '127.0.0.1', 'isolated loopback server required');
  const buildBytes = await readFile(config.buildManifest);
  const build = JSON.parse(buildBytes);
  assert.equal(build.commit, protocol.buildCommit);
  assert.ok(validHash(build.distributionSHA256), 'supply a separately verified isolated production distribution');
  const viewport = protocol.sampleTiers.find(([w,h,dpr]) =>
    w === config.viewport.width && h === config.viewport.height && dpr === config.deviceScaleFactor);
  assert.ok(viewport);
  let inputs, witness;
  if (mode === 'warm') {
    const recording = await readFile(config.inputRecording);
    inputs = JSON.parse(recording);
    witness = JSON.parse(await readFile(config.routeWitness));
    // Fingerprint raw authoritative evidence before opening a timed browser.
    assert.equal(hash(await readFile(config.rawNativeEvidence)), witness.rawNativeEvidenceSHA256);
    assert.equal(hash(buildBytes), witness.buildManifestSHA256);
    admitWarm(witness, inputs, hash(recording));
  }
  const require = createRequire(resolve(config.playwrightPackage));
  const { chromium } = require('playwright');
  assert.equal(require('playwright/package.json').version, config.playwrightVersion);
  const result = { mode, protocol: protocol.id, build, stages: {}, recordedAt: new Date().toISOString(), pageErrors: [] };
  let browser;
  const t0 = performance.now();
  const mark = id => { result.stages[id] = performance.now() - t0; };
  try {
    browser = await chromium.launch({ headless: false, args: ['--enable-gpu','--use-gl=angle','--use-angle=d3d11'] });
    result.chromium = browser.version();
    assert.equal(browser.version(), config.chromiumVersion);
    mark('browserReady');
    const context = await browser.newContext({ viewport: config.viewport, deviceScaleFactor: config.deviceScaleFactor });
    await context.addInitScript(installObserver);
    const page = await context.newPage();
    page.on('pageerror', error => result.pageErrors.push(String(error.message)));
    await page.bringToFront();
    if (mode === 'cold') {
      // One 60-second budget for actual application readiness.
      const deadline = performance.now() + protocol.coldWatchdogMs;
      const remaining = () => Math.max(1, deadline - performance.now());
      const response = await page.goto(config.url, { waitUntil: 'commit', timeout: remaining() });
      assert.ok(response?.ok());
      mark('firstResponse');
      await page.waitForLoadState('domcontentloaded', { timeout: remaining() });
      mark('domReady');
      await page.waitForFunction(() => !!document.querySelector('canvas') && !!globalThis.BLOB_TELEMETRY?.getSession,
        null, { timeout: remaining() });
      mark('observerReady');
      result.start = await snapshot(page);
      assert.ok(result.start.foreground && result.start.renderer?.includes(protocol.hardware));
      assert.ok(result.start.firstRaf !== null);
      const baseline = result.start.frameTruth?.frames ?? 0;
      await page.waitForFunction(before => (globalThis.BLOB_TELEMETRY.getSession()?.developerTruth?.frameTruth?.total?.frames ?? 0) > before,
        baseline, { timeout: remaining() });
      mark('nativeFrameAdvanced');
      result.end = await snapshot(page);
      result.verdict = 'startup observed; visible-world and first accepted movement require an external human/native witness';
    } else {
      // Recording shows normal interaction. A reviewed route witness is a distinct file.
      await page.goto(config.url, { waitUntil: 'domcontentloaded', timeout: protocol.coldWatchdogMs });
      await page.waitForFunction(() => !!globalThis.BLOB_TELEMETRY?.getSession, null, { timeout: protocol.coldWatchdogMs });
      result.start = await snapshot(page);
      assert.ok(result.start.foreground && result.start.renderer?.includes(protocol.hardware));
      const timeOrigin = await page.evaluate(() => {
        globalThis.__blobPFObserve.armed = true;
        return performance.now();
      });
      const t = performance.now();
      if (mode === 'warm') {
        for (const event of inputs) {
          const wait = Math.max(0, event.ms - (performance.now() - t));
          await new Promise(resolve => setTimeout(resolve, wait));
          await page.keyboard[event.kind](event.code);
        }
        await new Promise(resolve => setTimeout(resolve, Math.max(0, witness.segments.at(-1).endMs - (performance.now() - t))));
      } else {
        assert.ok(Number.isFinite(config.recordMs) && config.recordMs >= 1000 && config.recordMs <= 3_600_000);
        await new Promise(resolve => setTimeout(resolve, config.recordMs));
      }
      const captured = await page.evaluate(() => {
        const observed = globalThis.__blobPFObserve;
        observed.armed = false;
        const session = globalThis.BLOB_TELEMETRY.getSession();
        return { observed, native: { events: session.events, frameTruth: session.developerTruth?.frameTruth } };
      });
      result.end = await snapshot(page);
      assert.ok(result.end.foreground && captured.observed.visibility.filter(row => row[0] >= timeOrigin).length === 0);
      result.input = captured.observed.input.map(row => ({ ...row, ms: row.ms - timeOrigin }));
      result.native = captured.native;
      result.frameSource = 'separate browser callback observer';
      result.gpuTime = 'unavailable; supply an independently synchronized GPU trace';
      result.verdict = mode === 'warm' ? 'candidate timing only; compare actual native witnesses, frame/clock and GPU evidence' : 'input recording only';
      if (mode === 'warm') {
        result.windows = witness.segments.map(row => ({ id: row.id,
          ...summarizeFrameWindow(captured.observed.timestamps, timeOrigin + row.startMs + protocol.warmResidencyMs, timeOrigin + row.endMs) }));
      }
    }
  } catch (error) {
    result.verdict = 'unavailable';
    result.error = String(error.message);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    await writeFile(output, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
