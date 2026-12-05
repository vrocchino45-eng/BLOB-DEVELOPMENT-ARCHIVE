import { surfaceWake } from "../chambers/surfaceWake.js";
import { guideThreshold } from "../chambers/guideThreshold.js";
import { hubChamber } from "../chambers/hubChamber.js";
import { bloomPocket } from "../chambers/bloomPocket.js";
import { chargePocket } from "../chambers/chargePocket.js";
import { graveyardChamber } from "../chambers/graveyardChamber.js";
import { combThreshold } from "../chambers/combThreshold.js";
import { apertureFields } from "../chambers/apertureFields.js";
import { arrivalShelfFields } from "../chambers/arrivalShelfFields.js";
import { signalPlains } from "../chambers/signalPlains.js";
import { gatheringGrounds } from "../chambers/gatheringGrounds.js";
import { helixVista } from "../chambers/helixVista.js";
import { invertedShelf } from "../chambers/invertedShelf.js";
import { bStrandThreshold } from "../chambers/bStrandThreshold.js";
import { inorganicOceanStrings } from "../chambers/inorganicOceanStrings.js";
import { seedExchangeChamber } from "../chambers/seedExchangeChamber.js";
import { mirroredAperture } from "../chambers/mirroredAperture.js";
import { octaveSpine } from "../chambers/octaveSpine.js";
import { twinStrandConfluence } from "../chambers/twinStrandConfluence.js";
import { coreChoirFields } from "../chambers/coreChoirFields.js";
import { beyondShell } from "../chambers/beyondShell.js";
import { greatHostInterior } from "../chambers/greatHostInterior.js";
import { finalIntegrationRoute } from "../chambers/finalIntegrationRoute.js";

export const ChamberRegistry = {
  surface_wake: surfaceWake,
  guide_threshold: guideThreshold,
  hub_chamber: hubChamber,
  bloom_pocket: bloomPocket,
  charge_pocket: chargePocket,
  graveyard_chamber: graveyardChamber,
  comb_threshold: combThreshold,
  aperture_fields: apertureFields,
  arrival_shelf_fields: arrivalShelfFields,
  signal_plains: signalPlains,
  gathering_grounds: gatheringGrounds,
  helix_vista: helixVista,
  inverted_shelf: invertedShelf,
  b_strand_threshold: bStrandThreshold,
  inorganic_ocean_strings: inorganicOceanStrings,
  seed_exchange_chamber: seedExchangeChamber,
  mirrored_aperture: mirroredAperture,
  octave_spine: octaveSpine,
  twin_strand_confluence: twinStrandConfluence,
  core_choir_fields: coreChoirFields,
  beyond_shell: beyondShell,
  great_host_interior: greatHostInterior,
  final_integration_route: finalIntegrationRoute
};
