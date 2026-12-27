# Testing and Limitations — 1.0.0

## Release Verification
20 Node tests cover sample validation, engine state, package round trips, phase scoping, journal links and safe validation. CI validates the JSON schema and JavaScript syntax and packages the release. A running licensed Foundry v13 server is not available in CI. The repository owner successfully ran an earlier release in Foundry v13 and authorized the manifest verification declaration. The actor, editor and UI workflows introduced in 0.2.x still need live acceptance testing. Version 1.0.0 is the first regular release; this promotion does not constitute new live Foundry testing. The adapter uses the publicly visible Symbaroum template.json (https://github.com/pwatson100/symbaroum) and Foundry v13 API (https://foundryvtt.com/api/v13/).

## In-world acceptance checklist
1. Back up a world, install and enable the new module.
2. Verify all three sample encounter folders. Open Edrena and the Creditor; compare eight attributes, health, weapons, armor, traits and token images to the journal. Some derived stats and armor state may need review.
3. Select and jump phases; verify contrast, fixed-width dropdown and content refresh. Complete one objective, leave, return.
4. Inspect roll tables, draw a result, open the illustrated phase journal; check linked UUIDs.
5. Duplicate an encounter; modify copied actor and item; confirm the original is unaffected. Export ZIP, import in a separate test world, review images and links.
6. Suspend/resume; replay completed encounter; verify history is intact. Test day/combat events if configured.

## Remaining limitations
- Sample NPC abilities and artifact effects use descriptive homebrew implementation; automatic system-specific mechanics and derived values require live confirmation. All 43 definitions include location artwork; portraits also serve as matching token art. Ordinary equipment uses stock Foundry icon artwork. No complete scene maps or phase-specific art set.
- Native *world* folders/documents rather than separately installable compendium packs. Provenance filtering is implemented; element filtering, rich handout-sharing UI, reward distribution tracking, automated party scaling, archive/restore/remove workflows and full form-based editor are unfinished.
- Duplication always copies independent native documents; naming preference is implemented. Optional progress-copy, all nested scene/embedded reference remapping, all file types and lossless ZIP round-trip across arbitrary native data are not assured. Review custom embedded UUIDs and scene tokens.
- Existing active snapshots retain progress; limited sample migration adds missing metadata/references. Native document edits in linked snapshots can still affect play; no explicit apply-to-active UI.
- Adventure Console API hooks and optional reverse launcher are implemented; the integration is not live-tested. No changes to Adventure Console itself.
- Simple elapsed day/minute/round thresholds only; advanced recurring deadlines, missed event reconciliation and timer corrections are not complete. Multi-GM writes are not fully concurrent-safe.
- Real application theme/contrast and UI responsiveness still need test-world review. Native Wiki publication depends on GitHub Wiki permissions and initialization; repository documentation is always updated.

## 0.2.3 Regression Fix
The owner reported an object-shaped registry causing the installer to abort. A test now exercises an object-shaped Actor/Item registry and verifies unsupported types are rejected. The production world should confirm that repair creates the missing actors and items.

## Collection and Performance Validation (0.2.4+, retained in 1.0.0)

Local tests exercise all 43 validated definitions and ZIPs, image references, status filtering, migration of the private journal, missing artwork rejection, and state delta writes. Status indexing scans history once instead of once per definition. Rendering coalesces duplicate updates, caches state and inline link patterns, lazy-loads artwork, and skips idle sample repair after successful upgrade. Core content remains small; 40 optional encounters are distributed separately. The benchmark is local Node, not a measured Foundry frame rate. Live Foundry actor calculations and cross-module launcher/API compatibility require a disposable world test. Advanced recurring timers, missed day event reconciliation, full form builder and Adventure Console-side launcher remain outside this release.
