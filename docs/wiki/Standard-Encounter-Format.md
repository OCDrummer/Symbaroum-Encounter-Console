# Standard Extended Encounter Format (SEEF) 1.2

[Home](Home.md) / Standard Encounter Format


An open structured content convention specific to this console, not an official Symbaroum or Foundry standard. Machine-readable source: `schema/encounter.schema.json`. Versions 1.0 and 1.1 are accepted for backward compatibility. 1.2 adds stable codes, required scaling guidance and native actor completeness checks.

## Required root fields

`schemaVersion` ("1.2"), `id`, `title`, `version`, `author`, `provenance` (GM Created, Community Created, AI-Assisted, Published Reference, Mixed), `region`, `habitat`, `resistance`, `type`, `duration`, `party`, `preparation`, `synopsis`, `background`, `phases` (nonempty), `resolutions` (nonempty). For 1.2, provide `code` and `scaling`, and a unique `code` on each record in each group. Optional `image`, `sources`, `modifiedFrom`, `elements`, and arrays described below.

Use stable ASCII IDs, max 80 characters; IDs are unique within their groups. Text must not contain executable script/HTML. Imported native document data must use the target system schema; keep exact authored stats in descriptive text for manual troubleshooting.

## Elements
`elements: [{ "name": "Negotiation", "description": "Mediate the disagreement.", "potential": false }]`. Supported names: Combat, Negotiation, Investigation, Exploration, Hazards, Survival, Moral Dilemma, Puzzles, Corruption, Mystical, Stealth, Pursuit. Use on root and individual phases. The console displays icons, written labels and guidance. Potential labels indicate avoidable content.

## Phases
Each: `id, name, summary, narration, guidance`; optional `image, elements`. A phase row switches the current phase. Narration is player-facing; guidance is private. Nonlinear progression is allowed.

## Scopes
Records in objectives, counters, events, actors, items, journals, tables and scenes can specify `phases: ["investigate"]`. Omission or empty list means encounter-wide. Documents may be shared by phases without duplicate world records.

## Objectives, counters, events
Objective: id, label, phases. Counter: id, label, min, max, initial, phases. Event: id, title, text, trigger, optional phases and actions. Triggers:
- {"kind":"manual"} — GM sets Triggered.
- {"kind":"phase","phase":"cross"} — entry of specified phase.
- {"kind":"objectives","ids":["clue"]} — all true.
- {"kind":"counter","id":"activity","value":3} — threshold.
- {"kind":"round","value":3} — linked Foundry combat round.
- {"kind":"minutes","value":60} — local elapsed time.
- {"kind":"day","value":2,"when":"always"} — active/suspended days; valid when active, suspended, always.

Safe actions: {"kind":"counter","id":"activity","delta":1}, {"kind":"objective","id":"clue","value":true}. No macros, arbitrary commands or embedded JS.

## Native Documents
Each record requires id/name; optional phases, uuid (existing native reference), data (native document source), image, text, description, aliases. For portable content provide data, not only UUID; UUIDs are world-specific. Exported ZIP records use sourceUuid solely to remap source-world references. Actor disposition and abilities are optional quick summaries; native actor items override summaries when available. Supply portrait img and prototypeToken.texture.src. Standard Foundry ownership defaults private.

Example:
```json
{"id":"edrena","name":"Edrena","aliases":["Edrena"],"phases":["approach"],"description":"Tollkeeper","disposition":"Non-hostile","image":"assets/edrena.webp","data":{"type":"monster","img":"assets/edrena.webp","prototypeToken":{"name":"Edrena","texture":{"src":"assets/edrena-token.webp"}},"system":{"attributes":{"accurate":{"value":7}}}}}
```
This is abbreviated; include all attributes, equipment, health and custom rule notes in actual content. For journals, `generated:true` creates separate structured GM pages; `text` is a fallback. Use short description for listing. Tables: supply entries as nonempty strings for equal probabilities, or native data for weighted tables. Add description, rollWhen, frequency. Provide item data including powers using actual Symbaroum item schema. For scene data, use a reviewed native export.

## Portable Package
ZIP contains encounter.json and flat assets/ image files. Native source data is captured on export; import assigns new document IDs and rewrites supported UUID links. Do not include executable macros or arbitrary files. Use a unique encounter ID for another import, or Duplicate after loading. Local artwork only; no AI service required. No automatic import of a package as a Foundry compendium database in this release.

## Provenance and review
Use verified official book/page only when known; distinguish homebrew mechanical effects and names from licensed official rules. Never invent citations. Original images should be rights-cleared.

## SEEF 1.2 Native Actor Completeness

Every created actor has eight native attribute values, health/toughness and corruption thresholds, `img`, `prototypeToken.texture.src`, and a native `data.items` array. Use the actual `monster`/`player`, `weapon`, `armor`, `equipment`, `ability`, `trait`, `mysticalPower`, `ritual`, `artifact`, `boon` and `burden` types as applicable. Weapons specify `baseDamage` and active state; armor `baseProtection` and appropriate state. Powers and traits specify active proficiency and all rule details. `data.items[].flags["symbaroum-encounter-console"].code` supplies stable embedded-item codes. Codes are technical metadata, not gameplay UI labels. Inventory is not required for a creature that genuinely carries none, but explain appropriate attack/defense and natural traits. No false official citations.

Original NPC names follow broad cultural conventions (ordinary Ambrian names generally without surnames on new content; use clan references only when verified). Existing sample names are retained to preserve associations. A public technical template reference is [Symbaroum System](https://github.com/pwatson100/symbaroum). It is not an official rulebook citation.

## Contextual Rewards and Native Actions

Use an earned, phase-scoped reward with optional `rewardClass`: Curiosity, Mystical Treasure, Artifact, Greater Artifact or Mundane. Major encounters should offer a narratively justified magical reward; never guarantee it. Use original artwork and give appearance separately from power mechanics. For Symbaroum native equipment set `system.isArtifact:true` and `system.power` with numeric string keys starting at zero; powers have name, description, action and corruption. Use A (Active), M (Movement), T (Full Turn), F (Free), P (Passive), R (Reaction), S (Special); active learned ability levels need the correct code. Include binding, tests, effects, duration, limits and meaningful cost. A greater artifact may have multiple stronger powers, including GM-adjudicated time effects, never an automatic world rollback. Do not duplicate phase rewards in the overall section. Keep provenance in SEEF and exports, not as a Library filter.


For a finite contextual discovery, add a phase-scoped roll table with `findCategory` (Curiosity, Mystical Treasure, Artifact or Greater Artifact) and `findItem` (stable ID of an item assigned to the same phase). The console exposes a once-per-run Find button during that phase. Include at least one no-find or consequence result when appropriate; link the actual native reward using its name, and tell the GM when it is appropriate to roll. See EE-020, EE-023 and EE-040 in the collection.

---

[← Previous: Creator Guide](Creator-Guide.md) · [Next: Testing and Limitations →](Testing-and-Limitations.md)

## Optional counter presentation
A counter may contain `levels` (an object mapping integer values to concise GM-facing meanings) and `adjustment` (a string explaining when to increase/decrease). The min/max and trigger rules remain authoritative; these optional fields are presentation guidance. Older SEEF packages remain compatible.
