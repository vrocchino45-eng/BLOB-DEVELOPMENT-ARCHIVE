export class DebugOverlaySystem {
  constructor(app) {
    this.app = app;
    this.el = null;
  }

  ensureMounted() {
    if (this.el) return;

    const el = document.createElement("div");
    this.el = el;

    el.style.position = "fixed";
    el.style.left = "12px";
    el.style.bottom = "12px";
    el.style.zIndex = "9998";
    el.style.background = "rgba(0,0,0,0.45)";
    el.style.color = "#dff7ff";
    el.style.padding = "8px 10px";
    el.style.fontSize = "12px";
    el.style.border = "1px solid rgba(255,255,255,0.12)";
    el.style.borderRadius = "8px";
    el.style.pointerEvents = "none";
    document.body.appendChild(el);
  }

  update() {
    this.ensureMounted();

    const a = this.app;
    const version = a.contentVersion || "V1";

    const passAContain = a.v2ContainmentState ? ` | contain=${Math.round(a.v2ContainmentState.distance)}` : "";
    const passAWeather = a.v2BloomWeatherState ? ` | weather=${a.v2BloomWeatherState.contacts}/${a.v2BloomWeatherState.totalZones}` : "";
    const passAAuthority = a.v2AuthorityState ? ` | authority=${Math.round(a.v2AuthorityState.distance)}` : "";
    const passAReciprocal = a.v2ReciprocalState ? ` | reciprocal=${Math.round(a.v2ReciprocalState.leftDist)}/${Math.round(a.v2ReciprocalState.rightDist)}` : "";

    const passBResonance = a.v2ResonanceState ? ` | resonance=${a.v2ResonanceState.nearestIndex + 1}/${a.v2ResonanceState.totalNodes}` : "";
    const passBPressure = a.v2PressureState ? ` | pressure=${Math.round(a.v2PressureState.distance)}` : "";
    const passBRidges = a.v2RidgeState ? ` | ridges=${a.v2RidgeState.contacts}/${a.v2RidgeState.totalZones}` : "";
    const passBLabor = a.v2LaborState ? ` | labor=${a.v2LaborState.nearestIndex + 1}/${a.v2LaborState.totalAnchors}` : "";
    const passBOctave = a.v2OctaveState ? ` | octave=${a.v2OctaveState.contacts}/${a.v2OctaveState.totalPoints}` : "";

    const overlayExit = a.exitInRange?.userData?.overlay ? ` | overlayExit=${a.exitInRange.userData.overlayLabel}` : "";

    this.el.textContent =
      `ver=${version} | stage=${a.stage?.id || "none"}${passAContain}${passAWeather}${passAAuthority}${passAReciprocal}${passBResonance}${passBPressure}${passBRidges}${passBLabor}${passBOctave}${overlayExit}`;
  }
}
