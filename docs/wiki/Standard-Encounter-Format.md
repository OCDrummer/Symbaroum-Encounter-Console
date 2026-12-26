# Standard Extended Encounter Format (SEEF) 1.0

The canonical authoring format is a UTF-8 JSON object. The machine-readable
schema is schema/encounter.schema.json. Use that file, the creation brief, this
reference and validated examples when briefing external AI or human authors.
The console has no AI provider integration.

## Required root fields

| Field | Type | Meaning |
|---|---|---|
| schemaVersion | string | Exactly "1.0" |
| id | string | Stable globally unique ID, letters/digits/dot/underscore/hyphen, max 80 characters |
| title | string | GM-facing encounter name |
| version | string | Independent content version, e.g. 1.0.0 |
| author | string | Creator attribution |
| provenance | enum | GM Created, Community Created, AI-Assisted, Published Reference, Mixed |
| synopsis | string | Short GM preview |
| background | string | Secrets, setting and motivations |
| region, habitat | string | Context filters, e.g. Wild Davokar / Forest |
| type, resistance | string | Encounter categories and estimated resistance |
| duration, party, preparation | string | Estimated playing duration, appropriate party, preparation |
| phases | array | At least one phase |
| resolutions | array of strings | Possible outcomes |

Optional root fields: image (Foundry-relative path), sources (array of attribution
strings), objectives, counters, events, actors, items, journals, tables, scenes.
Omit empty content when not needed. See examples for complete files.

## Phases
Each requires id, name, summary, narration and guidance; optional image.
Summary is a short GM roadmap entry; narration is player-facing; guidance is
GM-only. Stable IDs must survive content revisions. Phase ordering is suggested
only. Do not infer success from a phase being entered.

## Scoped components
Every component has its own stable id. Optional phases is an array of phase IDs.
Omit or use an empty array for encounter-wide scope. Scope describes presentation,
not an automatic trigger gate. To fire only upon entering a phase, explicitly use
a phase trigger. All pending critical events remain visible globally.

| Component | Required fields | Additional fields |
|---|---|---|
| objectives | id, label | phases |
| counters | id, label, initial, min, max | phases |
| events | id, title, text, trigger | phases, actions |
| actors/items/journals/scenes | id, name | phases, uuid, text, image, data |
| tables | id, name | phases, uuid, text, image, data, entries |

Counter values must be finite and satisfy min <= initial <= max. Objective state
starts false. Events begin Pending; their receipts are stored independently of
the definition. IDs must be unique per component category.

## Trigger definitions

| kind | Required additional fields |
|---|---|
| manual | none |
| phase | phase (phase ID) |
| objectives | ids (nonempty objective ID array; all true) |
| counter | id (counter ID), value (threshold) |
| round | value (linked Foundry combat round) |
| minutes | value (encounter elapsed minutes) |
| day | value (elapsed days), when (active/suspended/always) |

Threshold comparisons are >=. Only one-shot events are supported in alpha.
Events may have optional actions: { "kind": "counter", "id": "alert", "delta": 1 }
or { "kind": "objective", "id": "gate", "value": true }. No scripts, executable
macros, external callbacks or character sheet mutations are permitted. GM chat
summarizes triggered event text; the GM resolves any described rules manually.

## Native documents
Use an existing Foundry UUID, or supply native document data only after verifying
the specific installed system schema. A text-only entry is a reference, not a
native actor. Journal entries with text and roll tables with entries are
materialized by the importer. Native artifact powers are system-dependent
embedded Item data; do not guess the structure. Use plain text and actual image
paths, never arbitrary HTML or external URLs. Set source provenance explicitly.
No raw scripts are accepted. The author must have rights to distribute assets.

## Example minimal encounter

```json
{
  "schemaVersion":"1.0","id":"gm-example","title":"The Empty Camp",
  "version":"1.0.0","author":"GM","provenance":"GM Created",
  "region":"Ambria","habitat":"Road","type":"Investigation","resistance":"Ordinary",
  "duration":"20 minutes","party":"3–5 PCs","preparation":"None",
  "synopsis":"A deserted camp contains a still-warm meal.",
  "background":"The party ahead fled a landslide.",
  "phases":[{"id":"approach","name":"Approach","summary":"Inspect the empty camp.",
    "narration":"A pot bubbles beside an abandoned bedroll.",
    "guidance":"A Vigilant test reveals footprints leading away."}],
  "objectives":[{"id":"tracks","label":"Find the footprints"}],
  "events":[{"id":"find","title":"Trail found","text":"Reveal the path.",
     "trigger":{"kind":"objectives","ids":["tracks"]}}],
  "resolutions":["Follow the trail","Continue traveling"]
}
```

## Packaging and validation
In the alpha a JSON file can be pasted or selected. Upload image assets to Foundry
separately and use relative paths such as worlds/my-world/encounters/cover.webp.
No ZIP extraction or compendium database building is implemented yet.
An external author should return JSON and actual asset files, not fabricated links.
Run JSON Schema validation plus cross-reference checks; runtime validation is an
additional defense, not a guarantee of mechanical or lore accuracy. Existing IDs
are rejected on import. Content migration and portable UUID mapping are planned.
