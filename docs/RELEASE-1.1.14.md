# Encounter Console 1.1.14 — collection overwrite hotfix

The 1.1.13 overwrite importer incorrectly compared live source Items against only their old template, even when startup or repair had already applied the incoming value. Generated journal pages were also compared byte-for-byte. The result could be a batch of conflicts, with no updates.

- Accept only known old or incoming changed field values and the native blank Cost default. Genuine custom descriptions, prices, definition edits and unknown documents remain protected.
- Compare equivalent browser HTML serialization; when a revision is confined to generated paragraphs, patch only unambiguous unchanged reward paragraphs within existing journal HTML, retaining surrounding notes and layout. Already-updated paragraphs are left alone. Do not overwrite edited or missing/ambiguous target paragraphs.
- The exact Drimak mining-pick revision can be applied in-place when the updated fields match the known previous or incoming template; unrelated equipment and state are preserved.
- Compact GM-only counts appear above expandable package details. The Barge of Reed Names (or any active/suspended encounter) is still protected.

## Verification

The focused Node regression suite reconstructs the exact v1.1.12 definitions from a versioned fixture and the existing 1.4.0 content. It simulates the previous release's already-applied appraisal, older generated markup and appended GM notes, plus one active Barge encounter. Forty-two eligible updates complete with the same native-document IDs; one active encounter is protected. Separate checks cover initial blank Cost, idempotence, genuine edits, unrecognized documents, suspended runs, and compact summary. CI additionally executes browser HTML normalization and summary capture, the entire regression suite, collection/schema/workbook verification, package verification, and Wiki publication.

The collection content revision is unchanged from 1.1.13; the ZIPs may be reused. Back up and retry the 43 individual packages after restarting with the new module. Actual live Foundry VTT v13 world migration is not available here and remains unverified; the test is a modeled installed-world upgrade, not a promise that every real-world conflict is false. Real GM edits can require individual review.
