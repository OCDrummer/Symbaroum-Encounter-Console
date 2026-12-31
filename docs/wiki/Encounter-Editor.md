# Encounter Editor — Import, Edit, Duplicate and Export

[Home](Home.md) / Encounter Editor


[Home](Home.md) · [Creator Guide](Creator-Guide.md) · [SEEF Specification](Standard-Encounter-Format.md)

## Overview

The editor works with SEEF, the **Standard Extended Encounter Format**. It is a structured JSON definition containing the encounter's identity, narrative phases, mechanics and associated document data. SEEF separates content from the console software.

![SEEF JSON editor with scrollable text area](images/v113-editor.png)

*Rendered from the module interface with sample encounter data.*

![Illustrative editor showing validation and compact review sections](images/15-editor-review.webp)

*Editor: selected encounter, editable definition, file import, validation and export. Use New Encounter to start a separate draft.*

## Existing Encounter

1. Select an encounter in Library or open an active encounter.
2. Click **Encounter Editor**. Its definition loads automatically. Alternatively, choose the named encounter from the Editing menu.
3. Make changes in the JSON text area.
4. Click **Validate & Preview**. Resolve errors; review warnings and preview. Expand Actors and Creatures, Items and Rewards, Narrative Phases and Roll Tables to verify content. Copy Validation Report appears only when there are warnings or errors.
5. Select **Save Changes** to update the library definition. Running encounters preserve their original structural snapshot and tracked progress.

For native actor/item changes, open the actual Foundry sheet and edit it normally. Export Package captures current native document data, whereas Export JSON captures the draft with current linked native documents. Do not maintain the same sheet data in two places.

## Worked Example — Duplicate and Modify

1. Load The Weight of a Promise.
2. Click **Duplicate**, enter **The Weight of a Promise — Modified**, then confirm.
3. Open the copied actor folder, click the copied Creditor and change its Toughness or traits.
4. Return to the editor and modify the phase guidance as desired. Validate and save.
5. Open the original encounter to confirm its actor and item were not changed.

Each copy has a new encounter ID and independent native documents. Names remain unchanged by default; set suffix policy in GM Tools. Review custom embedded reference links and scene tokens before sharing an adapted pack.

## Import a New Encounter

- **JSON:** choose a .json file or paste the definition. The schema accepts SEEF 1.0, 1.1 and 1.2.
- **ZIP:** select a portable encounter pack with encounter.json and flat assets/ image files. The importer checks file limits and validates the definition. Assets are uploaded only when the GM accepts the pack.
- Select **Validate & Preview**, check errors/warnings, then **Accept & Add to Library**.

Do not run untrusted native data without reviewing it. The validator rejects executable content and unsafe keys.

## Export and Share

| Button | Output |
|---|---|
| Export JSON | Encounter definition, including current linked native document data |
| Export Package | ZIP including current native document data and referenced local artwork |
| Copy Creation Template | Authoring brief for a GM or external AI |
| Open Creation Kit | Links to specification, schema and sample definitions |

Use a new, empty test world to verify a portable pack before sharing. The editor is currently a JSON-based tool; it is not yet a full form-based authoring environment.

### Artwork and Collection Imports

The individual ZIP contains `encounter.json` plus flat `assets/` images. An accept uploads the packed images to `worlds/<world-id>/encounter-console/<encounter-id>/` and rewrites references. Images remain after restart. Bare JSON with relative `assets/` references requires the matching ZIP; the application reports missing art instead of silently installing broken references. Existing `modules/`, `worlds/`, `systems/` and `icons/` paths are local to the target installation. Export Package collects local artwork; inspect custom journal HTML, scene thumbnails and manually linked references before sharing. Bulk import validates each ZIP, displays progress and reports imported, skipped and failed entries individually in GM chat. A bad ZIP does not block the other selections.

---

[← Previous: Events and Mechanics](Events-and-Mechanics.md) · [Next: History →](History.md)

## Editor toolbar

Encounter Creation Guide opens the creator reference; Copy Creation Template copies the creation brief; New Encounter begins a blank definition. The eraser (Clear Editor) explicitly confirms before clearing the working draft and leaves all saved encounters unchanged.

The SEEF JSON textbox scrolls vertically only when needed, wraps long lines without altering saved JSON, and retains its bottom-right manual resize handle. The import, validation and export controls remain outside the text area.
