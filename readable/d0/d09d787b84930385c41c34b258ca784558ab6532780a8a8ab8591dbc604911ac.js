function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function row(label, value) {
  return `
    <div class="stack-row">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function section(title, body) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${escapeHtml(title)}</h3>
      ${body}
    </div>
  `;
}

function sheetRows(sheets) {
  if (!sheets?.length) return '<p class="subtle">No workbook sheet data loaded.</p>';

  return `
    <div class="stack-list">
      ${sheets
        .map(
          (sheet) => `
            <div class="stack-row">
              <span>${escapeHtml(sheet.order)}. ${escapeHtml(sheet.sheetName)}</span>
              <strong>${escapeHtml(sheet.integrationStatus)} · ${escapeHtml(sheet.rowCount)} rows</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function coverageRows(items) {
  if (!items?.length) return '<p class="subtle">No coverage rows loaded.</p>';

  return `
    <div class="stack-list">
      ${items
        .map(
          (item) => `
            <div class="stack-row">
              <span>${escapeHtml(item.sheetName)}</span>
              <strong>${escapeHtml(item.matchedRowCount ?? 0)} / ${escapeHtml(item.sourceRowCount ?? 0)} matched</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function statusGroups(manifest) {
  const byStatus = manifest?.totals?.byStatus || {};
  return Object.entries(byStatus)
    .map(([status, count]) => row(status, count))
    .join("");
}

function domainGroups(manifest) {
  const byDomain = manifest?.totals?.byDomain || {};
  return Object.entries(byDomain)
    .map(([domain, count]) => row(domain, count))
    .join("");
}

export function renderWorkbookTab(state) {
  const data = state.data || {};
  const manifest = data.workbookManifest || { totals: {}, sheets: [] };
  const coverage = data.workbookCoverage || {};
  const dossierValidation = data.validation?.regionDossiers || {};
  const activeSubtab = state.get().workspace?.activeSubtabs?.workbook || "overview";

  const sheets = manifest.sheets || [];
  const activeSheets = sheets.filter((sheet) => sheet.integrationStatus === "registry_active");
  const dossierSheets = sheets.filter((sheet) => sheet.integrationStatus === "dossier_indexed");
  const stagedSheets = sheets.filter((sheet) => sheet.integrationStatus === "staged_unpromoted");

  if (activeSubtab === "sheets") {
    return `
      <div class="group">
        <h3>Workbook Sheets</h3>
        <p class="subtle">All sheets from workbook.export.json, classified by how the sandbox currently uses them.</p>
        ${sheetRows(sheets)}
      </div>
    `;
  }

  if (activeSubtab === "coverage") {
    return `
      <div class="group">
        <h3>Coverage + Promotion Status</h3>
        <p class="subtle">This is the bridge between the 179-sheet workbook and generated registries/dossiers.</p>
        ${section("Integration Status", statusGroups(manifest))}
        ${section("Domain Split", domainGroups(manifest))}
        ${section("Region Dossier Sheet Coverage", coverageRows(dossierValidation.sheetCoverage || []))}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Workbook Spine</h3>
      <p class="subtle">V3.1 turns the workbook into a visible source spine instead of leaving unused sheets hidden inside workbook.export.json.</p>

      <div class="stack-list">
        ${row("Total Sheets", manifest.totals?.totalSheets ?? sheets.length)}
        ${row("Total Workbook Rows", manifest.totals?.totalRows ?? 0)}
        ${row("Registry Active Sheets", activeSheets.length)}
        ${row("Region Dossier Indexed Sheets", dossierSheets.length)}
        ${row("Staged / Unpromoted Sheets", stagedSheets.length)}
        ${row("Region Dossiers", dossierValidation.dossierCount ?? data.regionDossiers?.length ?? 0)}
        ${row("Dossier Indexed Sheets", dossierValidation.indexedSheetCount ?? 0)}
        ${row("Empty Sheets", coverage.emptySheets?.length ?? 0)}
      </div>

      ${section(
        "Next Integration Queue",
        stagedSheets.length
          ? sheetRows(stagedSheets.slice(0, 24))
          : '<p class="subtle">No staged sheets remain.</p>'
      )}
    </div>
  `;
}
