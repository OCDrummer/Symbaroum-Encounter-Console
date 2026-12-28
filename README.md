# Symbaroum Encounter Console

Standalone GM-only Foundry VTT v13 extended encounter manager for Symbaroum 1e. Optional Adventure Console integration; no live AI dependency, accounts or API keys.

**1.1.5 — Stable update for release-candidate installations; compact encounters and private Item recovery** — compact library and phase cards, linked rewards and identification, history archive, shared chat preferences, portable SEEF 1.2 ZIPs, and an illustrated GM handbook. Includes three bundled encounters and 40 additional original encounters in the separate collection.

## Encounter Console — Core capabilities

The Encounter Console brings the stories along the journey to life: create, import, select and run extended narrative encounters.

- **Encounter library:** Search, preview and filter by region, habitat, challenge and status; randomly select eligible encounters without automatically starting them.
- **Narrative management:** Flexible multi-phase progression, read-aloud narration, private GM guidance, objectives, notes, outcomes and phase-specific resources.
- **Events and mechanics:** Manual and configured automatic triggers, counters, deadlines, local elapsed minutes, linked combat rounds and expedition-day thresholds. Mechanical consequences remain GM-adjudicated.
- **Foundry integration:** Linked native actors, items, powers, journals and roll tables; drag actors onto scenes; contextual discoveries and interactive private GM cards with separate player-facing narration.
- **Rewards:** Protected item revelation, claims, approval, assignment, quantity tracking, independent reward ledgers and individual identification.
- **Creation and sharing:** JSON-based editor, Standard Extended Encounter Format (SEEF), validation, preview, duplication, JSON and portable ZIP import/export, bulk imports and artwork installation.
- **Continuity:** Suspend, resume, complete, abandon or replay encounters; persistent progress, history, archives and maintenance tools.
- **Content:** Three bundled original encounters and 40 additional original encounters in the separate collection, for 43 in total.
- **Independent operation:** No live AI dependency, accounts or API keys required.

## Adventure Console — Core capabilities

The Adventure Console manages the journey: travel, exploration, discoveries and ongoing character conditions.

- **Travel and expeditions:** Daily travel workflows, orientation tests, regional encounter generation, misfortunes, vengeful terrain, GM overrides and expedition history.
- **Exploration:** Ruin discovery, saved sites, character searches, stationary checks, sparse sites and remaining-find limits.
- **Discoveries:** Illustrated curiosities, mystical treasures, artifacts, books and debris; native roll tables and reference journals.
- **Conditions:** Diseases, poisons and infestations; immediate and daily effects; fixed or dice-based attribute and Toughness changes; optional resistance tests and sheet integration.
- **Corruption:** Temporary and permanent corruption, visual threshold tracking, warnings, stigma management and abomination transformations.
- **Item recovery:** Protected revelation, player claims, GM approval, assignment, quantity tracking, undo of intact assignments and individual item identification.
- **GM tools:** Centralized party roster, direct table access, actor-link auditing, drag-and-drop links, interactive chat cards, persistent preferences and archived history.
- **Content:** The documented catalog includes 2,228 table results, 608 native find items, 1,949 journal pages, 44 roll tables, 68 illustrated stigmas and 50 original abomination transformations.

## Using both modules together

Both unofficial modules support Symbaroum 1e on Foundry VTT v13 and work independently. Optional integration synchronizes the party roster, region, habitat and expedition day, even when the console windows are closed. The Encounter Console can filter its library using current expedition context and evaluate eligible day-based deadlines as the Adventure Console advances time. Encounter progress and reward ledgers remain independent.

| Capability | Adventure Console | Encounter Console |
|---|---|---|
| Travel, ruins and wilderness exploration | Yes | — |
| Random encounter selection | Yes | Yes |
| Extended narrative phases and objectives | — | Yes |
| Treasure and item recovery | Yes | Contextual rewards |
| Conditions and corruption automation | Yes | — |
| Encounter authoring and portable packages | — | Yes |
| Protected item distribution and identification | Yes | Yes |
| Native Foundry documents, chat cards and history | Yes | Yes |

Together, the modules reduce preparation and administrative overhead, support atmospheric storytelling, preserve GM control and provide expandable content libraries and persistent campaign continuity.

- [Adventure Console repository](https://github.com/OCDrummer/Symbaroum-Adventure-Console) · [Adventure Console wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki)
- [Encounter Console repository](https://github.com/OCDrummer/Symbaroum-Encounter-Console) · [Encounter Console wiki](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki)

## Download statistics

[![Module ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.total&label=Module%20ZIP%20downloads&color=blue)](stats/README.md) [![Latest release ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.latest_downloads&label=Latest%20release%20ZIP%20downloads&color=brightgreen)](stats/README.md) [![GitHub stars](https://img.shields.io/github/stars/OCDrummer/Symbaroum-Encounter-Console?label=GitHub%20stars)](https://github.com/OCDrummer/Symbaroum-Encounter-Console/stargazers)

[View downloads by version, latest counts, and seven-day trends](stats/README.md). Statistics are refreshed daily via GitHub Actions and count only installable module ZIP files, not manifests or supplementary files. Downloads include updates and repeat downloads; they are not unique users.

## Installation

In Foundry Setup → Add-on Modules → Install Module paste:

`https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest/download/module.json`

Existing installations can use **Update All**. This manifest follows the latest published regular release; older manifest addresses remain available for upgrade discovery.

Enable in your Symbaroum 1e v13 world. Drag **Toggle Encounter Console** to the hotbar. The three bundled original encounters install their documents on first GM startup. For existing worlds use **GM Tools → Reset and Maintenance → Install / Repair Content**. Old journal pages are preserved during migration.

## Extended Encounter Collection

The core module retains three samples. Download the **Symbaroum-Encounter-Collection.zip** from [Latest Release](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest), extract it, and import selected individual ZIP packs from Library. Existing encounter IDs are skipped in batch import; the module attempts in-place repair of recognized unchanged content. Import progress and a private per-package summary are displayed. The collection includes 40 additional original encounters, all 43 portable definitions and packages, an illustrated master XLSX, and an index. See [Collection](docs/wiki/Encounter-Collection.md).

## Documentation

The [illustrated GM Handbook](docs/wiki/Home.md) now includes tab-by-tab instructions, interface examples, a session walkthrough, and worked examples for importing, running encounters, and resolving installer warnings.


- [Wiki home](docs/wiki/Home.md)
- [Installation and Upgrade](docs/wiki/Installation.md)
- [User Guide](docs/wiki/User-Guide.md)
- [Library](docs/wiki/Library.md)
- [Active Encounter](docs/wiki/Active-Encounter.md)
- [Encounter Editor](docs/wiki/Encounter-Editor.md)
- [History](docs/wiki/History.md)
- [GM Tools](docs/wiki/GM-Tools.md)
- [Foundry Documents](docs/wiki/Foundry-Documents.md)
- [Creation Guide](docs/wiki/Creator-Guide.md)
- [Standard Extended Encounter Format (SEEF)](docs/wiki/Standard-Encounter-Format.md)
- [Events and Mechanics](docs/wiki/Events-and-Mechanics.md)
- [Adventure Console Integration](docs/wiki/Integration.md)
- [Creation Brief](docs/CREATION-BRIEF.md)
- [JSON Schema](schema/encounter.schema.json)

The release includes a wiki-ready ZIP and creation kit. The illustrated handbook is also available in the GitHub Wiki.

Read [the three bundled encounter walkthroughs](docs/wiki/Bundled-Encounters.md) and [optional background integration](docs/wiki/Integration.md).

**New:** [Item Recovery and Distribution](docs/wiki/Item-Recovery-and-Distribution.md) — reveal items explicitly, assign or claim without source permissions, review remaining quantities, and keep your independent encounter reward ledger. Phase and lifecycle cards remain GM-only; read-aloud and revealed items are separate player-facing cards.


