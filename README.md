# Symbaroum Encounter Console

The Encounter Console provides a structured environment for creating, importing, managing and running extended encounters featuring narrative developments, challenges, combat, exploration, meaningful decisions and rewards. It functions as both an encounter management tool and an expandable library of ready-to-run adventures.

**Current public release: [1.1.25](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest)** · Foundry VTT 13–14 · Symbaroum 1e

**Compatibility:** Use these same module releases on Foundry v13 or v14. On v14, use Symbaroum 6.1.7 (or a compatible later system release); v13 does not require a core upgrade. Automated tests cover both API branches; the manifest retains v13 as the verified generation because a licensed live v14 world was not available for native runtime testing. Back up and test a copy of the world before a core upgrade.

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

- Revised Console Sounds collection: 326 MP3s and spreadsheet-defined defaults; one discovery cue per generation action, and exclusive Vengeful Terrain audio in the Adventure Console. Existing settings are retained.

- Foundry v13/v14 compatibility boundary for native condition effects, table roll privacy and legacy console windows. Existing v13 behavior, module IDs and saved data formats are retained.
- **Auto-resize to Content** refits visible tabs and sections, including Sound Settings, keeping width and top-left position. Drag either window shorter to scroll; taller drags stop at natural content or the viewport. Click the handle to refit.
- Symbaroum 6.1.7 is required for Foundry v14. Automated API-contract and regression coverage; live Foundry v14 remains unverified. No world reset, content reimport or fresh console installation is required.

- Consistent compact Expedition Context, currency table alignment, and Session Notes with creation date and time.
- Collapsible encounter master section with encounter-only expand/collapse controls; encounter-wide mechanics grouped above the current phase. Duplicate phase artwork is not shown in the active view.
- Encounter-Specific Trackers display their current meaning, adjustment guidance and configured threshold; custom authors can define level labels. Encounters may have multiple trackers or none.
- Compact activity history includes expedition day and real-world time for new entries, and records phases, trackers, objectives, events and reward/identification activity. Existing collection remains unchanged. Updated manuals, wiki and walkthroughs.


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

## Extended Encounters Collection

New actor builds use original encounter-specific biographies and tactics with published ability names and native rule references where possible. At import, compatible world Items take priority over installed compendium Items. Fallback templates are marked (EC); original homebrew is marked separately. The intended Veteran build and Experienced reductions appear in GM scaling guidance.

The core module retains three samples. Download [Encounters Collection 2.1.0](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/collection-v2.1.0), extract the ZIP, and select its individual packages in **Library → Import → Import Packages**. Choose **Overwrite All** for complete revisions without permanent archived copies, or **Overwrite All and Archive** to retain previous versions. Customizations to overwritten managed documents may be lost; back up first. Active/suspended and identical packages are skipped. Edition 2.1.0 adds 175 distinct phase illustrations while retaining all 43 covers. To receive the artwork, import all 43 packages, including the three samples. Refresh GM Guides updates the journal layout and supported errata but does not import new artwork. See [Content Maintenance](docs/wiki/Content-Maintenance.md) and [GM Guides](docs/wiki/GM-Guides.md).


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

### 1.1.25 — Console Sounds and discovery batching

- Foundry VTT v13–v14 support retained; existing module IDs, campaign data and settings preserved.
- 326 supplied MP3s, including eight Vengeful Terrain files, and the revised two-tab default workbook. Adventure Console has 40 events; Encounter Console has 25.
- Adventure Console plays only the Vengeful Terrain cue for a resolved automatic elemental follow-up; standalone Vengeful Terrain also plays the cue. The compact combined card retains both rolls.
- Manual multi-find generation plays one exclusive ordinary or rare discovery cue per action, with separate later actions eligible to sound again. Existing explicit sound values remain unchanged.
- [Console Sounds collection](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/sound-collection-v1.1.0) includes the revised workbook and audio; the downloadable asset is Console Sounds.zip.

### 1.1.24 — Foundry v13/v14 support and bounded resizing

- Foundry v13/v14 compatibility boundary for native condition effects, table roll privacy and legacy console windows. Existing v13 behavior, module IDs and saved data formats are retained.
- **Auto-resize to Content** refits visible tabs and sections, including Sound Settings, keeping width and top-left position. Drag either window shorter to scroll; taller drags stop at natural content or the viewport. Click the handle to refit.
- Symbaroum 6.1.7 is required for Foundry v14. Automated API-contract and regression coverage; live Foundry v14 remains unverified. No world reset, content reimport or fresh console installation is required.

## Bug Reports & Suggestions

Feedback is welcome! If you encounter a problem, have an idea for a new feature, or see an opportunity to improve the workflow, please use the GitHub Issues page for this module.

- [Report a bug](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues/new?template=bug_report.md)
- [Request a feature](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues/new?template=feature_request.md)
- [Browse bug reports](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues?q=is%3Aissue%20label%3Abug) · [Browse feature requests](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues?q=is%3Aissue%20label%3Aenhancement)

For bug reports, include your module, Foundry VTT and Symbaroum system versions, whether integration is enabled, steps to reproduce, expected and actual results, and relevant screenshots or error messages. For suggestions, describe what you would like to change and how it would help your game. Please check existing issues before posting, and remove sensitive or private campaign information from attachments.

[**Full build history and release notes**](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki/Build-History)
