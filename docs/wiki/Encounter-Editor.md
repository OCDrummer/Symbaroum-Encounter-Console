# Encounter Editor — Import, Edit, Duplicate and Export

[Home](Home.md) · [Creator Guide](Creator-Guide.md) · [SEEF Specification](Standard-Encounter-Format.md)

## Overview

The editor works with SEEF, the **Standard Extended Encounter Format**. It is a structured JSON definition containing the encounter's identity, narrative phases, mechanics and associated document data. SEEF separates content from the console software.

![Encounter Editor showing selected encounter's JSON and validation controls](images/05-editor.webp)

*Editor: selected encounter, editable definition, file import, validation and export. Use New Encounter to start a separate draft.*

## Existing Encounter

1. Select an encounter in Library or open an active encounter.
2. Click **Encounter Editor**. Its definition loads automatically. Alternatively, choose the named encounter from the Editing menu.
3. Make changes in the JSON text area.
4. Click **Validate & Preview**. Resolve errors; review warnings and preview.
5. Select **Save Changes** to update the library definition. Running encounters preserve their original structural snapshot and tracked progress.

For native actor/item changes, open the actual Foundry sheet and edit it normally. Export Package captures current native document data, whereas Export JSON writes the editor draft. Do not maintain the same sheet data in two places.

## Worked Example — Duplicate and Modify

1. Load The Weight of a Promise.
2. Click **Duplicate**, enter **The Weight of a Promise — Modified**, then confirm.
3. Open the copied actor folder, click the copied Creditor and change its Toughness or traits.
4. Return to the editor and modify the phase guidance as desired. Validate and save.
5. Open the original encounter to confirm its actor and item were not changed.

Each copy has a new encounter ID and independent native documents. Names remain unchanged by default; set suffix policy in GM Tools. Review custom embedded reference links and scene tokens before sharing an adapted pack.

## Import a New Encounter

- **JSON:** choose a .json file or paste the definition. The schema accepts SEEF 1.0 and 1.1.
- **ZIP:** select a portable encounter pack with encounter.json and flat assets/ image files. The importer checks file limits and validates the definition. Assets are uploaded only when the GM accepts the pack.
- Select **Validate & Preview**, check errors/warnings, then **Accept & Add to Library**.

Do not run untrusted native data without reviewing it. The validator rejects executable content and unsafe keys.

## Export and Share

| Button | Output |
|---|---|
| Export JSON | Encounter definition in the editor |
| Export Package | ZIP including current native document data and referenced local artwork |
| Copy Creation Template | Authoring brief for a GM or external AI |
| Open Creation Kit | Links to specification, schema and sample definitions |

Use a new, empty test world to verify a portable pack before sharing. The editor is currently a JSON-based tool; it is not yet a full form-based authoring environment.
