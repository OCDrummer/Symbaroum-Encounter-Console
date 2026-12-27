# Symbaroum Encounter Console

Standalone GM-only Foundry VTT v13 extended encounter manager for Symbaroum 1e. Optional Adventure Console integration; no live AI dependency, accounts or API keys.

**1.1.2 — Private Rewards and Compact Chat Cards** — Compact phase-aware interface, native Symbaroum document import, illustrated sample actors/items, structured journals, portable SEEF 1.2 ZIPs and independent duplication. Source, automated tests and sample schema validation are published; a live Foundry world has not been exercised by CI. Back up your world and test before use.

**Compatibility declaration:** Foundry v13 verified per the owner’s successful live test of the preceding release. Version 1.1.2 retains non-destructive sample and state-folder migration, an all-status Library, portable artwork checks and a separate 43-encounter collection.

## Download statistics

[![Module ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.total&label=Module%20ZIP%20downloads&color=blue)](stats/README.md) [![Latest release ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.latest_downloads&label=Latest%20release%20ZIP%20downloads&color=brightgreen)](stats/README.md) [![GitHub stars](https://img.shields.io/github/stars/OCDrummer/Symbaroum-Encounter-Console?label=GitHub%20stars)](https://github.com/OCDrummer/Symbaroum-Encounter-Console/stargazers)

[View downloads by version, latest counts, and seven-day trends](stats/README.md). Statistics are refreshed daily via GitHub Actions and count only installable module ZIP files, not manifests or supplementary files. Downloads include updates and repeat downloads; they are not unique users.

## Installation

In Foundry Setup → Add-on Modules → Install Module paste:

`https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest/download/module.json`

Existing installations can use **Update All**. This manifest follows the latest published regular release; older manifest addresses remain available for upgrade discovery.

Enable in a Symbaroum 1e v13 test world. Drag **Toggle Encounter Console** to the hotbar. The three bundled original encounters install their documents on first GM startup. For existing worlds use **GM Tools → Reset and Maintenance → Install / Repair Content**. Old journal pages are preserved during migration.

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
- [Testing and Limitations](docs/wiki/Testing-and-Limitations.md)
- [Creation Brief](docs/CREATION-BRIEF.md)
- [JSON Schema](schema/encounter.schema.json)

The release includes a wiki-ready ZIP and creation kit. Native wiki publication is attempted separately; repository docs remain authoritative.

Read [the three bundled encounter walkthroughs](docs/wiki/Bundled-Encounters.md) and [optional background integration](docs/wiki/Integration.md).

**New:** [Item Recovery and Distribution](docs/wiki/Item-Recovery-and-Distribution.md) — reveal items explicitly, assign or claim without source permissions, review remaining quantities, and keep your independent encounter reward ledger. Phase and lifecycle cards remain GM-only; read-aloud and revealed items are separate player-facing cards.
