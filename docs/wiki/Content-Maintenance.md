# Content Maintenance

[Home](Home.md) / [Library](Library.md) / Content Maintenance

Open **GM Tools → Reset and Maintenance** for Repair Content (restore missing managed documents), Validate Library (check links and definitions) or Content Updates (review supported legacy repairs). These are separate from importing a collection.

## Update an existing collection

1. Back up your world and update Encounter Console from the usual module manifest.
2. Download [Collection 2.0.0](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/collection-v2.0.0), extract the outer ZIP and select the 43 individual packages in **Library → Import → Import Packages**.
3. Select **Overwrite All (Archive Previous)** and start import. This is the recommended option for major revisions, including the three bundled samples.
4. Wait for the progress dialog and GM-only Import Summary. Expand a result group for details. If an encounter is active or suspended, finish or abandon it normally before retrying its package.

| Import mode | What happens to an existing encounter |
|---|---|
| **Overwrite All (Archive Previous)** | Install the complete incoming definition and all new native documents; preserve the prior definition and native documents. |
| Update in Place | Apply supported changes whose original fields can be verified; retain original document UUIDs. Report conflicts rather than replace customized fields or incompatible structures. |
| Ask for each | Show installed and incoming revisions; choose overwrite/archival, in-place update, skip or copy. |
| Skip all | Leave existing entries untouched. |
| Import as copies | Create independent encounter IDs and document links. |

The revision installer creates new documents in staging folders, resolves local native rules where available, and links the generated journals and roll tables. Only after those steps succeed does it switch the library entry. Previous module-owned document folders are labeled **Archived** with the old version and revision identifier. Old actor sheets, notes, tokens and historical links continue to reference old document UUIDs. New runs use the new UUIDs. External links and player inventories are not deleted or rewritten. Customized content is retained in the archive, not automatically merged into the new version. Review the archived documents if you want to carry specific campaign modifications forward. The previous definition is retained privately; restoring an entire previous world state requires your world backup.

A failed install rolls back the staged documents and restores prior archive flags and folder names. Artwork uploaded during a failed attempt may remain as unused files; it does not overwrite prior artwork.

## Example: 43 existing encounters, one active

| Import Summary | Count |
|---|---:|
| Packages Selected | 43 |
| Imported | 0 |
| Updated | 42 |
| Skipped | 1 |
| Conflict | 0 |
| Failed | 0 |
| Unprocessed | 0 |

**Updated (42)** — Previous revision archived.

**Skipped (1)** — The Barge of Reed Names: Active.

This is an illustrative result assuming all 42 other packages are eligible and install successfully. Selecting the identical packages again skips packages already current rather than producing new duplicates.

| Result | Meaning |
|---|---|
| Imported | A new encounter ID was installed. |
| Updated | A revision was installed, or a verified in-place update applied. |
| Skipped — Already current | The same package was already imported. |
| Skipped — Active / Suspended | The current run is protected. |
| Skipped — Review Required | An in-place legacy definition has no verified baseline. Use archival overwrite or review individually. |
| Conflict | An in-place update would conflict with actual edits or structural changes. |
| Failed | Package validation or installation failed. Read the reason and retry that package. |
| Unprocessed | Import stopped before processing the package. |

[← Previous: Currency](Currency.md) · [Next: Integration →](Integration.md)
