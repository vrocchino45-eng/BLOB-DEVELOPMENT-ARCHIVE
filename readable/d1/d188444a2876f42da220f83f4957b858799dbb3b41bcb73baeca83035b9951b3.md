# Shared evidence and publication procedure

This procedure is proposed for general use after the DEV-02 pilot. Apply existing authorization and qualification rules first. The current checkpoint models the procedure in an isolated clone and documents all deviations.

1. **Freeze inputs.** Record exact governing order, base ref/SHA/tree, code and fixture file fingerprints, qualification limits, platform/tool versions, protected refs and earlier receipt references. Attach the source receipt to each lane. Capture the original worktree status and index before any isolated Git operation. Confirm worktree creation and dependency availability before starting tests.
2. **Admit scope.** Use Git's NUL-delimited diff and explicit staged/untracked inventory to collect add, modify, delete and rename boundaries. Apply allowed and forbidden paths. Review any disposition change and the file-to-owner mapping. Record explicit ref advantages or differences only if authorized. A proposed clause or a permissive selector never grants authority.
3. **Plan and execute.** Select an additive dependency closure, pin the original case identifiers and mandatory gates, then run the existing approved suites. Raw output records the stable case ID, branch/base/tree, fixture/environment hash, exact command, platform, duration, status/exit code, counts and any failure or evidence path. Keep one archive path per run and the observed hash. Track provenance relative to the package so the check is repeatable without machine paths.
4. **Generate report rows.** Use ‘fresh pass’ or ‘fresh fail’ only for a run against the recorded payload. Use ‘carried forward’ with exact prior receipt, scope and dependency key. Report ‘baseline exception’, ‘blocked’, or ‘not run’ separately and give the dependency. An aggregate verdict cannot erase a failing case or change freshness. Hash evidence files once and reference them by SHA-256. Add human, video and hardware witness records if the order requires them.
5. **Validate the exact publication.** Check author and Director authority, exact direct parent and branch, full staged/planned diff comparison, tree parity for locked source, all report links, exact manifest SHA-256s and disclosure. Confirm the destination is a permitted new ref, then use a normal non-forced push only to that ref. Preserve all prior refs, other candidates, recovery files and historical failure records. Keep raw private test output separate if needed, with a precise public summary and archive reference.
6. **Read back independently.** Read remote refs again and compare the authorized addition against the live complete prior map. Retrieve all new files fresh by exact commit, including the manifest, and compare their raw bytes. Reconfirm the original checkout, candidate refs and archive custody. Record the resulting receipt and its SHA-256 with the archive.

## Prototype commands

Run the prototype with Python 3.13 or newer. The pilot should verify equivalent matching against the existing Python 3.12 Connection 62 environment or deliberately keep the prototype outside that runner.

~~~text
python tools/workflow_preflight.py snapshot <original-root>
python tools/workflow_preflight.py verify <before-receipt.json> <original-root>
python tools/workflow_preflight.py verify-remote <before-ref-list> <after-ref-list> <approved-new-refs.json>
python tools/workflow_preflight.py scope <changed-and-scope.json>
python tools/workflow_preflight.py select REGRESSION-RULES.v1.json <changed-and-gate.json>
python tools/workflow_preflight.py inventory <approved-staging-directory> <relative-path-array.json>
~~~

The coordinator provides machine paths locally. Committed records identify paths relative to the repository and omit private output, credentials and caches. The prototype performs read-only Git operations and emits one result to standard output. These commands do not run tests or publish commits. Continue using the [WC01 publication controls](../../construction/WC01/operations/BASELINE_PUBLICATION.md), existing runners, and the original [Build Strategy](../parallel-v0.1/references/BUILD_STRATEGY_REFERENCE.md).
