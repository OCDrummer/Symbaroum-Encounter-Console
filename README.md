# Symbaroum Adventure & Encounter Consoles

**Current public release: [1.1.12](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest)** · Foundry VTT 13 · Symbaroum 1e

### Install in Foundry VTT

Copy the manifest URL (use the copy control on the code block):

```text
https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest/download/module.json
```

In Foundry Setup, choose **Add-on Modules → Install Module**, paste the URL and install. Back up your world before upgrading. Enable the module in your Symbaroum world and open it as GM.

**Important — Allow Installation to Complete**

Content installation may take a little time. Keep Foundry VTT open and allow the process to finish without interruption.

**Wait until Foundry displays the installation completion messages before using the console.**


**Testing note:** Automated regression checks pass. Live Foundry VTT v13 migration, GM/player popup and audio behavior, interrupted transactions, the single-encounter editor duplicate path, and full maintenance coverage require further testing. Use a backed-up test world. See the [release verification report](docs/RELEASE-ROSTER-AND-DEATH-TESTS.md).

### Current build highlights

- Manual world Actor/NPC and token-backed roster membership in both standalone consoles; configurable automatic-party name exclusions with a named preview; linked roster synchronization.
- Independent discovery and receipt sounds; concealed rare rewards are indistinguishable from mundane receipts.
- New owner receipts, identification retry after transfer, tracked transformation-card reversal.

**Walkthroughs:** [Party, discoveries and item ownership](docs/wiki/Party-Discovery-and-Ownership.md)

### Integrated GM tools for Symbaroum 1e and Foundry VTT v13

The **Symbaroum Adventure Console** and **Symbaroum Encounter Console** are complementary modules designed to streamline game preparation, automate complex game mechanics, reduce administrative overhead, and provide Game Masters with more time to focus on storytelling and player engagement. Both can operate independently or together.

## 1. Symbaroum Adventure Console

The Adventure Console provides a centralized environment for travel, wilderness exploration, expeditions, ruins, discoveries, corruption and character conditions.

### Core capabilities

**Travel and expedition management**
- Automated daily travel and exploration sequences.
- Orientation tests with modifiers, character selection and GM overrides.
- Regional encounter probabilities and automated encounter generation.
- Misfortunes, environmental hazards and vengeful terrain.
- Bright, Wild and Dark Davokar, Ambria, mountains, waterways and the underworld.
- Expedition day tracking and historical activity logs.
- Individual event resolution or full-day automation.

**Ruin exploration and discoveries**
- Extensive library of ruins and exploration sites.
- Automated character search and stationary exploration checks.
- Tracking of maximum discoveries and remaining finds.
- Support for sparse exploration sites.
- Curiosities, mystical treasures, artifacts, books and debris.
- Illustrated discoveries with descriptions, mechanical effects and GM guidance.

**Character conditions and corruption**
- Centralized party management.
- Diseases, poisons, infestations and persistent conditions.
- Automated daily attribute and Toughness adjustments.
- Fixed-value and dice-based effects.
- Optional resistance tests and character sheet integration.
- Temporary and permanent corruption management.
- Visual corruption tracking and threshold warnings.
- Stigma assignment, management and removal.
- Abomination transformation guidance and notifications.

**Foundry integration and GM tools**
- Interactive chat cards with expandable details.
- Actor and item linking with drag-and-drop functionality.
- Controlled item revelation, distribution and identification.
- Player item requests and GM approval workflows.
- Direct access to content libraries and rollable tables.
- Actor-link auditing and management.
- Configurable automation and persistent settings.
- Integrated journals, illustrated content and user documentation.

### Extensive ready-to-use content

The Adventure Console includes hundreds of original and adapted content entries, packaged as native Foundry documents.

| **2,228** | **608** | **1,949** |
| :---: | :---: | :---: |
| Roll table results | Discoverable items | Journal pages |
| **44** | **68** | **50** |
| Native roll tables | Illustrated stigmas | Original abomination transformations |

[GitHub Repository](https://github.com/OCDrummer/Symbaroum-Adventure-Console) · [GM User Guide and Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki)

---

## 2. Symbaroum Encounter Console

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

## 3. Integrated module experience

Although both modules operate independently, connecting them creates a unified environment for managing wilderness adventures and extended narrative encounters.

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

### Integration capabilities

- Synchronized party roster and expedition context.
- Shared region and habitat information.
- Synchronized expedition-day progression.
- Context-sensitive extended encounter selection.
- Expedition-driven encounter deadlines and events.
- Background synchronization even when console windows are closed.
- Independent encounter progress and reward tracking.
- Consistent GM and player chat-card experiences.
- Optional integration through a single configuration setting.

### At a glance

| Capability | Adventure Console | Encounter Console |
|---|:---:|:---:|
| Wilderness travel | ✓ | — |
| Random encounters | ✓ | ✓ |
| Extended narrative encounters | — | ✓ |
| Ruin exploration | ✓ | — |
| Treasure generation | ✓ | Contextual |
| Item recovery and distribution | ✓ | ✓ |
| Item identification | ✓ | ✓ |
| Disease and condition automation | ✓ | — |
| Corruption management | ✓ | — |
| Stigma and abomination management | ✓ | — |
| Narrative phase management | — | ✓ |
| Objectives and event triggers | — | ✓ |
| Encounter creation and editing | — | ✓ |
| Portable encounter packages | — | ✓ |
| Interactive chat cards | ✓ | ✓ |
| Native Foundry documents | ✓ | ✓ |
| Persistent history | ✓ | ✓ |
| Standalone operation | ✓ | ✓ |
| Illustrated documentation | ✓ | ✓ |

## 4. Benefits for Game Masters

- **Less preparation:** Extensive libraries of ready-to-use encounters, discoveries and game content.
- **Less administration:** Automation of repetitive mechanics, calculations and tracking.
- **Smoother gameplay:** Immediate access to relevant information without constantly consulting rulebooks.
- **Greater immersion:** Illustrated discoveries, atmospheric narration and detailed encounters.
- **Greater GM control:** Configurable automation, manual overrides and protected GM information.
- **Greater replayability:** Randomized content, flexible narrative progression and expandable encounter libraries.
- **Extensibility:** Original content, customized encounters and community-created encounter packages.
- **Persistent campaign continuity:** Retained expedition information, character conditions, encounter progress and historical records.

**The Adventure Console manages the journey. The Encounter Console brings the stories along that journey to life.**

Both are unofficial, complementary tools designed specifically for Symbaroum 1e and Foundry VTT v13.

---

## Symbaroum Encounter Console — Installation and reference

Standalone GM-only Foundry VTT v13 extended encounter manager for Symbaroum 1e. Optional Adventure Console integration; no live AI dependency, accounts or API keys.

**1.1.12 — Package import policies and currency management** — compact library and phase cards, linked rewards and identification, history archive, shared chat preferences, portable SEEF 1.2 ZIPs, and an illustrated GM handbook. Includes three bundled encounters and 40 additional original encounters in the separate collection.

## Download statistics

[![Module ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.total&label=Module%20ZIP%20downloads&color=blue)](stats/README.md) [![Latest release ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Encounter-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.latest_downloads&label=Latest%20release%20ZIP%20downloads&color=brightgreen)](stats/README.md) [![GitHub stars](https://img.shields.io/github/stars/OCDrummer/Symbaroum-Encounter-Console?label=GitHub%20stars)](https://github.com/OCDrummer/Symbaroum-Encounter-Console/stargazers)

[View downloads by version, latest counts, and seven-day trends](stats/README.md). Statistics are refreshed daily via GitHub Actions and count only installable module ZIP files, not manifests or supplementary files. Downloads include updates and repeat downloads; they are not unique users.

## Installation

In Foundry Setup → Add-on Modules → Install Module paste:

`https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest/download/module.json`

Existing installations can use **Update All**. This manifest follows the latest published regular release; older manifest addresses remain available for upgrade discovery.

Enable in your Symbaroum 1e v13 world. Drag **Symbaroum Encounter Console** to the hotbar. The three bundled original encounters install their documents on first GM startup. For existing worlds use **GM Tools → Reset and Maintenance → Repair Content**. Old journal pages are preserved during migration.

## Compact console

Tabs: **Active Encounter · Library · History · Encounter Editor · GM Tools**. The Library displays compact status filters; the active encounter is shown in the green banner only when one exists. Choose **Open Library** from an empty Active Encounter tab. The default window width is 620 px; you can resize it.

## Extended Encounter Collection

New actor builds use original encounter-specific biographies and tactics with published ability names and native rule references where possible. At import, compatible world Items take priority over installed compendium Items. Fallback templates are marked (EC); original homebrew is marked separately. The intended Veteran build and Experienced reductions appear in GM scaling guidance.

The core module retains three samples. Download the **Symbaroum-Encounter-Collection.zip** from [Latest Release](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest), extract it, and import selected individual ZIP packs from Library. Choose how existing IDs are handled at the start of each batch: Ask, Overwrite All, Skip All, or Import as Copies. Protected conflicts are reported instead of forcibly overwritten. Import progress and a private per-package summary are displayed. The collection includes 40 additional original encounters, all 43 portable definitions and packages, an illustrated master XLSX, and an index. See [Collection](docs/wiki/Encounter-Collection.md).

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




### 1.1.12 — Package updates and currency

- Start each package batch with Ask, Overwrite All, Skip All or Import as Copies; review duplicate revisions and conflict results.
- Preserve active or suspended encounters and report unverified or customized documents.
- Add currency award/removal planning and supported sound-event settings.
- Refresh native actor rule metadata across the 43-encounter collection, package ZIPs, workbook and GM documentation.

### 1.1.10 — Final compact alignment

The active title banner is omitted on the Active Encounter tab, where the title is already shown. Other tabs retain the clickable banner while an encounter is active.

### 1.1.9 — Compact interface and actor rebuild

- Five reordered tabs, compact library and context, direct actions and a wider working area when needed; no redundant active count.
- Revised 43 encounter definitions, 47 original native actor sheets, role-appropriate ability and trait selections, inventories, personal goals and tactics, scaling guidance and generated journals.
- Reuse the first compatible existing world or compendium Item, preserving automation. Clearly marked standalone fallback Items and genuinely original AI-generated rules are organized in separate GM-only folders.
- Existing worlds: back up first, open **GM Tools → Reset and Maintenance → Content Updates**, inspect eligible and skipped encounters, then confirm. Active, suspended, externally linked or edited actors are protected from this upgrade. Compare skipped encounters manually; importing the same package skips existing IDs.
- The illustrated GM manual, Wiki, downloadable workbook and portable collection are regenerated together. Automated verification is not a guarantee of live system or third-party automation compatibility.

### 1.1.8 — Sound Playback Hotfix

- Fixed the Foundry V13 sound creation path used for the GM preview and event playback. The queue waits for each cue to finish, then leaves a 350 ms gap. Improved warnings identify missing or unreadable files. Existing sound settings are preserved.

### 1.1.7 — Recovery and sound updates

- Compact recovery header icons, distinct item sharing and true-identity controls, side-specific journal links, and a single identification review.
- Independent item valuations and exact owned-item success links; no mundane price carried into an artifact.
- Optional sound files, audiences, volume and local preview; a 350 ms gap between consecutive playback.
- Bulk reveal of remaining discoveries from one resolved day or encounter; optional automatic reveal for future finds only.

### 1.1.6 — Workflow refinements

- Preserve variable-price source Items and roll once per acquired copy.
- Restore custom hotbar launchers and organize managed documents without replacing UUIDs.
- Remember chat-card expansion states automatically and keep private dice out of player chat.
- Streamline GM Tools, history, the first phase card, and package import progress.
- Synchronize roster membership and status with Adventure Console; manage it directly from the source console.

Additional GM guide topics: [Currency](docs/wiki/Currency.md) · [Content Maintenance](docs/wiki/Content-Maintenance.md).

## Bug Reports & Suggestions

Feedback is welcome! If you encounter a problem, have an idea for a new feature, or see an opportunity to improve the workflow, please use the GitHub Issues page for this module.

- [Report a bug](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues/new?template=bug_report.md)
- [Request a feature](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues/new?template=feature_request.md)
- [Browse bug reports](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues?q=is%3Aissue%20label%3Abug) · [Browse feature requests](https://github.com/OCDrummer/Symbaroum-Encounter-Console/issues?q=is%3Aissue%20label%3Aenhancement)

For bug reports, include your module, Foundry VTT and Symbaroum system versions, whether integration is enabled, steps to reproduce, expected and actual results, and relevant screenshots or error messages. For suggestions, describe what you would like to change and how it would help your game. Please check existing issues before posting, and remove sensitive or private campaign information from attachments.
