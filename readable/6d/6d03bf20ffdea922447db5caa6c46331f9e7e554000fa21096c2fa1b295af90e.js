import { SharedMaterialRegistry } from "../../../shared/authored/registries/SharedMaterialRegistry.js";

const SandboxStageRegistry = [
  {
    id: "Q1",
    name: "Q1 Onboarding Grounds",
    role: "protected_onboarding",
    actAnalog: "Act 1 protected start",
    description: "Low-pressure sandbox lane for safe onboarding, first reads, and stable comparisons.",
    systems: ["materials", "entities", "nutrients", "camera", "hud", "validation"],
    defaultCameraId: "CAM-001",
  },
  {
    id: "Q2",
    name: "Q2 Ecology Field",
    role: "open_ecology",
    actAnalog: "Act 2 widening field",
    description: "Broader sandbox lane for ecology, distributed space, and route readability.",
    systems: ["materials", "entities", "nutrients", "camera", "hud", "validation"],
    defaultCameraId: "CAM-002",
  },
  {
    id: "Q3",
    name: "Q3 Inversion Chamber",
    role: "counterpart_inversion",
    actAnalog: "Act 3 contradiction layer",
    description: "Instability, mirrored logic, and contradiction-heavy testing.",
    systems: ["materials", "entities", "nutrients", "camera", "hud", "validation"],
    defaultCameraId: "CAM-002",
  },
  {
    id: "Q4",
    name: "Q4 Confluence Lane",
    role: "relation_synthesis",
    actAnalog: "Act 4 relation and synthesis",
    description: "Bridge logic, relation materials, and confluence testing.",
    systems: ["materials", "entities", "nutrients", "camera", "hud", "validation"],
    defaultCameraId: "CAM-003",
  },
  {
    id: "QC",
    name: "QC Comparison Strip",
    role: "comparison_lane",
    actAnalog: "Cross-quadrant testing",
    description: "Neutral comparison strip for testing multiple reads without canon lock.",
    systems: ["materials", "entities", "nutrients", "camera", "hud", "validation"],
    defaultCameraId: "CAM-006",
  },
];

export class SandboxStageManager {
  constructor() {
    this.stageRegistry = SandboxStageRegistry;
    this.materialRegistry = SharedMaterialRegistry;
    this.currentStageId = "QC";
  }

  loadStage(stageId) {
    this.currentStageId = stageId;
    return this.getStageDefinition(stageId);
  }

  getStageDefinition(stageId = this.currentStageId) {
    return this.stageRegistry.find((stage) => stage.id === stageId) || null;
  }

  getStageCards() {
    return this.stageRegistry.map((stage) => ({
      id: stage.id,
      name: stage.name,
      role: stage.role,
      actAnalog: stage.actAnalog,
      description: stage.description,
    }));
  }

  getDefaultCameraForCurrentStage() {
    return this.getStageDefinition()?.defaultCameraId || "CAM-001";
  }

  getMaterialsForCurrentStage(stageId = this.currentStageId) {
    return this.materialRegistry.filter((material) =>
      (material.quadrants || []).includes(stageId)
    );
  }
}
