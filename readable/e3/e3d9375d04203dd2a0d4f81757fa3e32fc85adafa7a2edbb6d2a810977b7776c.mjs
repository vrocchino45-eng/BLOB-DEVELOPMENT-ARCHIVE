import { spawnSync } from "node:child_process";

const workbookPath = process.argv[2];
const baseOut = process.argv[3];
const growthWorkbookPath =
  process.argv[4] || "./data/generated/workbook/growthMatrix.export.json";

if (!workbookPath || !baseOut) {
  console.error(
    "Usage: node tools/buildAllRegistries.mjs <workbook.export.json> <baseOutDir> [growthMatrix.export.json]"
  );
  process.exit(1);
}

const jobs = [
  ["tools/buildWorkbookManifest.mjs", workbookPath, `${baseOut}/workbook`],
  ["tools/buildWorldRegistry.mjs", workbookPath, `${baseOut}/world`],
  ["tools/buildChemistryRegistry.mjs", workbookPath, `${baseOut}/chemistry`],
  ["tools/buildOrbiterRegistry.mjs", workbookPath, `${baseOut}/orbiters`],
  ["tools/buildEcologyRegistry.mjs", workbookPath, `${baseOut}/ecology`],
  ["tools/buildCoreRegistry.mjs", workbookPath, `${baseOut}/cores`],
  ["tools/buildControlsRegistry.mjs", workbookPath, `${baseOut}/controls`],
  ["tools/buildMaterialsRegistry.mjs", workbookPath, `${baseOut}/materials`],
  ["tools/buildProgressionRegistry.mjs", growthWorkbookPath, `${baseOut}/progression`],
  ["tools/buildRegionDossiers.mjs", workbookPath, `${baseOut}/regions`],
  ["tools/buildRouteRegistry.mjs", workbookPath, `${baseOut}/routes`]
];

for (const [tool, inputPath, outDir] of jobs) {
  const result = spawnSync(process.execPath, [tool, inputPath, outDir], {
    stdio: "inherit"
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}
