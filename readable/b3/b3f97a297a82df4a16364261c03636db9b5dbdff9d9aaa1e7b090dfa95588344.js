export const SandboxValidationSpec = [
  { checkId: "VAL-001", area: "HUD", criterion: "minimal_live_hud_is_readable" },
  { checkId: "VAL-002", area: "HUD", criterion: "debug_hud_is_separate" },
  { checkId: "VAL-003", area: "Inputs", criterion: "gameplay_and_hud_inputs_do_not_conflict" },
  { checkId: "VAL-004", area: "Camera", criterion: "camera_mode_swaps_are_restorable" },
  { checkId: "VAL-005", area: "Quadrants", criterion: "all_quadrants_and_connector_have_roles" },
  { checkId: "VAL-006", area: "Ownership", criterion: "authored_runtime_separation_preserved" },
  { checkId: "VAL-007", area: "DevTools", criterion: "debug_tools_accessible_without_gameplay_breakage" },
  { checkId: "VAL-008", area: "Presets", criterion: "scenario_presets_reference_valid_quadrants_and_camera_modes" }
];
