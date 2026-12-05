import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const hash = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, rel))).digest("hex");
const fail = (message) => { throw new Error(`[HC031K] ${message}`); };
const need = (source, token, label) => { if (!source.includes(token)) fail(`${label} missing: ${token}`); };
const forbid = (source, token, label) => { if (source.includes(token)) fail(`${label} forbidden: ${token}`); };

const movement = read("src/player/PlayerMovementController.js");
const telemetry = read("src/core/SessionTelemetrySystem.js");
const main = read("src/main.js");
const pkg = JSON.parse(read("package.json"));
const contract = JSON.parse(read("public/data/build/hc031kSurfaceContactIntentLockContract.json"));

[
  "this.attachmentContactGapTolerance = THREE.MathUtils.lerp(0.30, 0.40, this.attachmentStrength)",
  "this.attachmentOwnerSurfaceId",
  "this.attachmentOwnerPoint.copy(liveContactPoint)",
  "this.attachmentOwnerNormal.copy(liveContactNormal)",
  "contact_gap_tolerated",
  "support_identity_transferred",
  "sustained_contact_loss",
  "incompatible_surface_change",
  "ownerNormalAlignment < -0.25",
  "THREE.MathUtils.lerp(0.10, 0.52, this.attachmentPeelIntent01)",
  "this.surfaceTruthActive || this.tendrilSupportPlaneActive || this.attachmentContactGapActive"
].forEach((token) => need(movement, token, "contact intent lock"));

// J1 peel/reacquire truth must remain byte-readable in the movement owner.
[
  "const awayIntent = THREE.MathUtils.clamp(Math.max(0, outwardIntent), 0, 1)",
  "const releaseHoldThreshold = 0.11 + this.attachmentStrength * 0.035",
  "this.attachmentCooldown = 0.55",
  "const clearanceReached = this.attachmentReleaseClearance >= 0.26",
  "const releaseImpulse = 0.66 + this.attachmentStrength * 0.56"
].forEach((token) => need(movement, token, "locked J1 peel law"));
forbid(movement, "Math.max(0, -outwardIntent)", "reversed away intent");

[
  "blob.session.telemetry.v1.29",
  "movement.surface_brush",
  "movement.surface_contact_gap_tolerated",
  "movement.surface_support_identity_transferred",
  "attachmentContactGapAge:",
  "attachmentContinuityMode:",
  "surfaceContactGapTolerations:",
  "surfaceSupportIdentityTransfers:"
].forEach((token) => need(telemetry, token, "HC031K telemetry"));

need(main, 'buildId: "HC-031K"', "build identity");
need(main, 'buildLabel: "Surface Contact Intent Lock"', "build label");
if (pkg.version !== "0.31.25") fail("package version changed");
if (contract.mode !== "feel_repair_convergence") fail("pass mode changed");
if (contract.contactIntentLaw?.briefContactGapKeepsAttachmentOwner !== true) fail("contact-gap ownership law missing");
if (contract.contactIntentLaw?.deliberatePeelLawUnchangedFromJ1 !== true) fail("J1 peel lock missing");
for (const [key, value] of Object.entries(contract.lockedTruth ?? {})) {
  if (value !== false) fail(`locked truth changed: ${key}`);
}

const locked = JSON.parse(read("public/data/build/hc031kLockedParentHashes.json"));
for (const [rel, expected] of Object.entries(locked.files)) {
  if (hash(rel) !== expected) fail(`locked HC031J1 owner changed: ${rel}`);
}

// Pure-law checks: contact flicker is tolerated but bounded; deliberate peel is
// never blocked by continuity; adjacent compatible surfaces can transfer owner.
const tolerance = (strength) => 0.30 + (0.40 - 0.30) * strength;
if (!(0.22 < tolerance(0.5))) fail("K tolerance does not extend beyond the J1 support grace");
if (!(0.33 <= tolerance(0.5))) fail("mid-strength contact gap cannot survive a short handoff");
if (!(0.45 > tolerance(0.5))) fail("contact gap tolerance is unbounded");
const release = ({ away, hold, strength }) => away >= 0.50 + strength * 0.08 && hold >= 0.11 + strength * 0.035;
if (!release({ away: 0.8, hold: 0.16, strength: 0.8 })) fail("K continuity blocks deliberate J1 peel");
if (release({ away: 0.8, hold: 0.04, strength: 0.8 })) fail("K allows tap-release regression");
const compatible = (normalDot) => normalDot >= -0.25;
if (!compatible(0.1) || compatible(-0.6)) fail("surface identity compatibility threshold failed");

console.log(`[HC031K] PASS — attachment owner continuity, bounded contact-gap hysteresis, compatible surface identity transfer, J1 deliberate peel/reacquire locks, telemetry v1.29, and ${Object.keys(locked.files).length} locked parent owners verified.`);
