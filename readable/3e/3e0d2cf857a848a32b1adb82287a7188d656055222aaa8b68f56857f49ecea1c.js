import { renderWorldTab } from './ui/tabs/WorldTab.js';
import { renderCoreTab } from './ui/tabs/CoreTab.js';
import { renderOrbitersTab } from './ui/tabs/OrbitersTab.js';
import { renderEcologyTab } from './ui/tabs/EcologyTab.js';
import { renderControlsTab } from './ui/tabs/ControlsTab.js';
import { renderCameraTab } from './ui/tabs/CameraTab.js';
import { renderRegionTab } from './ui/tabs/RegionTab.js';
import { renderChamberTab } from './ui/tabs/ChamberTab.js';
import { renderChemistryTab } from './ui/tabs/ChemistryTab.js';
import { renderRuntimeTab } from './ui/tabs/RuntimeTab.js';
import { renderValidationTab } from './ui/tabs/ValidationTab.js';
import { renderWorkbookTab } from './ui/tabs/WorkbookTab.js';

export class SandboxShell {
  constructor(root, state, world) {
    this.root = root;
    this.state = state;
    this.world = world;
    this.isCollapsed = false;
    this.builderScrollTop = 0;
    this.builderScrollLeft = 0;
    this.hudRefs = null;

    this.onToggleBuilder = this.onToggleBuilder.bind(this);
    this.onToggleRuntimeMenu = this.onToggleRuntimeMenu.bind(this);

    this.globalEventsAttached = false;
  }

  render() {
    const previousContent = this.root.querySelector('.builder-content');
    if (previousContent) {
      this.builderScrollTop = previousContent.scrollTop || 0;
      this.builderScrollLeft = previousContent.scrollLeft || 0;
    }

    const s = this.state.get();
    const activeTab = s.workspace.activeTab;
    const activeSubtabs = s.workspace.activeSubtabs || {};

    this.root.innerHTML = `
      <div class="sandbox-shell ${this.isCollapsed ? 'is-collapsed' : ''}">
        <section class="builder-panel">
          <div class="builder-header">
            <div class="builder-title-wrap">
              <h1>BLOB SANDBOX REBUILD</h1>
              <p>Generated-registry-only clean build</p>
            </div>

            <button
              id="shell-collapse-toggle"
              class="icon-button"
              type="button"
              aria-label="${this.isCollapsed ? 'Expand builder panel' : 'Collapse builder panel'}"
              title="${this.isCollapsed ? 'Expand builder panel' : 'Collapse builder panel'}"
            >
              ${this.isCollapsed ? '+' : '−'}
            </button>
          </div>

          ${
            this.isCollapsed
              ? ''
              : `
                <div class="builder-body">
                  <aside class="builder-rail">
                    ${this.renderTabRail(activeTab)}
                  </aside>

                  <div class="builder-main">
                    <div class="subtab-row">
                      ${this.renderSubtabs(activeTab, activeSubtabs)}
                    </div>

                    <div class="builder-content">
                      ${this.renderActivePanel(activeTab)}
                    </div>
                  </div>
                </div>
              `
          }
        </section>

        <aside class="preview-panel">
          ${this.renderPreviewPanel()}
        </aside>
      </div>

      <div class="sandbox-hud-root">
        ${this.renderHudPanel()}
      </div>
    `;

    const nextContent = this.root.querySelector('.builder-content');
    if (nextContent) {
      nextContent.scrollTop = this.builderScrollTop || 0;
      nextContent.scrollLeft = this.builderScrollLeft || 0;
    }

    this.bindShellEvents();
    this.attachGlobalShellEvents();
    this.cacheHudElements();
    this.updateHud();
  }

  cacheHudElements() {
    this.hudRefs = {
      alt: this.root.querySelector('[data-hud="alt"]'),
      clr: this.root.querySelector('[data-hud="clr"]'),
      yaw: this.root.querySelector('[data-hud="yaw"]'),
      pitch: this.root.querySelector('[data-hud="pitch"]'),
      bank: this.root.querySelector('[data-hud="bank"]'),
      cam: this.root.querySelector('[data-hud="cam"]'),
      field: this.root.querySelector('[data-hud="field"]'),
      burst: this.root.querySelector('[data-hud="burst"]'),
      pulse: this.root.querySelector('[data-hud="pulse"]'),
      vac: this.root.querySelector('[data-hud="vac"]'),
      blade: this.root.querySelector('[data-hud="blade"]'),
      shield: this.root.querySelector('[data-hud="shield"]'),
      interact: this.root.querySelector('[data-hud="interact"]'),
      gate: this.root.querySelector('[data-hud="gate"]'),
      cork: this.root.querySelector('[data-hud="cork"]'),
      flip: this.root.querySelector('[data-hud="flip"]')
    };
  }

  updateHud() {
    if (!this.hudRefs) return;

    const s = this.state.get();
    const runtime = s.runtime || {};
    const inputFrame = runtime.inputFrame || {};
    const player = runtime.player || { x: 0, y: 0, z: 0 };

    const altitude = Number(player.y || 0);
    const clearance = altitude;

    const yawDegrees = normalizeDegrees(
      radiansToDegrees(this.world?.playerSystem?.group?.rotation?.y || 0)
    );
    const pitchDegrees = radiansToDegrees(
      this.world?.playerSystem?.group?.rotation?.x || 0
    );
    const bankDegrees = radiansToDegrees(
      this.world?.playerSystem?.group?.rotation?.z || 0
    );

    setHudValue(this.hudRefs.alt, formatCompactNumber(altitude));
    setHudValue(this.hudRefs.clr, formatCompactNumber(clearance));
    setHudValue(this.hudRefs.yaw, `${Math.round(yawDegrees)}°`);
    setHudValue(this.hudRefs.pitch, `${Math.round(pitchDegrees)}°`);
    setHudValue(this.hudRefs.bank, `${Math.round(bankDegrees)}°`);
    setHudValue(this.hudRefs.cam, s.camera?.mode || 'World');
    setHudValue(this.hudRefs.field, runtime.activeChemistryFields?.[0] || 'neutral');
    setHudValue(this.hudRefs.burst, inputFrame.burst ? 'ON' : 'OFF');
    setHudValue(
      this.hudRefs.pulse,
      inputFrame.interactPulse ? 'ON' : runtime.pulseState || 'idle'
    );
    setHudValue(this.hudRefs.vac, inputFrame.vacuum ? 'ON' : 'OFF');
    setHudValue(this.hudRefs.blade, inputFrame.blade ? 'ON' : 'OFF');
    setHudValue(this.hudRefs.shield, inputFrame.shield ? 'ON' : 'OFF');
    setHudValue(this.hudRefs.interact, inputFrame.interact ? 'ON' : 'OFF');
    setHudValue(this.hudRefs.gate, runtime.activeThresholdPrompt?.message || '—');
    setHudValue(this.hudRefs.cork, inputFrame.cork || '—');
    setHudValue(this.hudRefs.flip, inputFrame.flip || '—');
  }

  attachGlobalShellEvents() {
    if (this.globalEventsAttached) return;

    window.addEventListener('blob:toggle-builder', this.onToggleBuilder);
    window.addEventListener('blob:toggle-runtime-menu', this.onToggleRuntimeMenu);

    this.globalEventsAttached = true;
  }

  onToggleBuilder() {
    this.isCollapsed = !this.isCollapsed;
    this.render();
  }

  onToggleRuntimeMenu() {
    const current = this.state.get();
    const currentTab = current.workspace?.activeTab || 'world';
    const nextTab = currentTab === 'runtime' ? 'world' : 'runtime';

    this.state.patch({
      workspace: {
        ...current.workspace,
        activeTab: nextTab,
        activeSubtabs: {
          ...current.workspace.activeSubtabs,
          runtime: current.workspace.activeSubtabs?.runtime || 'presence',
          world: current.workspace.activeSubtabs?.world || 'selection'
        }
      }
    });
  }

  renderTabRail(activeTab) {
    const tabs = [
      ['workbook', 'Workbook'],
      ['world', 'World'],
      ['core', 'Core'],
      ['orbiters', 'Orbiters'],
      ['ecology', 'Ecology'],
      ['controls', 'Controls'],
      ['camera', 'Camera'],
      ['region', 'Region'],
      ['chamber', 'Chamber'],
      ['chemistry', 'Chemistry'],
      ['runtime', 'Runtime'],
      ['validation', 'Validation']
    ];

    return tabs
      .map(
        ([id, label]) => `
          <button
            class="rail-tab ${activeTab === id ? 'is-active' : ''}"
            type="button"
            data-tab-id="${id}"
          >
            ${label}
          </button>
        `
      )
      .join('');
  }

  renderSubtabs(activeTab, activeSubtabs) {
    const cfg = {
      workbook: [
        ['overview', 'Overview'],
        ['sheets', 'Sheets'],
        ['coverage', 'Coverage']
      ],
      world: [
        ['selection', 'Selection'],
        ['compare', 'Compare'],
        ['session', 'Session']
      ],
      core: [
        ['profile', 'Profile'],
        ['abilities', 'Abilities'],
        ['growth', 'Growth'],
        ['runtime', 'Runtime']
      ],
      orbiters: [
        ['lines', 'Lines'],
        ['bond', 'Bond'],
        ['abilities', 'Abilities'],
        ['runtime_presence', 'Runtime']
      ],
      ecology: [
        ['entities', 'Entities'],
        ['behaviors', 'Behaviors'],
        ['region_ecology', 'Region Ecology'],
        ['runtime_presence', 'Runtime']
      ],
      controls: [['bindings', 'Bindings']],
      camera: [['mode', 'Mode']],
      region: [
        ['selection', 'Selection'],
        ['dossier', 'Dossier'],
        ['identity', 'Identity'],
        ['pressure', 'Pressure'],
        ['atmosphere', 'Atmosphere'],
        ['chemistry', 'Chemistry'],
        ['ecology', 'Ecology']
      ],
      chamber: [
        ['selection', 'Selection'],
        ['ecology', 'Ecology'],
        ['chemistry', 'Chemistry'],
        ['atmosphere', 'Atmosphere'],
        ['pressure', 'Pressure']
      ],
      chemistry: [
        ['nutrients', 'Nutrients'],
        ['verbs', 'Verbs'],
        ['recipes', 'Recipes'],
        ['effects', 'Effects'],
        ['progression', 'Progression'],
        ['failure_states', 'Failure States']
      ],
      runtime: [['presence', 'Presence']],
      validation: [
        ['status', 'Status'],
        ['data', 'Data']
      ]
    };

    const subtabs = cfg[activeTab] || [];
    const activeSubtab = activeSubtabs[activeTab] || subtabs[0]?.[0] || '';

    return subtabs
      .map(
        ([id, label]) => `
          <button
            class="subtab-chip ${activeSubtab === id ? 'is-active' : ''}"
            type="button"
            data-subtab-group="${activeTab}"
            data-subtab-id="${id}"
          >
            ${label}
          </button>
        `
      )
      .join('');
  }

  renderActivePanel(activeTab) {
    switch (activeTab) {
      case 'workbook':
        return renderWorkbookTab(this.state);
      case 'world':
        return renderWorldTab(this.state);
      case 'core':
        return renderCoreTab(this.state);
      case 'orbiters':
        return renderOrbitersTab(this.state);
      case 'ecology':
        return renderEcologyTab(this.state, this.world);
      case 'controls':
        return renderControlsTab(this.state);
      case 'camera':
        return renderCameraTab(this.state);
      case 'region':
        return renderRegionTab(this.state);
      case 'chamber':
        return renderChamberTab(this.state);
      case 'chemistry':
        return renderChemistryTab(this.state);
      case 'runtime':
        return renderRuntimeTab(this.state, this.world);
      case 'validation':
        return renderValidationTab(this.state, this.world);
      default:
        return '<div class="group"><p class="subtle">No panel available.</p></div>';
    }
  }

  renderPreviewPanel() {
    const s = this.state.get();
    const act = this.state.getActiveAct();
    const region = this.state.getActiveRegion();
    const chamber = this.state.getActiveChamber();
    const activeGrowth = this.state.getResolvedGrowthState?.();
    const activePath = this.state.getResolvedArchetypePath?.();
    const regionBosses = this.state.getActiveRegionBosses?.() || [];
    const rivalEncounters = this.state.getActiveRivalEncounters?.() || [];

    return `
      <div class="preview-card">
        <div class="preview-card-header">
          <div>
            <h2>Live Preview</h2>
            <p>Runtime-linked readout</p>
          </div>
        </div>

        <div class="preview-grid">
          ${pill('Act', act?.name || act?.actId || '—')}
          ${pill('Region', region?.name || '—')}
          ${pill('Chamber', chamber?.name || '—')}
          ${pill('Growth', activeGrowth?.stateName || '—')}
          ${pill('Path', activePath?.pathName || '—')}
          ${pill('Field', s.runtime?.activeChemistryFields?.[0] || 'neutral')}
          ${pill('Orbiters', this.world?.getOrbiterCount?.() ?? 0)}
          ${pill('Entities', this.world?.getEntityCount?.() ?? 0)}
          ${pill('Bosses', regionBosses.length)}
          ${pill('Rivals', rivalEncounters.length)}
          ${pill('Gates', this.world?.getThresholdCount?.() ?? 0)}
        </div>
      </div>
    `;
  }

  renderHudPanel() {
  return `
    <div class="sandbox-hud sandbox-hud--compact">

      <div class="sandbox-hud-row sandbox-hud-row--top">
        ${hudPill('ALT', '0.0', 'alt')}
        ${hudPill('CLR', '0.0', 'clr')}
        ${hudPill('YAW', '0°', 'yaw')}
        ${hudPill('PITCH', '0°', 'pitch')}
        ${hudPill('BANK', '0°', 'bank')}
        ${hudPill('CAM', 'World', 'cam')}
        ${hudPill('FIELD', 'neutral', 'field')}
      </div>

      <div class="sandbox-hud-row sandbox-hud-row--bottom">
        ${hudPill('BURST', 'OFF', 'burst')}
        ${hudPill('PULSE', 'idle', 'pulse')}
        ${hudPill('VAC', 'OFF', 'vac')}
        ${hudPill('BLADE', 'OFF', 'blade')}
        ${hudPill('SHIELD', 'OFF', 'shield')}
        ${hudPill('E', 'OFF', 'interact')}
        ${hudPill('GATE', '—', 'gate')}
        ${hudPill('CORK', '—', 'cork')}
        ${hudPill('FLIP', '—', 'flip')}
      </div>

    </div>
  `;
}

  bindShellEvents() {
    const on = (selector, eventName, handler) => {
      const el = this.root.querySelector(selector);
      if (!el) return;
      el.addEventListener(eventName, handler);
    };

    const currentState = () => this.state.get();

    on('#shell-collapse-toggle', 'click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.isCollapsed = !this.isCollapsed;
      this.render();
    });

    this.root.querySelectorAll('[data-tab-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = currentState();
        if (current.workspace.activeTab === btn.dataset.tabId) return;

        this.state.patch({
          workspace: {
            ...current.workspace,
            activeTab: btn.dataset.tabId
          }
        });
      });
    });

    this.root.querySelectorAll('[data-subtab-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = currentState();
        const group = btn.dataset.subtabGroup;
        const nextId = btn.dataset.subtabId;
        if (current.workspace.activeSubtabs?.[group] === nextId) return;

        this.state.patch({
          workspace: {
            ...current.workspace,
            activeSubtabs: {
              ...current.workspace.activeSubtabs,
              [group]: nextId
            }
          }
        });
      });
    });

    on('#world-act-select', 'change', (e) => {
      this.state.setSelectedAct(e.target.value);
    });

    on('#world-region-select', 'change', (e) => {
      this.state.setSelectedRegion(e.target.value);
    });

    on('#world-chamber-select', 'change', (e) => {
      this.state.setSelectedChamber(e.target.value);
    });

    on('#core-growth-select', 'change', (e) => {
      this.state.setCoreConfig('activeGrowthStateId', e.target.value);
    });

    on('#core-path-select', 'change', (e) => {
      this.state.setCoreConfig('activeArchetypePathId', e.target.value);
    });

    this.root.querySelectorAll('[data-toggle-ability-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.toggleAbility(btn.dataset.toggleAbilityId);
      });
    });

    this.root.querySelectorAll('[data-toggle-orbiter-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.toggleOrbiter(btn.dataset.toggleOrbiterId);
      });
    });

    on('#orbiter-bond-select', 'change', (e) => {
      this.state.setOrbiterConfig('bondFormation', e.target.value);
    });

    on('#orbiter-support-select', 'change', (e) => {
      this.state.setOrbiterConfig('supportMode', e.target.value);
    });

    on('#camera-mode-select', 'change', (e) => {
      const current = currentState();
      if (current.camera?.mode === e.target.value) return;

      this.state.patch({
        camera: {
          ...current.camera,
          mode: e.target.value
        }
      });
    });

    on('#runtime-camera-mode', 'change', (e) => {
      const current = currentState();
      if (current.camera?.mode === e.target.value) return;

      this.state.patch({
        camera: {
          ...current.camera,
          mode: e.target.value
        }
      });
    });

    on('#runtime-speed-range', 'input', (e) => {
      this.state.setCoreConfig('runtimeSpeed', Number(e.target.value));
    });

    on('#runtime-reset-player-btn', 'click', () => {
      const current = currentState();
      this.state.patch({
        runtime: {
          ...current.runtime,
          player: { x: 0, y: 1, z: 0 }
        }
      });
      this.world.playerSystem?.setPosition?.(0, 1.1, 0);
    });

    on('#runtime-test-nutrient-btn', 'click', () => {
      const nutrient = this.state.getRegionChemistryBreakdown?.()?.nutrients?.[0] ||
        this.state.data.chemistry?.nutrients?.[0] ||
        null;
      this.state.recordAbsorption?.('nutrient', nutrient?.nutrientId || '', 1, {
        nutrientId: nutrient?.nutrientId || '',
        nutrientName: nutrient?.nutrientName || nutrient?.name || '',
        nutrientFamily: nutrient?.nutrientFamily || '',
        gameplayFunction: nutrient?.gameplayFunction || '',
        source: 'runtime_test_button'
      });
      this.world.playerSystem?.applyCoreProfile?.();
    });

    on('#runtime-test-entity-btn', 'click', () => {
      this.state.recordAbsorption?.('entity', '', 1);
      this.world.playerSystem?.applyCoreProfile?.();
    });

    on('#runtime-test-relic-btn', 'click', () => {
      this.state.recordAbsorption?.('relic', '', 1);
    });

    on('#runtime-test-recipe-btn', 'click', () => {
      const recipeId = this.state.data.chemistry?.recipes?.[0]?.recipeId || '';
      this.state.recordRecipeCompletion?.(recipeId, 1);
    });

    on('#runtime-test-boss-btn', 'click', () => {
      const bossId =
        this.state.getResolvedBossThreatMatrix?.()?.bossThreatId ||
        this.state.data.progression?.bossThreatMatrix?.[0]?.bossThreatId ||
        this.state.data.bossThreats?.[0]?.bossThreatId ||
        '';
      this.state.recordBossDefeat?.(bossId, 1);
    });

    on('#runtime-test-threshold-btn', 'click', () => {
      const gate = this.state.getActiveRouteGates?.()?.[0];
      if (!gate) return;
      this.state.activateThresholdGate?.(gate.routeGateId, {
        source: 'runtime_test_button'
      });
    });

    on('#runtime-preset-scout-btn', 'click', () => {
      const growthId = this.state.data.coreGrowth?.[0]?.growthStateId || '';
      const signalPath =
        this.state.data.archetypePaths?.find((item) =>
          String(item.pathName || '').toLowerCase().includes('signal')
        )?.archetypePathId ||
        this.state.data.archetypePaths?.[0]?.archetypePathId ||
        '';

      const equippedIds = (this.state.data.playerAbilities || [])
        .filter((item) => {
          const text = [
            item.abilityName,
            item.primaryPath,
            ...(item.verbs || [])
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return (
            text.includes('pulse') ||
            text.includes('signal') ||
            text.includes('reson')
          );
        })
        .slice(0, 3)
        .map((item) => item.abilityId);

      this.state.patch({
        core: {
          ...this.state.get().core,
          activeGrowthStateId: growthId,
          activeArchetypePathId: signalPath,
          equippedAbilityIds: equippedIds.length
            ? equippedIds
            : this.state.get().core.equippedAbilityIds
        },
        orbiters: {
          ...this.state.get().orbiters,
          supportMode: 'guide',
          bondFormation: 'escort'
        },
        camera: {
          ...this.state.get().camera,
          mode: 'Third'
        }
      });
    });

    on('#runtime-preset-pressure-btn', 'click', () => {
      const lastGrowthId =
        this.state.data.coreGrowth?.[this.state.data.coreGrowth.length - 1]
          ?.growthStateId || '';
      const gravePath =
        this.state.data.archetypePaths?.find((item) => {
          const text = [item.pathName, item.rpgEcho, item.worldLogic]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return text.includes('grave') || text.includes('witness');
        })?.archetypePathId ||
        this.state.data.archetypePaths?.[0]?.archetypePathId ||
        '';

      const equippedIds = (this.state.data.playerAbilities || [])
        .filter((item) => {
          const text = [
            item.abilityName,
            item.primaryPath,
            ...(item.verbs || [])
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return (
            text.includes('blade') ||
            text.includes('vacuum') ||
            text.includes('shield')
          );
        })
        .slice(0, 3)
        .map((item) => item.abilityId);

      this.state.patch({
        core: {
          ...this.state.get().core,
          activeGrowthStateId: lastGrowthId,
          activeArchetypePathId: gravePath,
          equippedAbilityIds: equippedIds.length
            ? equippedIds
            : this.state.get().core.equippedAbilityIds
        },
        orbiters: {
          ...this.state.get().orbiters,
          supportMode: 'protect',
          bondFormation: 'halo'
        },
        camera: {
          ...this.state.get().camera,
          mode: 'World'
        }
      });
    });
  }
}

function formatCompactNumber(value = 0) {
  return Number(value).toFixed(1);
}

function radiansToDegrees(value = 0) {
  return (Number(value) * 180) / Math.PI;
}

function normalizeDegrees(value = 0) {
  let out = Number(value) % 360;
  if (out < 0) out += 360;
  return out;
}

function pill(label, value) {
  return `
    <div class="preview-pill">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function hudPill(label, value, key) {
  return `
    <div class="sandbox-hud-pill">
      <span>${label}</span>
      <strong data-hud="${key}">${value}</strong>
    </div>
  `;
}

function setHudValue(el, value) {
  if (!el) return;
  const next = String(value ?? '—');
  if (el.textContent !== next) {
    el.textContent = next;
  }
}
