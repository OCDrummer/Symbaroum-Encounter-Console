# Content Maintenance

[Home](Home.md) / Content Maintenance


Open **GM Tools → Reset and Maintenance**. Repair Content restores missing managed documents and performs supported legacy repairs; it does not install the separate collection. Validate Library reports missing links and invalid definitions. Content Updates offers the GM-reviewed actor and journal rebuild for recognized older collection versions. Back up first.

To install or update external collection packages, use **Library → Import → Import Packages**. Select individual ZIP packages rather than the outer collection archive. At the start choose Ask, Overwrite All, Skip All or Import as Copies. Ask is the default; it pauses for each existing ID and displays the installed and incoming versions. At that point you can also switch the remaining batch to overwrite or skip. Conflicts and active/suspended encounters are protected. Legacy definitions without a trusted baseline require review. Review the compact final GM chat summary: Imported, Updated, Skipped, Conflict, Failed and Unprocessed. Expand each result group to see individual packages and the conflict reasons. Do not mistake a skipped package for an update. Keep a backup; no fresh installation is necessary just to attempt an update.

## Updating the collection after the 1.1.13 false-conflict report

1. Back up the world, update Encounter Console to **1.1.14**, and restart Foundry.
2. Reuse the 1.1.13 collection ZIP (or download the current collection); extract it and select the 43 individual ZIPs in **Library → Import → Import Packages**.
3. Choose **Overwrite All**. Exact previous or already-applied appraisals are recognized. The module updates only verified generated reward paragraphs and preserves surrounding GM notes, existing journal pages, actors and item UUIDs.
4. Review the summary. For example, if all packages are otherwise eligible and The Barge of Reed Names is active, 42 update and one is protected. Finish or abandon that run normally before updating its definition; do not delete a run simply to clear a conflict.

![Example: compact import summary with an active encounter protected](images/v114-import-summary.png)

An overwrite applies only supported, reviewed changes, retaining recognized world-document IDs. Conflicts, including genuine edits to the specific updated field/paragraph, unknown documents, incompatible equipment, missing/ambiguous generated pages or active/suspended encounters, are reported instead of forcibly replacing them. Unrelated notes remain intact. Revisit conflicts individually; do not delete campaign records merely to clear one.

---

[← Previous: Currency](Currency.md) · [Next: Integration →](Integration.md)


| Import outcome | Meaning |
|---|---|
| Skipped — Active | An active run is protected. |
| Skipped — Suspended | A suspended run is protected. |
| Skipped — Review Required | A legacy definition has no verified unchanged baseline. Review individually. |
| Skipped — GM Selected | The GM chose Skip or declined a legacy review. |
| Conflict | Actual GM edits or incompatible managed documents need review. |

Overwrite All does not overwrite active or suspended runs. Original bundled samples with a verified unchanged definition fingerprint can be updated without a separate legacy review; changed native documents still require review. The collection remains revision 1.4.0; there is no need to reimport an unchanged package solely because the module version advances.
