export class SandboxUI {
  constructor(overlayEl, hudEl, sandboxState, sandboxWorld) {
    this.overlayEl = overlayEl;
    this.hudEl = hudEl;
    this.state = sandboxState;
    this.world = sandboxWorld;
  }

  render() {
    const s = this.state.get();
    const data = this.state.data;
    const quad = s.world.quadrants.find((q) => q.id === s.selectedQuadrantId);
    const weights = this.world.getLastWeights();
    const resolvedCore = this.state.getResolvedCoreProfile();
    const resolvedOrbiters = this.state.getResolvedOrbiterProfiles();
    const resolvedAbility = this.state.getResolvedPulseAbility();
    const customPresets = this.state.getCustomPresets();
    const orbiterSlots = Math.max(0, Number(resolvedCore?.orbiterSlots ?? 0));
    const layer = quad?.layerConfig || {};
    const activePortCount = clampInt(layer.portCount ?? 3, 0, 12);
    const socketCounts = this.world.getSocketCounts();

    const dominantQuad = getDominantQuadrant(weights, s.world.quadrants);
    const dominantRegion = data.index.regionsById[dominantQuad?.regionId];
    const dominantChamber = data.index.chambersById[dominantQuad?.chamberId];

    const activeTab = s.ui.activeBuilderTab;
    const activeSubtabs = s.ui.activeSubtabs || {};
    const activeAct = this.state.getActiveAct();
    const activeRegionMeta = this.state.getActiveRegion();
    const activeChamberMeta = this.state.getActiveChamber();

    this.overlayEl.innerHTML = `
      <div class="builder-shell ${s.ui.builderCollapsed ? "builder-collapsed" : ""}">
        <div class="builder-head">
  ${
    s.ui.builderCollapsed
      ? ""
      : `
        <div>
          <div class="panel-title">BLOB SANDBOX OPENWORLD</div>
          <div class="subtle">Authoring surface</div>
        </div>
      `
  }
  <button
    id="builder-toggle"
    class="icon-btn"
    aria-expanded="${!s.ui.builderCollapsed}"
    title="${s.ui.builderCollapsed ? "Open builder" : "Collapse builder"}"
  >
    ${s.ui.builderCollapsed ? "+" : "−"}
  </button>
</div>

        ${
          s.ui.builderCollapsed
          ? `
          <div class="builder-collapsed-body"></div>
          `
          : `
          <div id="builder-body" class="builder-body builder-body-large">
            <div class="builder-main-grid">
              <div class="builder-left">
                <div class="builder-tabs builder-tabs-wide">
                  ${tabBtn("preset", "Preset", activeTab)}
                  ${tabBtn("world", "World", activeTab)}
                  ${tabBtn("region", "Region", activeTab)}
                  ${tabBtn("chamber", "Chamber", activeTab)}
                  ${tabBtn("entities", "Entities", activeTab)}
                  ${tabBtn("core", "Core", activeTab)}
                  ${tabBtn("abilities", "Abilities", activeTab)}
                  ${tabBtn("controls", "Controls", activeTab)}
                  ${tabBtn("camera", "Camera", activeTab)}
                  ${tabBtn("orbiters", "Orbiters", activeTab)}
                </div>

                <div class="builder-subtabs builder-subtabs-wide">
                  ${getSubtabsMarkup(activeTab, activeSubtabs)}
                </div>

                <div class="builder-panels">
                  ${activeTab === "preset" ? getPresetPanel(customPresets, data, s) : ""}
                  ${activeTab === "world" ? getWorldPanel(s, activeSubtabs.world, data, activeAct, activeRegionMeta) : ""}
                  ${activeTab === "region" ? getRegionPanel(s, quad, data, activeSubtabs.region, activePortCount, activeAct, activeRegionMeta) : ""}
                  ${activeTab === "chamber" ? getChamberPanel(data, quad, activeSubtabs.chamber, activeRegionMeta, activeChamberMeta) : ""}
                  ${activeTab === "entities" ? getEntitiesPanel(data, quad, activeSubtabs.entities) : ""}
                  ${activeTab === "core" ? getCorePanel(s, data, resolvedCore, activeSubtabs.core) : ""}
                  ${activeTab === "abilities" ? getAbilitiesPanel(data, resolvedAbility, activeSubtabs.abilities) : ""}
                  ${activeTab === "controls" ? getControlsPanel(data, s, activeSubtabs.controls) : ""}
                  ${activeTab === "camera" ? getCameraPanel(s, activeSubtabs.camera) : ""}
                  ${activeTab === "orbiters" ? getOrbitersPanel(data, s, orbiterSlots) : ""}
                </div>
              </div>

              <div class="builder-right">
                ${getDiagramPanel(activeTab, s, data, quad, weights, layer, resolvedCore, resolvedAbility, resolvedOrbiters, dominantRegion, dominantChamber, socketCounts)}
              </div>
            </div>
          </div>
        `
        }
      </div>
    `;

    this.hudEl.innerHTML = `
      <div class="runtime-shell ${s.ui.hudCollapsed ? "runtime-collapsed" : ""}">
        <div class="runtime-head">
          <div>
            <div class="panel-title runtime-title">Runtime HUD</div>
            <div class="subtle">Compact inspector</div>
          </div>
          <button id="runtime-toggle" class="icon-btn" aria-expanded="${!s.ui.hudCollapsed}" title="Collapse HUD">
            ${s.ui.hudCollapsed ? "+" : "−"}
          </button>
        </div>

        ${
          s.ui.hudCollapsed
            ? ""
            : `
          <div id="runtime-body" class="runtime-body">
            <div class="runtime-badges">
              ${Object.entries(weights)
                .map(
                  ([id, w]) => `<span class="badge compact-badge">${id}: ${Number(w).toFixed(2)}</span>`
                )
                .join("")}
            </div>

            <div class="runtime-grid">
              <div class="runtime-card"><div class="runtime-card-title">Act</div><div class="runtime-card-body">${activeAct?.name ?? "n/a"}</div></div>
              <div class="runtime-card"><div class="runtime-card-title">Authored Region</div><div class="runtime-card-body">${activeRegionMeta?.name ?? "n/a"}<br/>${activeRegionMeta?.stageType ?? "n/a"}</div></div>
              <div class="runtime-card"><div class="runtime-card-title">Authored Chamber</div><div class="runtime-card-body">${activeChamberMeta?.name ?? "n/a"}</div></div>
              <div class="runtime-card">
                <div class="runtime-card-title">Position</div>
                <div class="runtime-card-body">
                  P ${s.player.x.toFixed(1)}, ${s.player.z.toFixed(1)}<br/>
                  S ${Number(s.world.playerSpawn?.x ?? 0).toFixed(1)}, ${Number(s.world.playerSpawn?.z ?? 0).toFixed(1)}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Dominant</div>
                <div class="runtime-card-body">
                  ${dominantRegion?.name ?? dominantQuad?.regionId ?? "n/a"}<br/>
                  ${dominantChamber?.name ?? dominantQuad?.chamberId ?? "n/a"}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Core</div>
                <div class="runtime-card-body">
                  ${resolvedCore?.name ?? "n/a"}<br/>
                  Size ${Number(resolvedCore?.size ?? 0).toFixed(2)} · Res ${Number(
                    resolvedCore?.resonance ?? 0
                  ).toFixed(2)}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Ability</div>
                <div class="runtime-card-body">
                  ${resolvedAbility.name}<br/>
                  R ${Number(resolvedAbility.radius ?? 1).toFixed(2)} · S ${Number(
                    resolvedAbility.speed ?? 1
                  ).toFixed(2)}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Layer Anatomy</div>
                <div class="runtime-card-body">
                  Shells ${Number(layer.shellCount ?? 3)}<br/>
                  Ports ${activePortCount}<br/>
                  Cut ${layer.cutawayEnabled ? "On" : "Off"} · Explode ${layer.explodeEnabled ? "On" : "Off"}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Socket Roles</div>
                <div class="runtime-card-body">
                  ${summarizePortRoles(layer.portAssignments, activePortCount)}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Socket Objects</div>
                <div class="runtime-card-body">
                  Orbiter ${socketCounts.orbiter}<br/>
                  Relic ${socketCounts.relic}<br/>
                  Entrance ${socketCounts.entrance}
                </div>
              </div>

              <div class="runtime-card">
                <div class="runtime-card-title">Active Counts</div>
                <div class="runtime-card-body">
                  Entities ${this.world.getEntityCount()}<br/>
                  Orbiters ${this.world.getOrbiterCount()}
                </div>
              </div>
            </div>
          </div>
        `
        }
      </div>
    `;

    this.bindEvents(s, quad, activePortCount, orbiterSlots);
this.bindDiagramInteractions(activeTab, s, quad, activePortCount);
this.bindDiagramDragInteractions(activeTab, s, quad);
this.bindWorldDiagramAdvancedInteractions(activeTab, s);
this.bindCoreDiagramInteractions(activeTab, s, resolvedCore);
this.bindAbilityDiagramInteractions(activeTab, s, resolvedAbility);
this.bindCameraDiagramAdvancedInteractions(activeTab, s);
this.restoreBuilderScroll();
  }

  bindEvents(s, quad, activePortCount, orbiterSlots) {
    bindSelect("preset-select", (v) => this.state.loadPreset(v));
    bindSelect("custom-preset-select", (v) => {
      if (v) this.state.loadCustomPreset(v);
    });

    bindSelect("world-act-select", (v) => this.state.setSelectedAct(v));
    bindSelect("world-region-select", (v) => this.state.setSelectedRegion(v));
    bindSelect("chamber-authored-select", (v) => this.state.setSelectedChamber(v));

    bindSelect("quadrant-select", (v) => this.state.setSelectedQuadrant(v));
    bindInput("center-x", (v) =>
      this.state.updateSelectedQuadrant({
        center: { ...quad.center, x: Number(v) }
      })
    );
    bindInput("center-z", (v) =>
      this.state.updateSelectedQuadrant({
        center: { ...quad.center, z: Number(v) }
      })
    );
    bindInput("radius", (v) =>
      this.state.updateSelectedQuadrant({ radius: Number(v) })
    );
    bindInput("falloff", (v) =>
      this.state.updateSelectedQuadrant({ falloff: Number(v) })
    );

    bindRange("entity-density-input", "entity-density-readout", (v) =>
      this.state.updateSelectedQuadrant({ entityDensity: Number(v) })
    );
    bindRange("visual-intensity-input", "visual-intensity-readout", (v) =>
      this.state.updateSelectedQuadrant({ visualIntensity: Number(v) })
    );

    bindRange("blend-softness-input", "blend-softness-readout", (v) =>
      this.state.setBlendSoftness(Number(v))
    );

    bindInput("spawn-x", (v) =>
      this.state.setPlayerSpawn(Number(v), Number(document.getElementById("spawn-z")?.value ?? 0))
    );
    bindInput("spawn-z", (v) =>
      this.state.setPlayerSpawn(Number(document.getElementById("spawn-x")?.value ?? 0), Number(v))
    );

    bindSelect("region-select", (v) =>
      this.state.updateSelectedQuadrant({ regionId: v })
    );
    bindSelect("chamber-select", (v) =>
      this.state.updateSelectedQuadrant({ chamberId: v })
    );
    bindSelect("material-select", (v) =>
      this.state.updateSelectedQuadrant({ materialId: v })
    );
    bindSelect("lighting-select", (v) =>
      this.state.updateSelectedQuadrant({ lightingId: v })
    );

    bindSelect("layer-outer-material", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { outerMaterialId: v } })
    );
    bindSelect("layer-mid-material", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { midMaterialId: v } })
    );
    bindSelect("layer-core-material", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { coreMaterialId: v } })
    );

    bindInput("layer-shell-count", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { shellCount: Number(v) } })
    );
    bindCheckbox("layer-cutaway-enabled", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { cutawayEnabled: v } })
    );
    bindRange("layer-cutaway-ratio", "layer-cutaway-ratio-readout", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { cutawayRatio: Number(v) } })
    );
    bindRange("layer-cutaway-direction", "layer-cutaway-direction-readout", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { cutawayDirectionDeg: Number(v) } })
    );
    bindCheckbox("layer-explode-enabled", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { explodeEnabled: v } })
    );
    bindRange("layer-explode-amount", "layer-explode-amount-readout", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { explodeAmount: Number(v) } })
    );

    bindInput("layer-port-count", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { portCount: Number(v) } })
    );
    bindRange("layer-port-size", "layer-port-size-readout", (v) =>
      this.state.updateSelectedQuadrant({ layerConfig: { portSize: Number(v) } })
    );

    for (let i = 0; i < activePortCount; i += 1) {
      bindSelect(`layer-port-role-${i}`, (v) =>
        this.state.setSelectedQuadrantPortAssignment(i, v)
      );
    }

    bindSelect("core-select", (v) => this.state.setCoreId(v));
    bindRange("core-size-input", "core-size-readout", (v) =>
      this.state.setCoreOverride("size", Number(v))
    );
    bindRange("core-stability-input", "core-stability-readout", (v) =>
      this.state.setCoreOverride("stability", Number(v))
    );
    bindRange("core-resonance-input", "core-resonance-readout", (v) =>
      this.state.setCoreOverride("resonance", Number(v))
    );

    bindSelect("ability-select", (v) => this.state.setAbilityId(v));
    bindRange("pulse-radius-input", "pulse-radius-readout", (v) =>
      this.state.setPulseConfig("radius", Number(v))
    );
    bindRange("pulse-speed-input", "pulse-speed-readout", (v) =>
      this.state.setPulseConfig("speed", Number(v))
    );
    bindSelect("pulse-color-select", (v) =>
      this.state.setPulseConfig("colorFamily", v)
    );
    bindSelect("pulse-mode-select", (v) =>
      this.state.setPulseConfig("interactionMode", v)
    );

    bindSelect("controls-select", (v) => this.state.setControlProfileId(v));

    bindSelect("camera-behavior-select", (v) => this.state.setCameraConfig("behavior", v));
bindSelect("camera-mode-select", (v) => this.state.setCameraConfig("mode", v));
bindSelect("camera-cinematic-select", (v) => this.state.setCameraConfig("cinematicPreset", v));
bindSelect("camera-aspect-select", (v) => this.state.setCameraConfig("aspectRatioPreset", v));
bindCheckbox("camera-frameguide-toggle", (v) =>
  this.state.setCameraConfig("showFrameGuide", v)
);
bindCheckbox("camera-safeframe-toggle", (v) =>
  this.state.setCameraConfig("showSafeFrame", v)
);

bindCheckbox("camera-letterbox-toggle", (v) =>
  this.state.setCameraConfig("showLetterbox", v)
);
bindSelect("camera-targetlock-select", (v) =>
  this.state.setCameraConfig("targetLock", v)
);
bindRange("camera-manualyaw-input", "camera-manualyaw-readout", (v) =>
  this.state.setCameraConfig("manualYaw", Number(v))
);
bindRange("camera-manualpitch-input", "camera-manualpitch-readout", (v) =>
  this.state.setCameraConfig("manualPitch", Number(v))
);
bindSelect("camera-shot-select", (v) =>
  this.state.setCameraConfig("activeShotPresetId", v)
);

document.getElementById("camera-save-shot")?.addEventListener("click", () => {
  const name = document.getElementById("camera-shot-name-input")?.value || "";
  this.state.saveCameraShotPreset(name);
});

document.getElementById("camera-load-shot")?.addEventListener("click", () => {
  const shotId = document.getElementById("camera-shot-select")?.value || "";
  if (shotId) this.state.loadCameraShotPreset(shotId);
});

document.getElementById("camera-apply-shot-default")?.addEventListener("click", () => {
  this.state.setCameraConfig("behavior", "dynamic");
  this.state.setCameraConfig("mode", "third_person");
  this.state.setCameraConfig("distance", 16);
  this.state.setCameraConfig("height", 9);
  this.state.setCameraConfig("followSmoothing", 0.12);
  this.state.setCameraConfig("targetLock", "player");
  this.state.setCameraConfig("cinematicPreset", "drift_observe");
});

document.getElementById("camera-apply-shot-god")?.addEventListener("click", () => {
  this.state.setCameraConfig("behavior", "dynamic");
  this.state.setCameraConfig("mode", "cinematic");
  this.state.setCameraConfig("cinematicPreset", "high_god");
  this.state.setCameraConfig("targetLock", "player");
  this.state.setCameraConfig("worldZoom", 56);
});

document.getElementById("camera-apply-shot-close")?.addEventListener("click", () => {
  this.state.setCameraConfig("behavior", "dynamic");
  this.state.setCameraConfig("mode", "cinematic");
  this.state.setCameraConfig("cinematicPreset", "tracking_close");
  this.state.setCameraConfig("targetLock", "player");
});

document.getElementById("camera-apply-shot-world")?.addEventListener("click", () => {
  this.state.setCameraConfig("behavior", "manual");
  this.state.setCameraConfig("mode", "world_manual");
  this.state.setCameraConfig("targetLock", "player");
  this.state.setCameraConfig("worldZoom", 72);
  this.state.setCameraConfig("manualYaw", 0.8);
  this.state.setCameraConfig("manualPitch", 0.72);
});


bindRange("camera-distance-input", "camera-distance-readout", (v) =>
  this.state.setCameraConfig("distance", Number(v))
);
bindRange("camera-height-input", "camera-height-readout", (v) =>
  this.state.setCameraConfig("height", Number(v))
);
bindRange("camera-smoothing-input", "camera-smoothing-readout", (v) =>
  this.state.setCameraConfig("followSmoothing", Number(v))
);
bindRange("camera-zoom-input", "camera-zoom-readout", (v) =>
  this.state.setCameraConfig("zoom", Number(v))
);
bindRange("camera-worldzoom-input", "camera-worldzoom-readout", (v) =>
  this.state.setCameraConfig("worldZoom", Number(v))
);

bindInput("camera-manual-x-input", (v) =>
  this.state.setCameraConfig("manualX", Number(v))
);
bindInput("camera-manual-y-input", (v) =>
  this.state.setCameraConfig("manualY", Number(v))
);
bindInput("camera-manual-z-input", (v) =>
  this.state.setCameraConfig("manualZ", Number(v))
);

bindInput("camera-look-x-input", (v) =>
  this.state.setCameraConfig("manualLookX", Number(v))
);
bindInput("camera-look-y-input", (v) =>
  this.state.setCameraConfig("manualLookY", Number(v))
);
bindInput("camera-look-z-input", (v) =>
  this.state.setCameraConfig("manualLookZ", Number(v))
);

    for (let i = 0; i < orbiterSlots; i += 1) {
      bindSelect(`orbiter-slot-${i}`, (v) => this.state.setOrbiterAt(i, v));
    }

    bindSelect("preview-mode-select", (v) => this.state.setPreviewMode(v));
    bindSelect("preview-focus-select", (v) => this.state.setPreviewFocusQuadrant(v));

    bindCheckbox("preview-centers", (v) => this.state.setPreviewFlag("showRegionCenters", v));
    bindCheckbox("preview-contours", (v) => this.state.setPreviewFlag("showRegionContours", v));
    bindCheckbox("preview-entities", (v) => this.state.setPreviewFlag("showEntities", v));
    bindCheckbox("preview-orbiters", (v) => this.state.setPreviewFlag("showOrbiters", v));
    bindCheckbox("preview-spawn", (v) => this.state.setPreviewFlag("showSpawnMarker", v));

    (s.world.quadrants || []).forEach((region) => {
      bindCheckbox(`preview-visible-${region.id}`, () => {
        this.state.togglePreviewQuadrant(region.id);
      });
    });

    document.getElementById("clear-orbiters")?.addEventListener("click", () =>
      this.state.clearOrbiters()
    );
    document.getElementById("save-local")?.addEventListener("click", () =>
      this.state.savePresetToLocal()
    );
    document.getElementById("load-local")?.addEventListener("click", () =>
      this.state.loadPresetFromLocal()
    );
    document.getElementById("set-current-as-spawn")?.addEventListener("click", () =>
      this.state.snapCurrentPlayerToSpawn()
    );
    document.getElementById("respawn-player")?.addEventListener("click", () =>
      this.state.respawnPlayerAtSpawn()
    );
    document.getElementById("save-custom")?.addEventListener("click", () => {
      const name = document.getElementById("preset-name-input")?.value || "";
      this.state.saveCustomPreset(name);
    });
    document.getElementById("duplicate-preset")?.addEventListener("click", () => {
      const name = document.getElementById("preset-name-input")?.value || "";
      this.state.duplicateActivePreset(name);
    });
    document.getElementById("rename-custom")?.addEventListener("click", () => {
      const name = document.getElementById("preset-name-input")?.value || "";
      const id = document.getElementById("custom-preset-select")?.value || "";
      if (id) this.state.renameCustomPreset(id, name);
    });
    document.getElementById("load-custom")?.addEventListener("click", () => {
      const id = document.getElementById("custom-preset-select")?.value || "";
      if (id) this.state.loadCustomPreset(id);
    });

    bindBuilderTabs(this.state);
    bindBuilderSubtabs(this.state);
    bindCollapseState("builder-toggle", !s.ui.builderCollapsed, (expanded) =>
      this.state.setBuilderCollapsed(!expanded)
    );
    bindCollapseState("runtime-toggle", !s.ui.hudCollapsed, (expanded) =>
      this.state.setHudCollapsed(!expanded)
    );

    const body = document.getElementById("builder-body");
    if (body) {
      body.addEventListener("scroll", () => {
        this.state.setBuilderScrollTop(body.scrollTop);
      });
    }
  }

  bindDiagramInteractions(activeTab, s, quad, activePortCount) {
    if (activeTab === "world") {
      (s.world.quadrants || []).forEach((region) => {
        const hit = document.getElementById(`diagram-world-${region.id}`);
        if (!hit) return;

      hit.addEventListener("click", () => {
        this.state.setSelectedQuadrant(region.id);
        this.state.setPreviewFocusQuadrant(region.id);
        this.state.setActiveBuilderTab("region");
        this.state.setActiveBuilderSubtab("region", "shape");
        });  
      });
    }

    if (activeTab === "region") {
      for (let i = 0; i < activePortCount; i += 1) {
        const hit = document.getElementById(`diagram-port-hit-${i}`);
        if (!hit) continue;

        hit.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();

          this.state.setActiveBuilderSubtab("region", "layers");

          const current = quad?.layerConfig?.portAssignments?.[i] ?? "empty";
          const next = nextPortRole(current);
          this.state.setSelectedQuadrantPortAssignment(i, next);
      });
      }
    }
  }

   bindDiagramDragInteractions(activeTab, s, quad) {
    if (activeTab === "world") {
      const svg = document.getElementById("diagram-world-svg");
      if (!svg) return;

      let draggingRegionId = null;

      const getPoint = (event) => {
        const rect = svg.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 360;
        const y = ((event.clientY - rect.top) / rect.height) * 360;
        return { x, y };
      };

      const toWorld = (point) => {
        return {
          x: clamp((point.x - 180) / 1.2, -120, 120),
          z: clamp((point.y - 180) / 1.2, -120, 120)
        };
      };

      (s.world.quadrants || []).forEach((region) => {
        const hit = document.getElementById(`diagram-world-center-${region.id}`);
        if (!hit) return;

        hit.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          draggingRegionId = region.id;
          hit.setPointerCapture?.(event.pointerId);
        });
      });

      const handleMove = (event) => {
        if (!draggingRegionId) return;
        const point = getPoint(event);
        const worldPoint = toWorld(point);

        if (draggingRegionId === s.selectedQuadrantId) {
          this.state.updateSelectedQuadrant({
            center: { x: worldPoint.x, z: worldPoint.z }
          });
        } else {
          const current = this.state.get();
          const target = current.world.quadrants.find((q) => q.id === draggingRegionId);
          if (!target) return;

          target.center = { x: worldPoint.x, z: worldPoint.z };
          this.state.emit();
        }
      };

      const handleUp = () => {
        draggingRegionId = null;
      };

      svg.addEventListener("pointermove", handleMove);
      svg.addEventListener("pointerup", handleUp);
      svg.addEventListener("pointerleave", handleUp);
    }

    if (activeTab === "camera") {
      const svg = document.getElementById("diagram-camera-svg");
      const handle = document.getElementById("diagram-camera-handle");
      if (!svg || !handle) return;

      let dragging = false;

      const getPoint = (event) => {
        const rect = svg.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 360;
        const y = ((event.clientY - rect.top) / rect.height) * 360;
        return { x, y };
      };

      const applyCameraFromPoint = (point) => {
      const dx = clamp(point.x - 180, 20, 140);
      const dy = clamp(220 - point.y, 10, 190);

      const distance = clamp(dx / 4.5, 4, 32);
      const height = clamp(dy / 12, 1, 16);

      this.state.setCameraConfig("distance", distance);
      this.state.setCameraConfig("height", height);
    };

      handle.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        dragging = true;
        handle.setPointerCapture?.(event.pointerId);
      });

      svg.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        applyCameraFromPoint(getPoint(event));
      });

      const stop = () => {
        dragging = false;
      };

      svg.addEventListener("pointerup", stop);
      svg.addEventListener("pointerleave", stop);
    }
  }

  bindWorldDiagramAdvancedInteractions(activeTab, s) {
    if (activeTab !== "world") return;

    const svg = document.getElementById("diagram-world-svg");
    if (!svg) return;

    let dragMode = null;
    let dragRegionId = null;

    const getPoint = (event) => {
      const rect = svg.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 360,
        y: ((event.clientY - rect.top) / rect.height) * 360
      };
    };

    const toWorld = (point) => ({
      x: clamp((point.x - 180) / 1.2, -120, 120),
      z: clamp((point.y - 180) / 1.2, -120, 120)
    });

    const getRegion = (regionId) => {
      const current = this.state.get();
      return (current.world.quadrants || []).find((q) => q.id === regionId) || null;
    };

    (s.world.quadrants || []).forEach((region) => {
      const centerHit = document.getElementById(`diagram-world-center-${region.id}`);
      const radiusHit = document.getElementById(`diagram-world-radius-${region.id}`);

      if (centerHit) {
        centerHit.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          dragMode = "center";
          dragRegionId = region.id;
          centerHit.setPointerCapture?.(event.pointerId);
        });

        centerHit.addEventListener("dblclick", () => {
          this.state.setSelectedQuadrant(region.id);
          this.state.updateSelectedQuadrant({
            center: defaultRegionCenter(region.id),
            radius: 60,
            falloff: 1
          });
        });
      }

      if (radiusHit) {
        radiusHit.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          dragMode = "radius";
          dragRegionId = region.id;
          radiusHit.setPointerCapture?.(event.pointerId);
        });
      }
    });

    svg.addEventListener("pointermove", (event) => {
      if (!dragMode || !dragRegionId) return;

      const point = getPoint(event);
      const worldPoint = toWorld(point);
      const region = getRegion(dragRegionId);
      if (!region) return;

      if (dragMode === "center") {
        if (dragRegionId !== this.state.get().selectedQuadrantId) {
          this.state.setSelectedQuadrant(dragRegionId);
        }

        this.state.updateSelectedQuadrant({
          center: {
            x: worldPoint.x,
            z: worldPoint.z
          }
        });
        return;
      }

      if (dragMode === "radius") {
        if (dragRegionId !== this.state.get().selectedQuadrantId) {
          this.state.setSelectedQuadrant(dragRegionId);
        }

        const dx = worldPoint.x - Number(region.center?.x ?? 0);
        const dz = worldPoint.z - Number(region.center?.z ?? 0);
        const radius = clamp(Math.sqrt(dx * dx + dz * dz), 8, 120);

        this.state.updateSelectedQuadrant({
          radius
        });
      }
    });

    const stop = () => {
      dragMode = null;
      dragRegionId = null;
    };

    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointerleave", stop);
  }

  bindCameraDiagramAdvancedInteractions(activeTab, s) {
    if (activeTab !== "camera") return;

    const svg = document.getElementById("diagram-camera-svg");
    if (!svg) return;

    let dragging = false;

    const getPoint = (event) => {
      const rect = svg.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 360,
        y: ((event.clientY - rect.top) / rect.height) * 360
      };
    };

    const applyPoint = (point) => {
      const cam = this.state.get().cameraState || {};
      const mode = cam.mode ?? "third_person";

      if (mode === "world_manual") {
        const dx = point.x - 180;
        const dy = point.y - 180;

        const yaw = Math.atan2(dy, dx);
        const distanceFromCenter = Math.sqrt(dx * dx + dy * dy);
        const pitch = clamp(1.2 - distanceFromCenter / 120, -1.0, 1.0);

        this.state.setCameraConfig("manualYaw", yaw);
        this.state.setCameraConfig("manualPitch", pitch);
        return;
      }

      const dx = clamp(point.x - 180, 20, 150);
      const dy = clamp(260 - point.y, 10, 220);

      this.state.setCameraConfig("distance", clamp(dx / 4.8, 4, 32));
      this.state.setCameraConfig("height", clamp(dy / 12, 1, 18));
    };

    svg.addEventListener("pointerdown", (event) => {
      dragging = true;
      applyPoint(getPoint(event));
    });

    svg.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      applyPoint(getPoint(event));
    });

    const stop = () => {
      dragging = false;
    };

    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointerleave", stop);

    svg.addEventListener("dblclick", () => {
      const cam = this.state.get().cameraState || {};
      const mode = cam.mode ?? "third_person";

      if (mode === "world_manual") {
        this.state.setCameraConfig("manualYaw", 0.8);
        this.state.setCameraConfig("manualPitch", 0.72);
        this.state.setCameraConfig("worldZoom", 72);
        return;
      }

      if (mode === "true_first_person") {
        this.state.setCameraConfig("distance", 0);
        this.state.setCameraConfig("height", 0.95);
        return;
      }

      if (mode === "aerial") {
        this.state.setCameraConfig("worldZoom", 42);
        return;
      }

      this.state.setCameraConfig("distance", 16);
      this.state.setCameraConfig("height", 9);
    });
  }

   bindCoreDiagramInteractions(activeTab, s, resolvedCore) {
    if (activeTab !== "core") return;

    const svg = document.getElementById("diagram-core-svg");
    if (!svg) return;

    let dragging = false;

    const getPoint = (event) => {
      const rect = svg.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 360,
        y: ((event.clientY - rect.top) / rect.height) * 360
      };
    };

    const applyPoint = (point) => {
      const nextSize = clamp((point.x - 70) / 90, 0.5, 2.5);
      const nextResonance = clamp((290 - point.y) / 160, 0, 1.5);

      this.state.setCoreOverride("size", nextSize);
      this.state.setCoreOverride("resonance", nextResonance);
    };

    svg.addEventListener("pointerdown", (event) => {
      dragging = true;
      applyPoint(getPoint(event));
    });

    svg.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      applyPoint(getPoint(event));
    });

    const stop = () => {
      dragging = false;
    };

    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointerleave", stop);

    svg.addEventListener("dblclick", () => {
      this.state.setCoreOverride("size", 1);
      this.state.setCoreOverride("resonance", 0.5);
    });
  }

   bindAbilityDiagramInteractions(activeTab, s, resolvedAbility) {
    if (activeTab !== "abilities") return;

    const svg = document.getElementById("diagram-ability-svg");
    if (!svg) return;

    let dragging = false;

    const getPoint = (event) => {
      const rect = svg.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 360,
        y: ((event.clientY - rect.top) / rect.height) * 360
      };
    };

    const applyPoint = (point) => {
      const nextRadius = clamp((point.x - 80) / 80, 0.5, 2.5);
      const nextSpeed = clamp((300 - point.y) / 95, 0.4, 2.4);

      this.state.setPulseConfig("radius", nextRadius);
      this.state.setPulseConfig("speed", nextSpeed);
    };

    svg.addEventListener("pointerdown", (event) => {
      dragging = true;
      applyPoint(getPoint(event));
    });

    svg.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      applyPoint(getPoint(event));
    });

    const stop = () => {
      dragging = false;
    };

    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointerleave", stop);

    svg.addEventListener("dblclick", () => {
      this.state.setPulseConfig("radius", 1);
      this.state.setPulseConfig("speed", 1);
    });
  }


  restoreBuilderScroll() {
    const body = document.getElementById("builder-body");
    if (!body) return;
    requestAnimationFrame(() => {
      body.scrollTop = this.state.get().ui.builderScrollTop || 0;
    });
  }
}

function getPresetPanel(customPresets, data, s) {
  return `
    <div class="group">
      <h3>Preset Library</h3>

      <div class="col">
        <label>Base preset</label>
        <select id="preset-select">
          ${data.presets
            .map(
              (p) => `
                <option value="${p.presetId}" ${s.activePresetId === p.presetId ? "selected" : ""}>
                  ${p.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Custom preset</label>
        <select id="custom-preset-select">
          <option value="">None</option>
          ${customPresets
            .map(
              (p) => `
                <option value="${p.customPresetId}" ${s.activeCustomPresetId === p.customPresetId ? "selected" : ""}>
                  ${p.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Preset name</label>
        <input id="preset-name-input" type="text" placeholder="Enter preset name" value="" />
      </div>

      <div class="row">
        <button id="save-custom">Save Custom</button>
        <button id="duplicate-preset" class="secondary">Duplicate</button>
      </div>

      <div class="row">
        <button id="rename-custom" class="secondary">Rename</button>
        <button id="load-custom" class="secondary">Load Custom</button>
      </div>

      <div class="row">
        <button id="save-local">Save Local</button>
        <button id="load-local" class="secondary">Load Local</button>
      </div>
    </div>
  `;
}

  function getWorldPanel(s, subtab, data, activeAct, activeRegionMeta) {
  const selectedQuad = (s.world.quadrants || []).find((q) => q.id === s.selectedQuadrantId);
  const acts = data.acts || [];
  const authoredRegions = activeAct ? (activeAct.regionIds || []).map((id) => data.index.regionsById[id]).filter(Boolean) : [];

  if (subtab === "spawn") {
    return `
      <div class="group">
        <h3>Act / Region Selection</h3>
        <div class="col">
          <label>Active Act</label>
          <select id="world-act-select">
            ${acts.map((act)=>`<option value="${act.actId}" ${act.actId===s.selectedActId?"selected":""}>${act.name}</option>`).join("")}
          </select>
        </div>
        <div class="col">
          <label>Authored Region</label>
          <select id="world-region-select">
            ${authoredRegions.map((region)=>`<option value="${region.regionId}" ${region.regionId===s.selectedRegionId?"selected":""}>${region.name}</option>`).join("")}
          </select>
        </div>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Runtime Zone</strong><br/>${selectedQuad?.id ?? "n/a"}</div>
          <div class="mini-card"><strong>Stage Type</strong><br/>${activeRegionMeta?.stageType ?? "n/a"}</div>
          <div class="mini-card"><strong>Spawn X</strong><br/>${Number(s.world.playerSpawn?.x ?? 0).toFixed(1)}</div>
          <div class="mini-card"><strong>Spawn Z</strong><br/>${Number(s.world.playerSpawn?.z ?? 0).toFixed(1)}</div>
        </div>
      </div>

      <div class="group">
        <h3>World Spawn + Blend</h3>
        <div class="row">
          <div class="col">
            <label>Spawn X</label>
            <input id="spawn-x" type="number" step="1" value="${s.world.playerSpawn?.x ?? 0}" />
          </div>
          <div class="col">
            <label>Spawn Z</label>
            <input id="spawn-z" type="number" step="1" value="${s.world.playerSpawn?.z ?? 0}" />
          </div>
        </div>
        <div class="row">
          <button id="set-current-as-spawn" class="secondary">Use Current Position</button>
          <button id="respawn-player" class="secondary">Respawn Player</button>
        </div>
        <div class="col">
          <label>Blend Softness · <span id="blend-softness-readout">${Number(
            s.world.blendSoftness ?? 1
          ).toFixed(2)}</span></label>
          <input id="blend-softness-input" type="range" min="0.4" max="2.2" step="0.05" value="${s.world.blendSoftness ?? 1}" />
        </div>
      </div>
    `;
  }

  if (subtab === "overlay") {
    return `
      <div class="group">
        <h3>World Preview Filters</h3>
        <label class="check-row"><input id="preview-centers" type="checkbox" ${s.preview.showRegionCenters ? "checked" : ""} /><span>Show shell anchors</span></label>
        <label class="check-row"><input id="preview-contours" type="checkbox" ${s.preview.showRegionContours ? "checked" : ""} /><span>Show guide bands</span></label>
        <label class="check-row"><input id="preview-entities" type="checkbox" ${s.preview.showEntities ? "checked" : ""} /><span>Show entities</span></label>
        <label class="check-row"><input id="preview-orbiters" type="checkbox" ${s.preview.showOrbiters ? "checked" : ""} /><span>Show orbiters</span></label>
        <label class="check-row"><input id="preview-spawn" type="checkbox" ${s.preview.showSpawnMarker ? "checked" : ""} /><span>Show spawn marker</span></label>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>World Visibility</h3>
      <div class="col">
        <label>Preview Mode</label>
        <select id="preview-mode-select">
          ${["all", "focus", "custom"].map((mode)=>`<option value="${mode}" ${s.preview.mode===mode?"selected":""}>${capitalize(mode)}</option>`).join("")}
        </select>
      </div>
      <div class="col">
        <label>Focus Region</label>
        <select id="preview-focus-select">
          ${(s.world.quadrants || []).map((q)=>`<option value="${q.id}" ${s.preview.focusQuadrantId===q.id?"selected":""}>${q.id}</option>`).join("")}
        </select>
      </div>
      <div class="preview-checklist">
        ${(s.world.quadrants || []).map((q)=>`<label class="check-row"><input id="preview-visible-${q.id}" type="checkbox" ${(s.preview.visibleQuadrantIds || []).includes(q.id) ? "checked" : ""} /><span>${q.id} visible</span></label>`).join("")}
      </div>
    </div>

    <div class="group">
      <h3>Authored Foundation</h3>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Act</strong><br/>${activeAct?.name ?? "n/a"}</div>
        <div class="mini-card"><strong>Authored Region</strong><br/>${activeRegionMeta?.name ?? "n/a"}</div>
        <div class="mini-card"><strong>Runtime Zone</strong><br/>${selectedQuad?.id ?? "n/a"}</div>
        <div class="mini-card"><strong>Mapped Chamber</strong><br/>${s.selectedChamberId ?? "n/a"}</div>
        <div class="mini-card"><strong>Radius</strong><br/>${Number(selectedQuad?.radius ?? 0).toFixed(1)}</div>
        <div class="mini-card"><strong>Falloff</strong><br/>${Number(selectedQuad?.falloff ?? 0).toFixed(2)}</div>
      </div>
    </div>
  `;
}

function getRegionPanel(s, quad, data, subtab, activePortCount, activeAct, activeRegionMeta) {
  const layer = quad.layerConfig || {};
  const regionMeta = activeRegionMeta || data.index.regionsById[quad?.regionId];

  if (subtab === "shape") {
    return `
      <div class="group">
        <h3>Region Shape</h3>
        <div class="subtle">Authored region: ${regionMeta?.name ?? "n/a"} · ${activeAct?.name ?? "n/a"}</div>

        <div class="col">
          <label>Active Region</label>
          <select id="quadrant-select">
            ${s.world.quadrants
              .map(
                (q) => `
                  <option value="${q.id}" ${q.id === s.selectedQuadrantId ? "selected" : ""}>
                    ${q.id}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="row">
          <div class="col">
            <label>Center X</label>
            <input id="center-x" type="number" step="1" value="${quad.center.x}" />
          </div>
          <div class="col">
            <label>Center Z</label>
            <input id="center-z" type="number" step="1" value="${quad.center.z}" />
          </div>
        </div>

        <div class="row">
          <div class="col">
            <label>Radius</label>
            <input id="radius" type="number" step="1" min="1" value="${quad.radius}" />
          </div>
          <div class="col">
            <label>Falloff</label>
            <input id="falloff" type="number" step="0.1" min="0.1" value="${quad.falloff}" />
          </div>
        </div>
      </div>
    `;
  }

  if (subtab === "payload") {
    return `
      <div class="group">
        <h3>Region Payload</h3>

        <div class="col">
          <label>Entity Density · <span id="entity-density-readout">${Number(
            quad.entityDensity ?? 1
          ).toFixed(2)}</span></label>
          <input id="entity-density-input" type="range" min="0" max="2.5" step="0.05" value="${quad.entityDensity ?? 1}" />
        </div>

        <div class="col">
          <label>Visual Intensity · <span id="visual-intensity-readout">${Number(
            quad.visualIntensity ?? 1
          ).toFixed(2)}</span></label>
          <input id="visual-intensity-input" type="range" min="0.2" max="2" step="0.05" value="${quad.visualIntensity ?? 1}" />
        </div>

        <div class="col">
          <label>Region</label>
          ${selectHtml("region-select", data.regions, "regionId", "name", quad.regionId)}
        </div>

        <div class="col">
          <label>Material</label>
          ${selectHtml("material-select", data.materials, "materialId", "name", quad.materialId)}
        </div>

        <div class="col">
          <label>Lighting</label>
          ${selectHtml("lighting-select", data.lighting, "lightingId", "name", quad.lightingId)}
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Region Layer + Socket Authoring</h3>

      <div class="col">
        <label>Shell Count</label>
        <input id="layer-shell-count" type="number" min="3" max="6" step="1" value="${Number(layer.shellCount ?? 3)}" />
      </div>

      <div class="col">
        <label>Outer Material</label>
        ${selectHtml("layer-outer-material", data.materials, "materialId", "name", layer.outerMaterialId ?? quad.materialId)}
      </div>

      <div class="col">
        <label>Mid Material</label>
        ${selectHtml("layer-mid-material", data.materials, "materialId", "name", layer.midMaterialId ?? quad.materialId)}
      </div>

      <div class="col">
        <label>Core Material</label>
        ${selectHtml("layer-core-material", data.materials, "materialId", "name", layer.coreMaterialId ?? quad.materialId)}
      </div>

      <label class="check-row">
        <input id="layer-cutaway-enabled" type="checkbox" ${layer.cutawayEnabled ? "checked" : ""} />
        <span>Enable cutaway</span>
      </label>

      <div class="col">
        <label>Cutaway Ratio · <span id="layer-cutaway-ratio-readout">${Number(layer.cutawayRatio ?? 0.22).toFixed(2)}</span></label>
        <input id="layer-cutaway-ratio" type="range" min="0.05" max="0.75" step="0.01" value="${layer.cutawayRatio ?? 0.22}" />
      </div>

      <div class="col">
        <label>Cutaway Direction · <span id="layer-cutaway-direction-readout">${Number(layer.cutawayDirectionDeg ?? 35).toFixed(0)}</span></label>
        <input id="layer-cutaway-direction" type="range" min="0" max="360" step="1" value="${layer.cutawayDirectionDeg ?? 35}" />
      </div>

      <label class="check-row">
        <input id="layer-explode-enabled" type="checkbox" ${layer.explodeEnabled ? "checked" : ""} />
        <span>Explode layers</span>
      </label>

      <div class="col">
        <label>Explode Amount · <span id="layer-explode-amount-readout">${Number(layer.explodeAmount ?? 0.2).toFixed(2)}</span></label>
        <input id="layer-explode-amount" type="range" min="0" max="1.5" step="0.01" value="${layer.explodeAmount ?? 0.2}" />
      </div>

      <div class="col">
        <label>Port Count</label>
        <input id="layer-port-count" type="number" min="0" max="12" step="1" value="${Number(layer.portCount ?? 3)}" />
      </div>

      <div class="col">
        <label>Port Size · <span id="layer-port-size-readout">${Number(layer.portSize ?? 0.12).toFixed(2)}</span></label>
        <input id="layer-port-size" type="range" min="0.04" max="0.32" step="0.01" value="${layer.portSize ?? 0.12}" />
      </div>

      ${Array.from({ length: activePortCount }, (_, index) => {
        const value = layer.portAssignments?.[index] ?? "empty";
        return `
          <div class="col">
            <label>Port ${index + 1} Role</label>
            <select id="layer-port-role-${index}">
              ${["empty", "entity", "orbiter", "relic", "entrance"]
                .map(
                  (role) => `
                    <option value="${role}" ${value === role ? "selected" : ""}>
                      ${capitalize(role)}
                    </option>
                  `
                )
                .join("")}
            </select>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function getChamberPanel(data, quad, subtab, activeRegionMeta, activeChamberMeta) {
  return `
    <div class="group">
      <h3>Chamber Authoring</h3>

      <div class="col">
        <label>Authored Chamber</label>
        <select id="chamber-authored-select">
          ${(data.chambers || []).filter((ch)=>!activeRegionMeta || ch.regionId===activeRegionMeta.regionId).map((ch)=>`<option value="${ch.chamberId}" ${ch.chamberId===activeChamberMeta?.chamberId?"selected":""}>${ch.name}</option>`).join("")}
        </select>
      </div>

      <div class="subtle">Active authored region: ${activeRegionMeta?.name ?? "n/a"}</div>

      <div class="col">
        <label>Assigned Chamber</label>
        ${selectHtml("chamber-select", data.chambers, "chamberId", "name", quad.chamberId)}
      </div>

      <div class="subtle">
        Chamber authoring is separated from world and region.
      </div>
    </div>
  `;
}

function getEntitiesPanel(data, quad) {
  return `
    <div class="group">
      <h3>Entity Authoring</h3>

      <div class="col">
        <label>Entity Density · <span id="entity-density-readout">${Number(
          quad.entityDensity ?? 1
        ).toFixed(2)}</span></label>
        <input id="entity-density-input" type="range" min="0" max="2.5" step="0.05" value="${quad.entityDensity ?? 1}" />
      </div>

      <div class="entity-list">
        ${(data.entities || [])
          .slice(0, 8)
          .map(
            (entity) => `
              <div class="mini-card">
                <strong>${entity.name}</strong><br/>
                ${entity.entityId}
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function getCorePanel(s, data, resolvedCore) {
  return `
    <div class="group">
      <h3>Core Profile</h3>

      <div class="col">
        <label>Core Profile</label>
        ${selectHtml("core-select", data.cores, "coreId", "name", s.player.coreId)}
      </div>

      <div class="col">
        <label>Size · <span id="core-size-readout">${Number(
          resolvedCore?.size ?? 1
        ).toFixed(2)}</span></label>
        <input id="core-size-input" type="range" min="0.5" max="2.5" step="0.05" value="${resolvedCore?.size ?? 1}" />
      </div>

      <div class="col">
        <label>Stability · <span id="core-stability-readout">${Number(
          resolvedCore?.stability ?? 0.5
        ).toFixed(2)}</span></label>
        <input id="core-stability-input" type="range" min="0.1" max="1.5" step="0.01" value="${resolvedCore?.stability ?? 0.5}" />
      </div>

      <div class="col">
        <label>Resonance · <span id="core-resonance-readout">${Number(
          resolvedCore?.resonance ?? 0.5
        ).toFixed(2)}</span></label>
        <input id="core-resonance-input" type="range" min="0" max="1.5" step="0.01" value="${resolvedCore?.resonance ?? 0.5}" />
      </div>
    </div>
  `;
}

function getAbilitiesPanel(data, resolvedAbility, subtab) {
  if (subtab === "identity") {
    return `
      <div class="group">
        <h3>Ability Identity</h3>

        <div class="col">
          <label>Active Ability</label>
          <select id="ability-select">
            ${(data.abilities || [])
              .map(
                (ability) => `
                  <option value="${ability.abilityId}" ${
                    resolvedAbility.abilityId === ability.abilityId ? "selected" : ""
                  }>
                    ${ability.name}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="col">
          <label>Color Family</label>
          <select id="pulse-color-select">
            ${["cyan", "gold", "violet", "green", "white"]
              .map(
                (value) => `
                  <option value="${value}" ${resolvedAbility.colorFamily === value ? "selected" : ""}>
                    ${capitalize(value)}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="col">
          <label>Interaction Mode</label>
          <select id="pulse-mode-select">
            ${["standard", "repel", "attract", "amplify", "stun"]
              .map(
                (value) => `
                  <option value="${value}" ${resolvedAbility.interactionMode === value ? "selected" : ""}>
                    ${capitalize(value)}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Ability Profile</h3>

      <div class="col">
        <label>Active Ability</label>
        <select id="ability-select">
          ${(data.abilities || [])
            .map(
              (ability) => `
                <option value="${ability.abilityId}" ${
                  resolvedAbility.abilityId === ability.abilityId ? "selected" : ""
                }>
                  ${ability.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Radius · <span id="pulse-radius-readout">${Number(
          resolvedAbility.radius ?? 1
        ).toFixed(2)}</span></label>
        <input id="pulse-radius-input" type="range" min="0.5" max="2.5" step="0.05" value="${resolvedAbility.radius ?? 1}" />
      </div>

      <div class="col">
        <label>Speed · <span id="pulse-speed-readout">${Number(
          resolvedAbility.speed ?? 1
        ).toFixed(2)}</span></label>
        <input id="pulse-speed-input" type="range" min="0.4" max="2.4" step="0.05" value="${resolvedAbility.speed ?? 1}" />
      </div>
    </div>
  `;
}

function getControlsPanel(data, s) {
  return `
    <div class="group">
      <h3>Controls</h3>

      <div class="col">
        <label>Control Profile</label>
        ${selectHtml("controls-select", data.controls, "controlProfileId", "name", s.player.controlProfileId)}
      </div>

      <div class="subtle">
        Controls are authored separately from core.
      </div>
    </div>
  `;
}

function getCameraPanel(s) {
  const shots = s.cameraState.shotPresets || [];

  return `
    <div class="group">
      <h3>Camera Setup</h3>

      <div class="col">
        <label>Behavior</label>
        <select id="camera-behavior-select">
          ${["dynamic", "manual"]
            .map(
              (value) => `
                <option value="${value}" ${s.cameraState.behavior === value ? "selected" : ""}>
                  ${capitalize(value)}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Camera Type</label>
        <select id="camera-mode-select">
          ${["true_first_person", "third_person", "aerial", "world_manual", "cinematic"]
            .map(
              (value) => `
                <option value="${value}" ${s.cameraState.mode === value ? "selected" : ""}>
                  ${capitalize(value)}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Target Lock</label>
        <select id="camera-targetlock-select">
          ${["player", "manual_look"]
            .map(
              (value) => `
                <option value="${value}" ${s.cameraState.targetLock === value ? "selected" : ""}>
                  ${capitalize(value)}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Cinematic Preset</label>
        <select id="camera-cinematic-select">
          ${["drift_observe", "tracking_close", "orbital_reveal", "high_god", "low_glide"]
            .map(
              (value) => `
                <option value="${value}" ${s.cameraState.cinematicPreset === value ? "selected" : ""}>
                  ${capitalize(value)}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Aspect Ratio</label>
        <select id="camera-aspect-select">
          ${["16:9", "21:9", "4:3", "1:1", "9:16"]
            .map(
              (value) => `
                <option value="${value}" ${s.cameraState.aspectRatioPreset === value ? "selected" : ""}>
                  ${value}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Lens Preset</label>
        <select id="camera-lens-select">
          ${["wide_18", "standard_35", "portrait_50", "tele_85", "macro_100"]
            .map(
              (value) => `
                <option value="${value}" ${s.cameraState.lensPreset === value ? "selected" : ""}>
                  ${capitalize(value)}
                </option>
              `
            )
            .join("")}
        </select>
      </div>
    </div>

    <div class="group">
      <h3>Dynamic Camera</h3>

      <div class="col">
        <label>Distance · <span id="camera-distance-readout">${Number(
          s.cameraState.distance ?? 16
        ).toFixed(2)}</span></label>
        <input id="camera-distance-input" type="range" min="0" max="60" step="0.5" value="${s.cameraState.distance ?? 16}" />
      </div>

      <div class="col">
        <label>Height · <span id="camera-height-readout">${Number(
          s.cameraState.height ?? 9
        ).toFixed(2)}</span></label>
        <input id="camera-height-input" type="range" min="0" max="30" step="0.5" value="${s.cameraState.height ?? 9}" />
      </div>

      <div class="col">
        <label>Smoothing · <span id="camera-smoothing-readout">${Number(
          s.cameraState.followSmoothing ?? 0.12
        ).toFixed(2)}</span></label>
        <input id="camera-smoothing-input" type="range" min="0.02" max="0.4" step="0.01" value="${s.cameraState.followSmoothing ?? 0.12}" />
      </div>
    </div>

    <div class="group">
      <h3>Manual / World Camera</h3>

      <div class="row">
        <div class="col">
          <label>Manual X</label>
          <input id="camera-manual-x-input" type="number" step="1" value="${Number(s.cameraState.manualX ?? 0).toFixed(0)}" />
        </div>
        <div class="col">
          <label>Manual Y</label>
          <input id="camera-manual-y-input" type="number" step="1" value="${Number(s.cameraState.manualY ?? 18).toFixed(0)}" />
        </div>
      </div>

      <div class="row">
        <div class="col">
          <label>Manual Z</label>
          <input id="camera-manual-z-input" type="number" step="1" value="${Number(s.cameraState.manualZ ?? 28).toFixed(0)}" />
        </div>
        <div class="col">
          <label>Zoom · <span id="camera-zoom-readout">${Number(
            s.cameraState.zoom ?? 1
          ).toFixed(2)}</span></label>
          <input id="camera-zoom-input" type="range" min="0.2" max="4" step="0.05" value="${s.cameraState.zoom ?? 1}" />
        </div>
      </div>

      <div class="col">
        <label>World Zoom · <span id="camera-worldzoom-readout">${Number(
          s.cameraState.worldZoom ?? 42
        ).toFixed(2)}</span></label>
        <input id="camera-worldzoom-input" type="range" min="8" max="180" step="1" value="${s.cameraState.worldZoom ?? 42}" />
      </div>

      <div class="row">
        <div class="col">
          <label>Look X</label>
          <input id="camera-look-x-input" type="number" step="1" value="${Number(s.cameraState.manualLookX ?? 0).toFixed(0)}" />
        </div>
        <div class="col">
          <label>Look Y</label>
          <input id="camera-look-y-input" type="number" step="1" value="${Number(s.cameraState.manualLookY ?? 0).toFixed(0)}" />
        </div>
      </div>

      <div class="col">
        <label>Look Z</label>
        <input id="camera-look-z-input" type="number" step="1" value="${Number(s.cameraState.manualLookZ ?? 0).toFixed(0)}" />
      </div>

      <div class="row">
        <div class="col">
          <label>Manual Yaw · <span id="camera-manualyaw-readout">${Number(
            s.cameraState.manualYaw ?? 0.75
          ).toFixed(2)}</span></label>
          <input id="camera-manualyaw-input" type="range" min="-3.14" max="3.14" step="0.01" value="${s.cameraState.manualYaw ?? 0.75}" />
        </div>
        <div class="col">
          <label>Manual Pitch · <span id="camera-manualpitch-readout">${Number(
            s.cameraState.manualPitch ?? 0.55
          ).toFixed(2)}</span></label>
          <input id="camera-manualpitch-input" type="range" min="-1.2" max="1.2" step="0.01" value="${s.cameraState.manualPitch ?? 0.55}" />
        </div>
      </div>
    </div>

    <div class="group">
      <h3>Framing Guides</h3>

      <label class="check-row">
        <input id="camera-frameguide-toggle" type="checkbox" ${s.cameraState.showFrameGuide ? "checked" : ""} />
        <span>Show frame guide</span>
      </label>

      <label class="check-row">
        <input id="camera-safeframe-toggle" type="checkbox" ${s.cameraState.showSafeFrame ? "checked" : ""} />
        <span>Show safe frame</span>
      </label>

      <label class="check-row">
        <input id="camera-letterbox-toggle" type="checkbox" ${s.cameraState.showLetterbox ? "checked" : ""} />
        <span>Show letterbox</span>
      </label>
    </div>

    <div class="group">
      <h3>Shot Presets</h3>

      <div class="col">
        <label>Active Shot</label>
        <select id="camera-shot-select">
          ${shots
            .map(
              (shot) => `
                <option value="${shot.shotPresetId}" ${s.cameraState.activeShotPresetId === shot.shotPresetId ? "selected" : ""}>
                  ${shot.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>New Shot Name</label>
        <input id="camera-shot-name-input" type="text" placeholder="Enter shot name" />
      </div>

     <div class="row">
        <button id="camera-save-shot">Save Shot</button>
        <button id="camera-load-shot" class="secondary">Load Shot</button>
      </div>

      <div class="row">
        <button id="camera-apply-shot-default" class="secondary">Default</button>
        <button id="camera-apply-shot-god" class="secondary">High God</button>
      </div>

      <div class="row">
        <button id="camera-apply-shot-close" class="secondary">Tracking Close</button>
        <button id="camera-apply-shot-world" class="secondary">World View</button>
      </div> 
    </div>
  `;
}


function getOrbitersPanel(data, s, orbiterSlots) {
  return `
    <div class="group">
      <h3>Orbiters</h3>
      <div class="subtle">Core slots: ${orbiterSlots}</div>

      ${Array.from({ length: orbiterSlots }, (_, index) => {
        const selectedId = s.orbiterIds[index] || "";
        return `
          <div class="col">
            <label>Orbiter Slot ${index + 1}</label>
            <select id="orbiter-slot-${index}">
              <option value="">None</option>
              ${data.orbiters
                .map(
                  (orbiter) => `
                    <option value="${orbiter.orbiterId}" ${
                      selectedId === orbiter.orbiterId ? "selected" : ""
                    }>
                      ${orbiter.name}
                    </option>
                  `
                )
                .join("")}
            </select>
          </div>
        `;
      }).join("")}

      <div class="row">
        <button id="clear-orbiters" class="secondary">Clear Orbiters</button>
        <button id="noop-orbiter" disabled>Dock points active in Focus mode</button>
      </div>
    </div>
  `;
}

function getDiagramPanel(
  activeTab,
  s,
  data,
  quad,
  weights,
  layer,
  resolvedCore,
  resolvedAbility,
  resolvedOrbiters,
  dominantRegion,
  dominantChamber,
  socketCounts
) {

   if (activeTab === "world") {
    const worldRects = [
      { id: "Q1", x: 20, y: 20, w: 150, h: 150, fill: "rgba(119,183,255,0.18)", stroke: "rgba(119,183,255,0.8)" },
      { id: "Q2", x: 190, y: 20, w: 150, h: 150, fill: "rgba(138,224,196,0.18)", stroke: "rgba(138,224,196,0.8)" },
      { id: "Q3", x: 20, y: 190, w: 150, h: 150, fill: "rgba(255,214,118,0.18)", stroke: "rgba(255,214,118,0.8)" },
      { id: "Q4", x: 190, y: 190, w: 150, h: 150, fill: "rgba(157,217,255,0.18)", stroke: "rgba(157,217,255,0.8)" }
    ];

    const selectedId = s.selectedQuadrantId;

    const regionCenters = (s.world.quadrants || [])
      .map((region) => {
        const cx = 180 + Number(region.center?.x ?? 0) * 1.2;
        const cy = 180 + Number(region.center?.z ?? 0) * 1.2;
        const radiusPx = clamp(Number(region.radius ?? 60) * 1.2, 10, 145);
        const radiusHandleX = cx + radiusPx;
        const radiusHandleY = cy;
        const isSelected = region.id === selectedId;

        return `
          <circle
            cx="${cx}"
            cy="${cy}"
            r="${radiusPx}"
            fill="none"
            stroke="${isSelected ? "rgba(103,183,255,0.95)" : "rgba(255,255,255,0.24)"}"
            stroke-width="${isSelected ? 3 : 1.5}"
            stroke-dasharray="${isSelected ? "0" : "6 6"}"
          />
          <line
            x1="${cx}"
            y1="${cy}"
            x2="${radiusHandleX}"
            y2="${radiusHandleY}"
            stroke="rgba(255,214,118,0.75)"
            stroke-width="2"
          />
          <circle
            id="diagram-world-center-${region.id}"
            cx="${cx}"
            cy="${cy}"
            r="${isSelected ? 11 : 8}"
            fill="#ffffff"
            stroke="${isSelected ? "rgba(103,183,255,1)" : "rgba(7,17,31,0.9)"}"
            stroke-width="${isSelected ? 4 : 2}"
            class="diagram-clickable"
          />
          <circle
            id="diagram-world-radius-${region.id}"
            cx="${radiusHandleX}"
            cy="${radiusHandleY}"
            r="10"
            fill="rgba(255,214,118,0.95)"
            class="diagram-clickable"
          />
          <text x="${cx}" y="${cy - 16}" class="diagram-label">${region.id}</text>
        `;
      })
      .join("");

    return `
      <div class="group diagram-group">
        <h3>World Diagram</h3>
        <div class="subtle">Click tile = inspect region · drag white = move center · drag gold = radius · double-click white = reset</div>

        <svg id="diagram-world-svg" class="build-diagram" viewBox="0 0 360 360">
          ${worldRects
            .map(
              (rect) => `
                <rect
                  x="${rect.x}"
                  y="${rect.y}"
                  width="${rect.w}"
                  height="${rect.h}"
                  rx="14"
                  fill="${rect.fill}"
                  stroke="${rect.stroke}"
                  stroke-width="${selectedId === rect.id ? 4 : 2}"
                  class="diagram-clickable"
                  id="diagram-world-${rect.id}"
                />
                <text x="${rect.x + rect.w / 2}" y="${rect.y + rect.h / 2}" class="diagram-label">
                  ${rect.id} ${Number(weights[rect.id] ?? 0).toFixed(2)}
                </text>
              `
            )
            .join("")}

          ${regionCenters}

          <circle
            cx="${180 + s.player.x * 1.2}"
            cy="${180 + s.player.z * 1.2}"
            r="8"
            fill="#ffffff"
          />
        </svg>

        <div class="diagram-readout">
          <div class="mini-card"><strong>Selected</strong><br/>${selectedId}</div>
          <div class="mini-card"><strong>Center</strong><br/>${Number(quad.center.x).toFixed(1)}, ${Number(quad.center.z).toFixed(1)}</div>
          <div class="mini-card"><strong>Radius</strong><br/>${Number(quad.radius ?? 0).toFixed(1)}</div>
          <div class="mini-card"><strong>Falloff</strong><br/>${Number(quad.falloff ?? 0).toFixed(2)}</div>
          <div class="mini-card"><strong>Dominant</strong><br/>${dominantRegion?.name ?? "n/a"}</div>
          <div class="mini-card"><strong>Chamber</strong><br/>${dominantChamber?.name ?? "n/a"}</div>
        </div>
      </div>
    `;
  }

  if (activeTab === "region") {
    const portCount = clampInt(layer.portCount ?? 3, 0, 12);

    const ports = Array.from({ length: portCount }, (_, i) => {
      const role = layer.portAssignments?.[i] ?? "empty";
      const angle = (Math.PI * 2 * i) / Math.max(portCount, 1);
      const cx = 180 + Math.cos(angle) * 110;
      const cy = 180 + Math.sin(angle) * 110;

      return `
        <circle
          cx="${cx}"
          cy="${cy}"
          r="24"
          fill="rgba(255,255,255,0.001)"
          class="diagram-hit diagram-clickable"
          id="diagram-port-hit-${i}"
        />
        <circle cx="${cx}" cy="${cy}" r="10" class="port-${role}" />
        <text x="${cx}" y="${cy - 16}" class="diagram-label">${i + 1}</text>
      `;
    }).join("");

    return `
      <div class="group diagram-group">
        <h3>Region Diagram</h3>
        <div class="subtle">Click a port to cycle: empty → entity → orbiter → relic → entrance</div>

        <svg class="build-diagram" viewBox="0 0 360 360">
          <circle cx="180" cy="180" r="132" class="diagram-shell outer" />
          <circle cx="180" cy="180" r="92" class="diagram-shell mid" />
          <circle cx="180" cy="180" r="48" class="diagram-shell core" />
          ${ports}
        </svg>

        <div class="diagram-readout">
          <div class="mini-card"><strong>Region</strong><br/>${quad.id}</div>
          <div class="mini-card"><strong>Material</strong><br/>${quad.materialId}</div>
          <div class="mini-card"><strong>Shells</strong><br/>${Number(layer.shellCount ?? 3)}</div>
          <div class="mini-card"><strong>Ports</strong><br/>${Number(layer.portCount ?? 3)}</div>
        </div>
      </div>
    `;
  }

   if (activeTab === "core") {
    const size = Number(resolvedCore?.size ?? 1);
    const resonance = Number(resolvedCore?.resonance ?? 0.5);

    const outerR = 40 + size * 35;
    const innerR = 14 + resonance * 18;

    const handleX = 70 + size * 90;
    const handleY = 290 - resonance * 160;

    return `
      <div class="group diagram-group">
        <h3>Core Diagram</h3>
        <div class="subtle">Drag gold node: right = bigger core · up = more resonance</div>

        <svg id="diagram-core-svg" class="build-diagram" viewBox="0 0 360 360">
          <line x1="70" y1="290" x2="295" y2="290" stroke="rgba(103,183,255,0.28)" stroke-width="2" />
          <line x1="70" y1="290" x2="70" y2="70" stroke="rgba(103,183,255,0.28)" stroke-width="2" />

          <circle
            cx="180"
            cy="180"
            r="${outerR}"
            fill="rgba(255,255,255,0.12)"
            stroke="rgba(255,255,255,0.9)"
            stroke-width="3"
          />
          <circle
            cx="180"
            cy="180"
            r="${innerR}"
            fill="rgba(255,214,118,0.75)"
          />

          <line
            x1="180"
            y1="180"
            x2="${handleX}"
            y2="${handleY}"
            stroke="rgba(255,214,118,0.75)"
            stroke-width="3"
          />
          <circle
            cx="${handleX}"
            cy="${handleY}"
            r="12"
            fill="rgba(255,214,118,0.95)"
            class="diagram-clickable"
          />
        </svg>

        <div class="diagram-readout">
          <div class="mini-card"><strong>Core</strong><br/>${resolvedCore?.name ?? "n/a"}</div>
          <div class="mini-card"><strong>Size</strong><br/>${size.toFixed(2)}</div>
          <div class="mini-card"><strong>Resonance</strong><br/>${resonance.toFixed(2)}</div>
          <div class="mini-card"><strong>Stability</strong><br/>${Number(resolvedCore?.stability ?? 0).toFixed(2)}</div>
        </div>

        <div class="diagram-note">
          Double-click to reset core size and resonance.
        </div>
      </div>
    `;
  }

   if (activeTab === "abilities") {
    const radius = Number(resolvedAbility.radius ?? 1);
    const speed = Number(resolvedAbility.speed ?? 1);

    const pulseR = 40 + radius * 42;
    const innerR = 18 + speed * 12;

    const handleX = 80 + radius * 80;
    const handleY = 300 - speed * 95;

    return `
      <div class="group diagram-group">
        <h3>Ability Diagram</h3>
        <div class="subtle">Drag gold node: right = larger pulse · up = faster pulse</div>

        <svg id="diagram-ability-svg" class="build-diagram" viewBox="0 0 360 360">
          <line x1="80" y1="300" x2="280" y2="300" stroke="rgba(103,183,255,0.28)" stroke-width="2" />
          <line x1="80" y1="300" x2="80" y2="70" stroke="rgba(103,183,255,0.28)" stroke-width="2" />

          <circle cx="180" cy="180" r="10" class="diagram-player" />
          <circle
            cx="180"
            cy="180"
            r="${pulseR}"
            fill="none"
            stroke="rgba(103,183,255,0.95)"
            stroke-width="4"
          />
          <circle
            cx="180"
            cy="180"
            r="${innerR}"
            fill="rgba(103,183,255,0.16)"
            stroke="rgba(103,183,255,0.45)"
            stroke-width="2"
          />

          <line
            x1="180"
            y1="180"
            x2="${handleX}"
            y2="${handleY}"
            stroke="rgba(255,214,118,0.75)"
            stroke-width="3"
          />
          <circle
            cx="${handleX}"
            cy="${handleY}"
            r="12"
            fill="rgba(255,214,118,0.95)"
            class="diagram-clickable"
          />
        </svg>

        <div class="diagram-readout">
          <div class="mini-card"><strong>Ability</strong><br/>${resolvedAbility.name}</div>
          <div class="mini-card"><strong>Radius</strong><br/>${radius.toFixed(2)}</div>
          <div class="mini-card"><strong>Speed</strong><br/>${speed.toFixed(2)}</div>
          <div class="mini-card"><strong>Mode</strong><br/>${capitalize(resolvedAbility.interactionMode)}</div>
        </div>

        <div class="diagram-note">
          Double-click to reset pulse radius and speed.
        </div>
      </div>
    `;
  }

  if (activeTab === "entities") {
    const entityDots = (data.entities || [])
      .slice(0, 8)
      .map((entity, i) => {
        const x = 70 + (i % 4) * 70;
        const y = 100 + Math.floor(i / 4) * 100;
        return `
          <circle cx="${x}" cy="${y}" r="18" fill="${entity.colorHex || "#8ef0ff"}" opacity="0.85" />
          <text x="${x}" y="${y + 34}" class="diagram-label">${i + 1}</text>
        `;
      })
      .join("");

    return `
      <div class="group diagram-group">
        <h3>Entity Diagram</h3>
        <div class="subtle">Entity density ${Number(quad.entityDensity ?? 1).toFixed(2)}</div>

        <svg class="build-diagram" viewBox="0 0 360 360">
          ${entityDots}
        </svg>

        <div class="diagram-note">
          This tab should next become entity-family authoring per region and per socket.
        </div>
      </div>
    `;
  }

  if (activeTab === "orbiters") {
    const orbiterDots = resolvedOrbiters
      .map((orbiter, i) => {
        const angle = (Math.PI * 2 * i) / Math.max(resolvedOrbiters.length, 1);
        const x = 180 + Math.cos(angle) * 100;
        const y = 180 + Math.sin(angle) * 100;
        return `
          <circle cx="${x}" cy="${y}" r="12" fill="${orbiter.colorHex || "#9dd9ff"}" />
          <text x="${x}" y="${y - 18}" class="diagram-label">${i + 1}</text>
        `;
      })
      .join("");

    return `
      <div class="group diagram-group">
        <h3>Orbiter Diagram</h3>
        <div class="subtle">${resolvedOrbiters.length} active orbiters</div>

        <svg class="build-diagram" viewBox="0 0 360 360">
          <circle cx="180" cy="180" r="18" class="diagram-player" />
          <circle cx="180" cy="180" r="100" fill="none" stroke="rgba(157,217,255,0.45)" stroke-width="2" />
          ${orbiterDots}
        </svg>

        <div class="diagram-note">
          Socketed orbiters ${socketCounts.orbiter}
        </div>
      </div>
    `;
  }

  if (activeTab === "camera") {
    const mode = s.cameraState.mode;
const behavior = s.cameraState.behavior;

let handleX = 180;
let handleY = 180;
let helperMarkup = "";

if (mode === "world_manual") {
  const yaw = Number(s.cameraState.manualYaw ?? 0.8);
  const pitch = Number(s.cameraState.manualPitch ?? 0.72);
  const radius = 90 - clamp((pitch + 1) * 28, 8, 64);

  handleX = 180 + Math.cos(yaw) * radius;
  handleY = 180 + Math.sin(yaw) * radius;

  helperMarkup = `
    <circle cx="180" cy="180" r="92" fill="none" stroke="rgba(103,183,255,0.28)" stroke-width="2" />
    <circle cx="180" cy="180" r="58" fill="none" stroke="rgba(103,183,255,0.18)" stroke-width="1.5" />
    <line x1="180" y1="180" x2="${handleX}" y2="${handleY}" stroke="rgba(255,214,118,0.75)" stroke-width="3" />
  `;
} else {
  const distancePx = Math.min(120, Number(s.cameraState.distance ?? 16) * 5);
  const heightPx =
    mode === "true_first_person"
      ? 18
      : Number(s.cameraState.height ?? 9) * 10;

  handleX = 180 + distancePx;
  handleY = 220 - heightPx;

  helperMarkup = `
    <line
      x1="180"
      y1="220"
      x2="${handleX}"
      y2="${handleY}"
      stroke="rgba(103,183,255,0.75)"
      stroke-width="3"
    />
    <circle
      cx="180"
      cy="220"
      r="${distancePx}"
      fill="none"
      stroke="rgba(103,183,255,0.4)"
      stroke-width="2"
    />
  `;
}


  return `
    <div class="group diagram-group">
      <h3>Camera Diagram</h3>
      <div class="subtle">
        ${capitalize(behavior)} · ${capitalize(mode)} · ${capitalize(s.cameraState.lensPreset)}
      </div>

      <svg id="diagram-camera-svg" class="build-diagram" viewBox="0 0 360 360">
  <circle cx="180" cy="${mode === "world_manual" ? 180 : 220}" r="16" class="diagram-player" />
  ${helperMarkup}
  <rect
    id="diagram-camera-handle"
    x="${handleX - 16}"
    y="${handleY - 10}"
    width="32"
    height="20"
    rx="6"
    fill="rgba(255,214,118,0.92)"
    class="diagram-clickable"
  />
</svg>

      <div class="diagram-readout">
  <div class="mini-card"><strong>Behavior</strong><br/>${capitalize(behavior)}</div>
  <div class="mini-card"><strong>Type</strong><br/>${capitalize(mode)}</div>
  <div class="mini-card"><strong>Lens</strong><br/>${capitalize(s.cameraState.lensPreset)}</div>
  <div class="mini-card"><strong>Aspect</strong><br/>${s.cameraState.aspectRatioPreset}</div>
  <div class="mini-card"><strong>Distance</strong><br/>${Number(s.cameraState.distance ?? 0).toFixed(2)}</div>
<div class="mini-card"><strong>Height</strong><br/>${Number(s.cameraState.height ?? 0).toFixed(2)}</div>
<div class="mini-card"><strong>Yaw</strong><br/>${Number(s.cameraState.manualYaw ?? 0).toFixed(2)}</div>
<div class="mini-card"><strong>Pitch</strong><br/>${Number(s.cameraState.manualPitch ?? 0).toFixed(2)}</div>
<div class="mini-card"><strong>Zoom</strong><br/>${Number(s.cameraState.zoom ?? 1).toFixed(2)}</div>
<div class="mini-card"><strong>World Zoom</strong><br/>${Number(s.cameraState.worldZoom ?? 42).toFixed(2)}</div>
</div>

<div class="diagram-note">
  Frame ${s.cameraState.showFrameGuide ? "On" : "Off"} · Safe ${s.cameraState.showSafeFrame ? "On" : "Off"}
</div>
    </div>
  `;
}
 
  if (activeTab === "chamber") {
    return `
      <div class="group diagram-group">
        <h3>Chamber Diagram</h3>
        <div class="subtle">${quad.chamberId}</div>

        <svg class="build-diagram" viewBox="0 0 360 360">
          <rect x="60" y="70" width="240" height="220" rx="18" fill="none" stroke="rgba(165,255,178,0.8)" stroke-width="3" />
          <circle cx="90" cy="180" r="10" fill="#ffffff" />
          <rect x="250" y="160" width="28" height="40" rx="8" fill="rgba(165,255,178,0.8)" />
        </svg>

        <div class="diagram-note">
          Chamber tab should next become chamber layout + chamber metadata authoring.
        </div>
      </div>
    `;
  }

  if (activeTab === "controls") {
    return `
      <div class="group diagram-group">
        <h3>Controls Diagram</h3>
        <div class="subtle">${s.player.controlProfileId}</div>

        <svg class="build-diagram" viewBox="0 0 360 360">
          <rect x="110" y="120" width="44" height="44" rx="8" fill="rgba(103,183,255,0.8)" />
          <rect x="160" y="70" width="44" height="44" rx="8" fill="rgba(103,183,255,0.8)" />
          <rect x="160" y="120" width="44" height="44" rx="8" fill="rgba(103,183,255,0.8)" />
          <rect x="160" y="170" width="44" height="44" rx="8" fill="rgba(103,183,255,0.8)" />
          <rect x="210" y="120" width="44" height="44" rx="8" fill="rgba(103,183,255,0.8)" />
        </svg>

        <div class="diagram-note">
          Controls should next render directly from the chosen control profile data.
        </div>
      </div>
    `;
  }

  return `
    <div class="group diagram-group">
      <h3>Build Diagram</h3>
      <div class="subtle">Select a tab to inspect the current authored view.</div>

      <svg class="build-diagram" viewBox="0 0 360 360">
        <circle cx="180" cy="180" r="10" class="diagram-player" />
      </svg>
    </div>
  `;
}

function getSubtabsMarkup(activeTab, activeSubtabs) {
  const map = {
    preset: ["library"],
    world: ["preview", "overlay", "spawn"],
    region: ["shape", "payload", "layers"],
    chamber: ["profile"],
    entities: ["spawn"],
    core: ["profile"],
    abilities: ["pulse", "identity"],
    controls: ["profile"],
    camera: ["profile"],
    orbiters: ["slots"]
  };

  const current = map[activeTab] || [];
  return current
    .map(
      (subtab) => `
        <button
          class="builder-subtab ${activeSubtabs[activeTab] === subtab ? "active" : ""}"
          data-builder-subtab-tab="${activeTab}"
          data-builder-subtab="${subtab}"
        >
          ${capitalize(subtab)}
        </button>
      `
    )
    .join("");
}

function summarizePortRoles(assignments = [], count = 0) {
  const active = assignments.slice(0, count);
  const totals = { entity: 0, orbiter: 0, relic: 0, entrance: 0 };
  active.forEach((role) => {
    if (totals[role] != null) totals[role] += 1;
  });
  return `E ${totals.entity} · O ${totals.orbiter} · R ${totals.relic} · G ${totals.entrance}`;
}

function tabBtn(id, label, activeTab) {
  return `<button class="builder-tab ${activeTab === id ? "active" : ""}" data-builder-tab="${id}">${label}</button>`;
}

function selectHtml(id, list, valueKey, labelKey, selected) {
  return `
    <select id="${id}">
      ${list
        .map(
          (item) => `
            <option value="${item[valueKey]}" ${item[valueKey] === selected ? "selected" : ""}>
              ${item[labelKey]}
            </option>
          `
        )
        .join("")}
    </select>
  `;
}

function bindSelect(id, fn) {
  const el = document.getElementById(id);
  if (el) el.onchange = () => fn(el.value);
}

function bindInput(id, fn) {
  const el = document.getElementById(id);
  if (el) el.oninput = () => fn(el.value);
}

function bindCheckbox(id, fn) {
  const el = document.getElementById(id);
  if (el) el.onchange = () => fn(!!el.checked);
}

function bindRange(id, readoutId, fn) {
  const el = document.getElementById(id);
  const readout = document.getElementById(readoutId);
  if (!el) return;

  el.oninput = () => {
    const isWhole = readoutId.includes("direction");
    if (readout) readout.textContent = Number(el.value).toFixed(isWhole ? 0 : 2);
    fn(el.value);
  };
}

function getDominantQuadrant(weights, quadrants) {
  let bestId = null;
  let bestWeight = -1;
  for (const [id, weight] of Object.entries(weights)) {
    if (weight > bestWeight) {
      bestWeight = weight;
      bestId = id;
    }
  }
  return quadrants.find((q) => q.id === bestId) || quadrants[0] || null;
}

function capitalize(value) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function defaultRegionCenter(regionId) {
  const map = {
    Q1: { x: -45, z: -45 },
    Q2: { x: 45, z: -45 },
    Q3: { x: -45, z: 45 },
    Q4: { x: 45, z: 45 }
  };

  return map[regionId] || { x: 0, z: 0 };
}

function nextPortRole(current) {
  const roles = ["empty", "entity", "orbiter", "relic", "entrance"];
  const index = roles.indexOf(current);
  return roles[(index + 1) % roles.length];
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, Number(v) || 0));
}


function clampInt(v, min, max) {
  return Math.min(max, Math.max(min, Math.round(Number(v) || min)));
}

function bindBuilderTabs(state) {
  const tabs = [...document.querySelectorAll(".builder-tab")];
  tabs.forEach((tab) => {
    tab.onclick = () => state.setActiveBuilderTab(tab.dataset.builderTab);
  });
}

function bindBuilderSubtabs(state) {
  const subtabs = [...document.querySelectorAll(".builder-subtab")];
  subtabs.forEach((subtab) => {
    subtab.onclick = () =>
      state.setActiveBuilderSubtab(
        subtab.dataset.builderSubtabTab,
        subtab.dataset.builderSubtab
      );
  });
}

function bindCollapseState(toggleId, expanded, setter) {
  const toggle = document.getElementById(toggleId);
  if (!toggle) return;
  toggle.onclick = () => setter(!expanded);
}