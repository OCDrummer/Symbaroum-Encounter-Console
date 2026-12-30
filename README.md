# Symbaroum Encounter Console

**Current public release: [1.1.15](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest)** · Foundry VTT 13 · Symbaroum 1e

### Install in Foundry VTT

Copy the manifest URL (use the copy control on the code block):

```text
https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest/download/module.json
```

In Foundry Setup, choose **Add-on Modules → Install Module**, paste the URL and install. Back up your world before upgrading. Enable the module in your Symbaroum world and open it as GM.

**Important — Allow Installation to Complete**

Content installation may take a little time. Keep Foundry VTT open and allow the process to finish without interruption.

**Wait until Foundry displays the installation completion messages before using the console.**



### Current build highlights

- Shared compact inline Award / Remove Currency with editable whole-coin allocations, current balances and live remainder notices.
- Item Claim cards use the visible item identity; received-item currency formatting is consistent.
- Consistent Actor name or drag & drop token fields, exclusion counts and right-aligned integration controls.
- Reset Encounter Console safely clears run state, history and eligibility; integrated expedition time and installed content are preserved.
- Import summaries distinguish protected Active/Suspended and review-required skips from genuine conflicts. Recognize verified original sample baselines; fix first-open window focus.

## Symbaroum Encounter Console

The Encounter Console provides a structured environment for creating, importing, managing and running extended encounters featuring narrative developments, challenges, combat, exploration, meaningful decisions and rewards. It functions as both an encounter management tool and an expandable library of ready-to-run adventures.

### Core capabilities

**Extended encounter library**
- Searchable library of ready-to-run extended encounters.
- Filtering by region, habitat, challenge level and encounter status.
- Combat, investigation, social interaction, exploration and other classifications.
- Random encounter selection based on current filters.
- Encounter previews, illustrations, background information and GM guidance.
- Three bundled original encounters and 40 additional encounters in a separate collection.

**Encounter execution and management**
- Structured, multi-phase narrative encounters.
- Phase-specific read-aloud text and private GM guidance.
- Flexible, nonlinear progression between narrative phases.
- Encounter and phase-specific objectives.
- Manual and automated event triggers.
- Configurable counters, timers and deadlines.
- Combat-round, elapsed-time and expedition-day triggers.
- Phase-specific actors, creatures, items, powers, roll tables and handouts.
- Private GM notes and encounter outcomes.
- Suspend, resume, complete, abandon and replay encounters.

**Combat and Foundry integration**
- Native Foundry actors and creature statistics.
- Drag-and-drop actors directly onto the scene.
- Linked character sheets, abilities, items and journals.
- Contextual roll tables and randomized discoveries.
- Party-size scaling support.
- Foundry combat-round tracking.
- Interactive GM chat cards that update as encounters progress.
- Separate player-facing narration and discovery cards.

**Treasure, rewards and item management**
- Phase-specific rewards and recoverable treasures.
- Private GM revelation of discovered items.
- Player item requests and GM approval.
- Direct assignment and distribution of rewards.
- Quantity tracking and independent encounter reward ledgers.
- Identification of previously unidentified mystical treasures and artifacts.
- Protection against premature disclosure of hidden items and encounter information.

**Encounter creation, customization and sharing**
- Integrated JSON-based encounter editor.
- Standard Extended Encounter Format (SEEF).
- Creation, modification and duplication of encounters.
- Validation and preview before installation.
- Import and export of individual encounters or portable ZIP packages.
- Bulk import of encounter collections.
- Installation of associated actors, items, journals, roll tables and artwork.
- Creation templates for developing encounters manually or with external AI tools.
- No live AI dependency, subscriptions or API keys required.

**History and administration**
- Persistent encounter progress and history.
- Tracking of active, available, suspended, completed and abandoned encounters.
- Archived encounter records.
- Content installation, repair and maintenance tools.
- Configurable GM preferences.
- Illustrated GM handbook with practical walkthroughs.

| **43** | **3** | **40** |
| :---: | :---: | :---: |
| Original extended encounters | Bundled encounters | Additional encounters |

[GitHub Repository](https://github.com/OCDrummer/Symbaroum-Encounter-Console) · [GM User Guide and Wiki](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki)

---

## Companion module and integration

**[Symbaroum Adventure Console](https://github.com/OCDrummer/Symbaroum-Adventure-Console)** automates the expedition: travel, orientation, misfortunes, wilderness hazards, ruin excavation and discoveries, as well as party health, conditions and corruption. It manages the wider journey while Encounter Console manages individual extended stories.

Optional integration allows Encounter Console to follow the Adventure Console expedition day, region, habitat and roster and share automatic exclusions and common sound preferences. Encounter phases, participants, objectives, events and rewards retain independent progress. Both can operate alone; see the [Adventure Console documentation](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) for its complete workflow.

```mermaid
flowchart TD
    A["<b>ADVENTURE CONSOLE</b><br/>Travel • Exploration • Discoveries<br/>Conditions • Corruption • Misfortunes<br/>Party and Expedition Management"]
    B["<b>SYNCHRONIZED CONTEXT</b><br/>Party • Region • Habitat • Expedition Day"]
    C["<b>ENCOUNTER CONSOLE</b><br/>Extended Encounters • Narrative Phases<br/>Objectives • Events • Actors • Rewards<br/>Encounter Creation and Management"]
    A --> B --> C
    style A fill:#dce9df,stroke:#678e70,color:#172b1c
    style B fill:#eeeeee,stroke:#888888,stroke-dasharray:4 3,color:#222222
    style C fill:#f2e6d1,stroke:#b08b50,color:#382b17
```

## Download statistics

[![Module ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.total&label=Module%20ZIP%20downloads&color=blue)](stats/README.md) [![Latest release ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.latest_downloads&label=Latest%20release%20ZIP%20downloads&color=brightgreen)](stats/README.md) [![GitHub stars](https://img.shields.io/github/stars/OCDrummer/Symbaroum-Encounter-Console?label=GitHub%20stars)](https://github.com/OCDrummer/Symbaroum-Encounter-Console/stargazers)

[View downloads by version, latest counts, and seven-day trends](stats/README.md). Statistics are refreshed daily via GitHub Actions and count only installable module ZIP files, not manifests or supplementary files. Downloads include updates and repeat downloads; they are not unique users.

## Compact console

Tabs: **Active Encounter · Library · History · Encounter Editor · GM Tools**. The Library displays compact status filters; the active encounter is shown in the green banner only when one exists. Choose **Open Library** from an empty Active Encounter tab. The default window width is 620 px; you can resize it.

## Extended Encounter Collection

New actor builds use original encounter-specific biographies and tactics with published ability names and native rule references where possible. At import, compatible world Items take priority over installed compendium Items. Fallback templates are marked (EC); original homebrew is marked separately. The intended Veteran build and Experienced reductions appear in GM scaling guidance.

The core module retains three samples. Download the **Symbaroum-Encounter-Collection.zip** from [Latest Release](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest), extract it, and import selected individual ZIP packs from Library. Choose how existing IDs are handled at the start of each batch: Ask, Overwrite All, Skip All, or Import as Copies. Protected conflicts are reported instead of forcibly overwritten. Import progress and compact private summary counts are displayed, with expandable per-package details. For existing worlds, back up, update the module, then reselect the individual ZIPs and choose Overwrite All. Active/suspended encounters and genuine conflicting edits remain protected. The collection includes 40 additional original encounters, all 43 portable definitions and packages, an illustrated master XLSX, and an index. See [Collection](docs/wiki/Encounter-Collection.md).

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

## Recent changes

### 1.1.15 — Compact GM workflows and corrections

- Shared compact inline Award / Remove Currency with editable whole-coin allocations, current balances and live remainder notices.
- Item Claim cards use the visible item identity; received-item currency formatting is consistent.
- Consistent Actor name or drag & drop token fields, exclusion counts and right-aligned integration controls.
- Reset Encounter Console safely clears run state, history and eligibility; integrated expedition time and installed content are preserved.
- Import summaries distinguish protected Active/Suspended and review-required skips from genuine conflicts. Recognize verified original sample baselines; fix first-open window focus.

### 1.1.14 — Collection overwrite hotfix

- Recognize already-applied appraisals and native blank Cost; update verified generated paragraphs in place while retaining surrounding GM notes, document IDs and active/suspended encounter protection.
- Safely update the known Drimak mining-pick revision when the installed fields match the original or incoming template. Compact GM-only import counts with expandable package details.
- Tested the previous 43-encounter collection against the 1.4.0 content revision, with 42 eligible updates and one simulated active conflict. Existing 1.1.13 collection ZIPs can be reused.

### 1.1.13 — Compact controls, linked exclusions and valuations

- Direct Actor/Token drop into roster/exclusion textboxes; separate shared exclusions, order-independent roster synchronization and retained party on disconnect.
- Header integration indicator, standalone Advance Day, merged expedition context, phase tooltips and GM journal link, compact editor and maintenance controls.
- All 43 original magical rewards now have separate true appraisal formulas, including the Reed Mat; refreshed the portable collection, workbook and actor gear.


## Bug Reports & Suggestions

Feedback is welcome! If you encounter a problem, have an idea for a new feature, or see an opportunity to improve the workflow, please use the GitHub Issues page for this module.

- [Report a bug](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues/new?template=bug_report.md)
- [Request a feature](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues/new?template=feature_request.md)
- [Browse bug reports](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues?q=is%3Aissue%20label%3Abug) · [Browse feature requests](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues?q=is%3Aissue%20label%3Aenhancement)

For bug reports, include your module, Foundry VTT and Symbaroum system versions, whether integration is enabled, steps to reproduce, expected and actual results, and relevant screenshots or error messages. For suggestions, describe what you would like to change and how it would help your game. Please check existing issues before posting, and remove sensitive or private campaign information from attachments.

[**Full build history and release notes**](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki/Build-History)
