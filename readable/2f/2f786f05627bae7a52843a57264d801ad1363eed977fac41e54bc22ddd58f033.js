export class RecipeSystem {
  constructor(state) {
    this.state = state;
    this.lastResolvedSignature = "";
    this.activeRecipe = null;
    this.lastPulseConsumedAt = -999;
  }

  update(dt, elapsed) {
    const s = this.state.get();
    const pulseState = s.runtime?.pulseState || "idle";
    const chemistryField = s.runtime?.activeChemistryFields?.[0] || "neutral";
    const selectedEffect = s.chemistry?.selectedEffectIds?.[0] || "";
    const selectedNutrient = s.chemistry?.selectedNutrientIds?.[0] || "";

    const signature = JSON.stringify({
      pulseState,
      chemistryField,
      selectedEffect,
      selectedNutrient
    });

    if (signature === this.lastResolvedSignature && pulseState === "idle") {
      return;
    }

    this.lastResolvedSignature = signature;

    const recipe = this.resolveRecipe({
      pulseState,
      chemistryField,
      selectedEffect,
      selectedNutrient
    });

    this.activeRecipe = recipe;

    s.runtime.activeRecipeEffects = recipe ? [recipe.effectId] : [];
    s.runtime.activeRecipeState = recipe?.recipeId || "";

    if (recipe) {
      s.runtime.diagnostics = dedupeDiagnostics(
        s.runtime.diagnostics,
        `Recipe active: ${recipe.recipeId}`
      );
    }
  }

  resolveRecipe(ctx) {
    const pulsing = ctx.pulseState !== "idle";

    if (!pulsing) {
      return null;
    }

    if (ctx.chemistryField === "energized") {
      return {
        recipeId: "pulse_charge_lattice",
        effectId: "energized_lattice",
        mood: "energized"
      };
    }

    if (ctx.chemistryField === "heavy") {
      return {
        recipeId: "pulse_density_compression",
        effectId: "heavy_compression",
        mood: "heavy"
      };
    }

    if (ctx.chemistryField === "volatile") {
      return {
        recipeId: "pulse_bloom_flare",
        effectId: "volatile_flare",
        mood: "volatile"
      };
    }

    if (ctx.selectedEffect) {
      return {
        recipeId: `effect_${normalizeId(ctx.selectedEffect)}`,
        effectId: normalizeId(ctx.selectedEffect),
        mood: "neutral"
      };
    }

    if (ctx.selectedNutrient) {
      return {
        recipeId: `nutrient_${normalizeId(ctx.selectedNutrient)}`,
        effectId: "nutrient_reaction",
        mood: "neutral"
      };
    }

    return null;
  }
}

function normalizeId(v) {
  return String(v || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function dedupeDiagnostics(list, msg) {
  const next = Array.isArray(list) ? [...list] : [];
  if (!next.includes(msg)) next.push(msg);
  return next.slice(-10);
}
