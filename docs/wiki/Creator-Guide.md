# Encounter Creator Guide

[Home](Home.md) / Creator Guide


Use SEEF 1.2 for new encounters. Supply the schema, this guide, the creation brief and a bundled sample to a writer or external AI. No API key or service connection is needed in Foundry.

1. Write the premise, player-facing narration, separate GM background and practical phase guidance. Define encounter elements and which are potential; define each phase.
2. Give each encounter and phase a unique stable ID. Add phase-scoped objectives, events and document references. Omit phases on a record for encounter-wide scope.
3. Supply original homebrew statistics separately from official references. Only cite official book/page when verified by the author. Do not copy proprietary art or books.
4. For native actors/items use the actual Symbaroum 1e system template and a verified export from your world as a reference. The bundled examples use monster/weapon/armor/trait/ability/mysticalPower/artifact/equipment types. Check all derived values, armor/weapon state and scripted abilities in a disposable v13 world. Homebrew special effects may require manual GM resolution.
5. Include art as local paths. For a portable ZIP include encounter.json at the root and image files under assets/ with unique flat filenames. Refer to assets/name.webp. Import validates the definition before uploading assets. Use exported packs as templates. ZIP maximum 40 MiB, 128 files; supported art WebP/PNG/JPEG. No executable imports. A package is not a Foundry module installer.
6. Include a concise description of every journal and table, plus rollWhen and frequency for every table. Set generated:true on a GM journal to create an illustrated overview, phase pages and outcomes. Other journals can supply native data or plain text.
7. Import via Encounter Editor, Validate & Preview, then Accept. Review actor sheets and tables in-world. Edit native documents directly, use Export Package to capture latest documents, and share the ZIP with other GMs.
8. To adapt an existing encounter choose Duplicate; choose a title. Default actor/item names remain unchanged, but their folders and IDs are distinct. The original content/run is unchanged. Supported UUID links in journals, table results and native system data are remapped; inspect links in custom scene tokens, embedded items, macros or unusual system fields manually. Imported content cannot execute arbitrary scripts.

Examples: bridge.json = investigation, stillroot.json = combat/corruption, caravan.json = social/survival. All are original AI-assisted homebrew and not official stat blocks.

## Required Deliverable Checklist

- Native weapons, armor, equipment, abilities, mystical powers and traits where relevant; never add inappropriate powers to a mundane NPC.
- Distinct cover, featured character portrait/token and relevant reward art; common inventory may use Foundry built-in icons.
- Stable SEEF codes for each group and embedded item; full JSON in ordered workbook cells with package asset paths.
- Original stories and name audit; use clan-specific published names only as guidance, never impersonate a major canonical NPC by accident. Avoid reused names and generic family surnames.
- Clear counter/trigger rules, fail-forward clue handling, alternatives, scaling and explicit corruption effects.
- Validate schema, references, package CRC, image presence, native type registry, then inspect and play-test in a disposable Foundry world.

## Contextual Rewards and Native Actions

Use an earned, phase-scoped reward with optional `rewardClass`: Curiosity, Mystical Treasure, Artifact, Greater Artifact or Mundane. Major encounters should offer a narratively justified magical reward; never guarantee it. Use original artwork and give appearance separately from power mechanics. For Symbaroum native equipment set `system.isArtifact:true` and `system.power` with numeric string keys starting at zero; powers have name, description, action and corruption. Use A (Active), M (Movement), T (Full Turn), F (Free), P (Passive), R (Reaction), S (Special); active learned ability levels need the correct code. Include binding, tests, effects, duration, limits and meaningful cost. A greater artifact may have multiple stronger powers, including GM-adjudicated time effects, never an automatic world rollback. Do not duplicate phase rewards in the overall section. Keep provenance in SEEF and exports, not as a Library filter.


For a finite contextual discovery, add a phase-scoped roll table with `findCategory` (Curiosity, Mystical Treasure, Artifact or Greater Artifact) and `findItem` (stable ID of an item assigned to the same phase). The console exposes a once-per-run Find button during that phase. Include at least one no-find or consequence result when appropriate; link the actual native reward using its name, and tell the GM when it is appropriate to roll. See EE-020, EE-023 and EE-040 in the collection.

---

[← Previous: Encounters Collection](Encounter-Collection.md) · [Next: Standard Encounter Format →](Standard-Encounter-Format.md)

For encounter-specific counters, author distinct meanings for each level and explain when +/− should be used. A definition may contain zero or many counters. Use distinct artwork for the encounter overview and each phase when preparing a new collection; use the same image only if intentionally appropriate, and the active console avoids a duplicate display. See [Standard Encounter Format](Standard-Encounter-Format.md).
