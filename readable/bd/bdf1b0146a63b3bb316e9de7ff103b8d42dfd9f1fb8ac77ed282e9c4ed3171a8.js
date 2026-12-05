import { StartupFlowRegistry } from "../authored/flow/StartupFlowRegistry.js";
import { StartupCameraRegistry } from "../authored/camera/StartupCameraRegistry.js";
import { StartupTextRegistry } from "../authored/text/StartupTextRegistry.js";
import { StartupEntityRegistry } from "../authored/entities/StartupEntityRegistry.js";
import { TutorialSurfaceRegistry } from "../authored/world/TutorialSurfaceRegistry.js";
import { ThresholdFlowRegistry } from "../authored/flow/ThresholdFlowRegistry.js";
import { ThresholdCameraRegistry } from "../authored/camera/ThresholdCameraRegistry.js";
import { ThresholdTextRegistry } from "../authored/text/ThresholdTextRegistry.js";
import { GuideThresholdRegistry } from "../authored/world/GuideThresholdRegistry.js";
import { HubChamberRegistry } from "../authored/world/HubChamberRegistry.js";
import { HubTextRegistry } from "../authored/text/HubTextRegistry.js";
import { HubCameraRegistry } from "../authored/camera/HubCameraRegistry.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`[V3StartupSlice] ${message}`);
  }
}

export function validateV3StartupSlice() {
  assert(typeof StartupFlowRegistry.title?.title === "string", "Missing title text");
  assert(typeof StartupFlowRegistry.title?.subtitle === "string", "Missing title subtitle");
  assert(typeof StartupFlowRegistry.introFall?.duration === "number", "Missing intro duration");
  assert(typeof StartupFlowRegistry.tutorialSurface?.guideRevealTime === "number", "Missing guide reveal time");
  assert(typeof StartupFlowRegistry.tutorialSurface?.gathererRevealTime === "number", "Missing gatherer reveal time");

  assert(!!StartupCameraRegistry.title?.position, "Missing title camera");
  assert(!!StartupCameraRegistry.introFall?.start, "Missing intro start camera");
  assert(!!StartupCameraRegistry.introFall?.end, "Missing intro end camera");
  assert(!!StartupCameraRegistry.tutorialSurface?.offset, "Missing tutorial camera");

  assert(typeof StartupTextRegistry.intro?.line === "string", "Missing intro text");
  assert(typeof StartupTextRegistry.tutorialSurface?.stageName === "string", "Missing tutorial stage name");
  assert(typeof StartupTextRegistry.tutorialSurface?.firstHint === "string", "Missing tutorial first hint");

  assert(!!StartupEntityRegistry.guide?.spawn, "Missing guide spawn");
  assert(!!StartupEntityRegistry.gatherer?.spawn, "Missing gatherer spawn");

  assert(!!TutorialSurfaceRegistry.playerSpawn, "Missing tutorial player spawn");
  assert(Array.isArray(TutorialSurfaceRegistry.nutrients), "Tutorial nutrients must be an array");
  assert(!!TutorialSurfaceRegistry.thresholdTease, "Missing tutorial threshold tease");
  assert(!!TutorialSurfaceRegistry.tutorialObjective?.steps, "Missing tutorial objective steps");

  assert(typeof ThresholdFlowRegistry.tutorialSurfaceExit?.triggerRadius === "number", "Missing tutorial exit trigger radius");
  assert(typeof ThresholdFlowRegistry.guideThresholdExit?.triggerRadius === "number", "Missing guide threshold exit trigger radius");

  assert(!!ThresholdCameraRegistry.guideThreshold?.offset, "Missing guide threshold camera offset");
  assert(!!ThresholdCameraRegistry.thresholdTransition?.start, "Missing threshold transition start");
  assert(!!ThresholdCameraRegistry.thresholdTransition?.end, "Missing threshold transition end");

  assert(typeof ThresholdTextRegistry.guideThreshold?.stageName === "string", "Missing guide threshold stage name");
  assert(typeof ThresholdTextRegistry.guideThreshold?.hint === "string", "Missing guide threshold hint");

  assert(!!GuideThresholdRegistry.playerSpawn, "Missing guide threshold player spawn");
  assert(Array.isArray(GuideThresholdRegistry.thresholdLineNodes), "Guide threshold line nodes must be an array");
  assert(!!GuideThresholdRegistry.exitMarker, "Missing guide threshold exit marker");

  assert(!!HubChamberRegistry.playerSpawn, "Missing hub chamber player spawn");
  assert(Array.isArray(HubChamberRegistry.routeMarkers), "Hub route markers must be an array");
  assert(HubChamberRegistry.routeMarkers.length >= 3, "Hub chamber needs at least 3 route markers");

  assert(typeof HubTextRegistry.stageName === "string", "Missing hub stage name");
  assert(typeof HubTextRegistry.objectiveTitle === "string", "Missing hub objective title");
  assert(!!HubCameraRegistry.hubChamber?.offset, "Missing hub chamber camera");
  assert(!!HubCameraRegistry.hubTransition?.start, "Missing hub transition start");
  assert(!!HubCameraRegistry.hubTransition?.end, "Missing hub transition end");

  return true;
}