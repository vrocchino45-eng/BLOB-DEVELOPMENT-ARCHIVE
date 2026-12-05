function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function clean(value) {
  return String(value || "").trim();
}

function splitList(value) {
  const text = clean(value);
  if (!text) return [];
  return text
    .split(/[,|;/]+/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

function getRowValues(row, keys) {
  return keys
    .map((key) => row?.[key])
    .flatMap((value) => {
      if (Array.isArray(value)) return value;
      return splitList(value);
    })
    .map(normalize)
    .filter(Boolean);
}

function rowHasAnyTag(row, keys, tags) {
  if (!tags?.length) return false;
  const values = getRowValues(row, keys);
  if (!values.length) return false;

  return values.some((value) =>
    tags.some((tag) => value.includes(tag) || tag.includes(value))
  );
}

function rowMatchesAct(row, activeAct) {
  if (!activeAct) return false;

  const actTags = unique([
    normalize(activeAct.actId),
    normalize(activeAct.name)
  ]);

  return rowHasAnyTag(
    row,
    ["act", "actId", "act_id", "actName", "act_name", "firstAct", "first_act"],
    actTags
  );
}

function rowMatchesRegion(row, activeRegion) {
  if (!activeRegion) return false;

  const regionTags = unique([
    normalize(activeRegion.regionId),
    normalize(activeRegion.name)
  ]);

  return rowHasAnyTag(
    row,
    [
      "region",
      "regionName",
      "region_name",
      "regionId",
      "region_id",
      "firstRegion",
      "first_region",
      "regionAnchor",
      "region_anchor"
    ],
    regionTags
  );
}

export function getRegionFamilyTags(activeRegion, activeAct) {
  const out = new Set();

  const regionName = normalize(activeRegion?.name);
  const regionId = normalize(activeRegion?.regionId);
  const actName = normalize(activeAct?.name);
  const actId = normalize(activeAct?.actId);

  if (regionName) out.add(regionName);
  if (regionId) out.add(regionId);
  if (actName) out.add(actName);
  if (actId) out.add(actId);

  if (regionName.includes("surface wake")) {
    out.add("surface wake");
    out.add("awakening chambers");
    out.add("birth chamber");
    out.add("awakening");
    out.add("surface");
    out.add("wake");
    out.add("ridge");
    out.add("flux");
  }

  if (regionName.includes("guide threshold")) {
    out.add("guide threshold");
    out.add("threshold seams");
    out.add("threshold");
    out.add("guide");
    out.add("signal");
  }

  if (regionName.includes("hub chamber")) {
    out.add("hub chamber");
    out.add("hub burrows");
    out.add("hub");
    out.add("burrows");
    out.add("form");
  }

  if (regionName.includes("graveyard")) {
    out.add("graveyard");
    out.add("relic grave zones");
    out.add("grave");
    out.add("relic");
    out.add("collapse");
  }

  if (regionName.includes("comb threshold")) {
    out.add("comb threshold");
    out.add("threshold seams");
    out.add("comb");
    out.add("signal");
  }

  if (regionName.includes("aperture")) {
    out.add("aperture");
    out.add("arrival shell fields");
    out.add("shell fields");
    out.add("arrival");
    out.add("orbiter");
    out.add("presence");
  }

  if (regionName.includes("arrival shell")) {
    out.add("arrival shell fields");
    out.add("shell fields");
    out.add("arrival");
    out.add("orbiter");
    out.add("presence");
  }

  if (regionName.includes("signal plains")) {
    out.add("signal plains");
    out.add("gathering grounds");
    out.add("signal");
    out.add("plains");
    out.add("between signal");
  }

  if (regionName.includes("gathering grounds")) {
    out.add("gathering grounds");
    out.add("signal plains");
    out.add("gathering");
    out.add("between signal");
  }

  if (regionName.includes("helix")) {
    out.add("helix");
    out.add("macro route");
    out.add("macro foreshadow");
    out.add("confluence");
  }

  if (regionName.includes("inverted shell")) {
    out.add("inverted shell");
    out.add("mirror entry");
    out.add("mirror");
    out.add("relic collapse");
  }

  if (regionName.includes("e-strand")) {
    out.add("e-strand threshold");
    out.add("inorganic ocean strings");
    out.add("strings");
    out.add("threshold");
    out.add("entity ecology");
  }

  if (regionName.includes("seed exchange")) {
    out.add("seed exchange chamber");
    out.add("exchange truth");
    out.add("seed exchange");
    out.add("entity ecology");
  }

  if (regionName.includes("mirrored aperture")) {
    out.add("mirrored aperture");
    out.add("deep inversion");
    out.add("mirror");
    out.add("ocean of form");
  }

  if (regionName.includes("octave")) {
    out.add("octave");
    out.add("octave spine");
    out.add("between signal");
  }

  if (regionName.includes("twin strand confluence")) {
    out.add("twin strand confluence");
    out.add("twin strand");
    out.add("confluence");
  }

  if (regionName.includes("confluence")) {
    out.add("confluence");
  }

  if (regionName.includes("core choir")) {
    out.add("core choir");
    out.add("choir");
    out.add("host-scale");
    out.add("orbiter presence");
  }

  if (regionName.includes("great host")) {
    out.add("great host");
    out.add("host");
    out.add("host scale");
    out.add("entity ecology");
  }

  if (regionName.includes("final integration")) {
    out.add("final integration");
    out.add("final becoming");
    out.add("integration");
    out.add("confluence");
  }

  return Array.from(out);
}

function rowMatchesFamily(row, familyTags) {
  if (!familyTags?.length) return false;

  return rowHasAnyTag(
    row,
    [
      "regionFamily",
      "region_family",
      "bestRegions",
      "best_regions",
      "regionExamples",
      "region_examples",
      "regionAnchor",
      "region_anchor",
      "notes",
      "pack",
      "bestUsedFor",
      "best_used_for"
    ],
    familyTags
  );
}

function scoreRow(row, activeRegion, activeAct, familyTags) {
  let score = 0;

  if (rowMatchesRegion(row, activeRegion)) score += 100;
  if (rowMatchesFamily(row, familyTags)) score += 40;
  if (rowMatchesAct(row, activeAct)) score += 10;

  return score;
}

export function filterWorldRows(rows, activeRegion, activeAct, options = {}) {
  const {
    minScore = 1,
    limit = Infinity,
    includeActFallback = true,
    extraTextKeys = []
  } = options;

  const familyTags = getRegionFamilyTags(activeRegion, activeAct);

  const ranked = (rows || [])
    .map((row) => {
      let score = scoreRow(row, activeRegion, activeAct, familyTags);

      if (extraTextKeys.length && familyTags.length) {
        const extraValues = getRowValues(row, extraTextKeys);
        if (
          extraValues.some((value) =>
            familyTags.some((tag) => value.includes(tag) || tag.includes(value))
          )
        ) {
          score += 20;
        }
      }

      if (
        !includeActFallback &&
        score > 0 &&
        rowMatchesAct(row, activeAct) &&
        !rowMatchesRegion(row, activeRegion) &&
        !rowMatchesFamily(row, familyTags)
      ) {
        score = 0;
      }

      return { row, score };
    })
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score);

  const deduped = [];
  const seen = new Set();

  for (const item of ranked) {
    const key =
      clean(
        item.row?.objectiveId ||
          item.row?.identitySheetId ||
          item.row?.riskMatrixId ||
          item.row?.traversalModeId ||
          item.row?.microclimateId ||
          item.row?.visualLanguagePackId ||
          item.row?.bandPhaseId ||
          item.row?.puzzleLawId ||
          item.row?.ambientEncounterId ||
          JSON.stringify(item.row)
      ) || Math.random().toString(36);

    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item.row);

    if (deduped.length >= limit) break;
  }

  return deduped;
}

function rowMatchesRegionAnchor(row, activeRegion) {
  if (!activeRegion) return false;

  const regionTags = unique([
    normalize(activeRegion.name),
    normalize(activeRegion.regionId)
  ]);

  const anchors = getRowValues(row, ["regionAnchor", "region_anchor"]);

  if (!anchors.length) return false;

  return anchors.some((anchor) =>
    regionTags.some((tag) => anchor.includes(tag) || tag.includes(anchor))
  );
}

export function getBandPhaseRows(data, activeRegion, activeAct) {
  const rows = data?.bandsPhases || [];

  const directRegionRows = rows.filter((row) =>
    rowMatchesRegionAnchor(row, activeRegion)
  );

  if (directRegionRows.length) {
    return directRegionRows;
  }

  return rows.filter((row) => {
    const hasRegionAnchor = getRowValues(row, [
      "regionAnchor",
      "region_anchor"
    ]).length > 0;

    if (hasRegionAnchor) return false;

    return rowMatchesAct(row, activeAct);
  });
}

function getVisualPackIntentTags(activeRegion, activeAct, context = {}) {
  const tags = new Set(getRegionFamilyTags(activeRegion, activeAct));

  const addWords = (value) => {
    String(value || "")
      .toLowerCase()
      .split(/[^a-z0-9]+/g)
      .map((part) => part.trim())
      .filter((part) => part.length >= 4)
      .forEach((part) => tags.add(part));
  };

  [
    ...(context.identityRows || []),
    ...(context.objectiveRows || []),
    ...(context.riskRows || []),
    ...(context.traversalRows || []),
    ...(context.microclimateRows || [])
  ].forEach((row) => {
    Object.values(row || {}).forEach(addWords);
  });

  return Array.from(tags);
}

function scoreVisualPack(pack, tags) {
  const text = normalize(
    [
      pack?.pack,
      pack?.primaryShapes,
      pack?.surfaceLogic,
      pack?.motionLogic,
      pack?.lightColorBehavior,
      pack?.materialFeel,
      pack?.bestUsedFor,
      pack?.humanEcho,
      pack?.notes
    ]
      .filter(Boolean)
      .join(" ")
  );

  const packName = normalize(pack?.pack);
  let score = 0;

  tags.forEach((tag) => {
    if (!tag) return;
    if (text.includes(tag)) score += 2;
  });

  if (tags.includes("surface wake") || tags.includes("awakening")) {
    if (packName.includes("ridge of flux")) score += 80;
    if (packName.includes("ocean of form")) score += 20;
    if (packName.includes("between signal")) score += 8;
  }

  if (tags.includes("guide threshold") || tags.includes("threshold")) {
    if (packName.includes("between signal")) score += 80;
    if (packName.includes("ridge of flux")) score += 18;
    if (packName.includes("relic collapse")) score += 8;
  }

  if (tags.includes("hub chamber") || tags.includes("hub")) {
    if (packName.includes("ocean of form")) score += 80;
    if (packName.includes("between signal")) score += 16;
    if (packName.includes("entity ecology")) score += 12;
  }

  if (tags.includes("grave") || tags.includes("relic")) {
    if (packName.includes("relic collapse")) score += 90;
    if (packName.includes("orbiter presence")) score += 10;
  }

  if (tags.includes("orbiter") || tags.includes("arrival")) {
    if (packName.includes("orbiter presence")) score += 85;
    if (packName.includes("between signal")) score += 12;
  }

  if (tags.includes("entity") || tags.includes("host")) {
    if (packName.includes("entity ecology")) score += 85;
    if (packName.includes("ocean of form")) score += 18;
  }

  if (tags.includes("confluence") || tags.includes("integration")) {
    if (packName.includes("confluence")) score += 95;
    if (packName.includes("between signal")) score += 15;
    if (packName.includes("ocean of form")) score += 15;
    if (packName.includes("ridge of flux")) score += 15;
  }

  if (tags.includes("signal") || tags.includes("octave")) {
    if (packName.includes("between signal")) score += 75;
    if (packName.includes("confluence")) score += 14;
  }

  if (tags.includes("mirror")) {
    if (packName.includes("ocean of form")) score += 25;
    if (packName.includes("relic collapse")) score += 20;
  }

  return score;
}

export function getVisualLanguageRows(data, activeRegion, activeAct, context = {}) {
  const packs = data?.visualLanguagePacks || [];
  const tags = getVisualPackIntentTags(activeRegion, activeAct, context);

  return packs
    .map((pack) => ({
      pack,
      score: scoreVisualPack(pack, tags)
    }))
    .filter((item) => item.score >= 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.pack);
}