# Content Maintenance

[Home](Home.md) / [Library](Library.md) / Content Maintenance

Open **GM Tools → Reset and Maintenance** for Repair Content (missing documents), Validate Library (definitions and links), Content Updates (supported legacy actor rebuilds) and **Refresh GM Guides** (journal ordering, layout and targeted edition-2 errata). These actions are distinct from importing a collection.

## Update or install adventures

1. Back up your world and update Encounter Console through the normal manifest.
2. Download [Encounters Collection 2.1.0](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/collection-v2.1.0). Extract the outer ZIP and select the individual packages under **Library → Import → Import Packages**.
3. Choose an import option in the compact dialog. Hover over an option for details; the text below changes with your selection.
4. Start Import and wait for the GM-only Import Summary.

| Import mode | Existing encounters |
|---|---|
| **Overwrite All (Recommended)** | Replace managed content; no complete permanent revision archives. Compatible native document and embedded page/item IDs are retained. Customizations to managed content may be lost. |
| **Overwrite All and Archive** | Install fresh native documents and retain the previous definition and documents in archived folders. |
| **Update in Place** | Apply compatible changes only when the prior fields can be verified. Preserves GM edits and UUIDs; reports genuine incompatibilities. |
| Ask for Each Encounter | Compare installed and incoming revisions; choose per encounter or apply the choice to remaining packages. |
| Skip Existing | Import only new encounter IDs. |
| Import as Copies | Create independent encounter IDs and documents. |

**Archive Warning:** Previous adventure documents are retained. Repeated imports may clutter Foundry directories, increase world storage and affect performance.

**Overwrite Warning:** Existing customizations to managed adventure content may be lost. Back up the world first. Matching native documents and pages retain their IDs; new or incompatible documents require new IDs. Unrelated or player-owned documents and historical encounter records are preserved. Individual obsolete documents with known campaign references are retained rather than breaking links. Archived versions from previous imports are not automatically purged.

The importer stages complete revisions and validates native creation before applying the change. Failed installs roll back the staged data and prior managed fields. Only after the library state is saved are staging documents and unreferenced obsolete sources removed. Unused uploaded artwork may remain after a failure; prior artwork is not overwritten. A cleanup warning means the import was saved but a staged or obsolete document may remain.

## Example: fresh install, then import all 43

The three bundled samples already exist; the other 40 are new.

| Import Summary | Count |
|---|---:|
| Packages Selected | 43 |
| Imported | 40 |
| Updated | 3 |
| Skipped | 0 |
| Conflict | 0 |
| Failed | 0 |
| Unprocessed | 0 |

**Updated (3)** — Replaced without archive: The Weight of a Promise, The Forest That Holds Its Breath, The Last Caravan of Winter.

In an existing world with 43 older encounters and The Barge of Reed Names active, expect 42 updates and one skipped, assuming no other errors. Finish or abandon the active encounter normally before retrying. Importing the identical 43 files again skips them rather than producing duplicates.

| Result | Meaning |
|---|---|
| Imported | New encounter ID installed. |
| Updated | Selected overwrite, archival revision or verified in-place update succeeded. |
| Skipped — Already current | Identical package already imported. |
| Skipped — Active / Suspended | Existing run is protected. |
| Skipped — Review Required | In-place legacy definition has no verified baseline. |
| Conflict | In-place mode found genuine incompatible or edited content. |
| Failed | Validation or installation failed; read reason and retry package. |
| Unprocessed | Import stopped before processing the package. |

## Refresh installed journals without reimporting

Open **GM Tools → Reset and Maintenance → Refresh GM Guides**. Confirm the action. Managed GM-only journals are sorted and refreshed; appended notes remain, rewritten or ambiguous pages stay intact, and custom pages remain after the generated sequence. Active/suspended encounters are skipped. The action also applies narrow recognized edition-2 text corrections to unchanged managed fields, including Ulmo's obsolete Sixth Sense reference and the contradictory Unfallen Leaf sale price. See [GM Guides](GM-Guides.md).

[← Previous: Currency](Currency.md) · [Next: GM Guides →](GM-Guides.md)

