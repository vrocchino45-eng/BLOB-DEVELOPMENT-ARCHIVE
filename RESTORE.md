# Retrieve historical evidence

1. Sign in to the private GitHub repository and start at the [master index](MASTER-ARCHIVE-INDEX.md). Search for the original development directory or identity.
2. In the linked checkpoint manifest, look up the original relative path. Open the corresponding readable path when present. The SHA-256 identifies its exact bytes. Several original paths may intentionally point to the same readable Git file.
3. Download the corresponding ZIP part from the authorized release. Compare its SHA-256 with the archive record, then extract into an empty directory independent of the original checkout. Keep the original directory name as the restoration root. A ZIP contains relative paths and only admitted files.
4. Compare the restored bytes to the per-member SHA-256 and length. The manifest preserves original path to archive mapping. Restore multiple parts into one empty original-name directory only after verifying there are no colliding member paths.
5. Read explicit exclusions and selected-source boundaries. An indexed root may still await publication. Git metadata, developer credentials, personal data, caches, dependency trees, unknown payloads, and unreviewed embedded bundles remain in their original local custody.

The private repository archives copies for inspection. Source commit, archive publication, independent test evidence, runtime enablement, production ancestry and human acceptance have separate meanings.
