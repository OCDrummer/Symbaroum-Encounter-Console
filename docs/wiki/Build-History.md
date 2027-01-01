# Build History

## 1.1.26 — January 1, 2027

- **Consolidated encounter phase cards:** one initial GM card includes the first phase and guidance; subsequent phases combine narration, actors, tests, objectives, trackers, rewards and consequences.
- **Persistent progress:** thin green/gold/gray segments and phase count remain visible while collapsed; hover for the legend. Historical phase tracker controls cannot alter the active encounter.
- **Compact conclusion:** final status, completed phase count, expedition-day context and reward distribution access without artwork. Player narration stays separate from private GM information.

[Illustrated walkthrough](Consolidated-Chat-Cards.md).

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


### 1.1.23 — Sound Collection and gameplay refinements

- 318 supplied MP3 files, spreadsheet defaults, master and per-event enable switches on for new installations, independently released Sound Collection.
- Restore Default Sounds, Items Revealed, day sound sequencing, compact resizing and receipt artwork.
- Encounters Collection retains its existing packages and artwork.


### 1.1.22 — Stable window sizing and expanded sound events

- Click-to-fit preserves width and top-left position; tab changes fit automatically by default (per-GM preference). Manual resizing stays available; expanding a section does not auto-resize.
- Compact aligned Display Settings and 14px sound checkboxes, with dark enabled category names and muted disabled names.
- 24 sound categories in gameplay order: three mutually exclusive day advances, Currency Removed, Item Claim Denied; SEEF JSON editor has independent vertical scrolling and wraps long lines.
- Updated GM handbook, Wiki, walkthroughs, screenshots and regression checklist. Foundry v13 remains the supported core; Symbaroum 6.1.7 source reviewed.

### 1.1.21 — Sound, artwork sharing and display controls

- Compact Sound Settings: master and individual enable switches, all five audiences, scrollable list, and local preview even when automatic sounds are disabled.
- 19 sound categories, with committed gameplay triggers and serialized playback followed by a 350 ms gap.
- Targeted native artwork sharing, distinct action/theme icons with tooltips, compact display settings and click-to-fit resizing.
- Updated handbook, native guides, wiki, and workflow examples.


[Home](Home.md) / Build History

Published releases, newest first. This list retains every public release; older build notes are preserved below where available.



## 1.1.20 — Compact encounter management and activity history

- Consistent compact Expedition Context, currency table alignment, and Session Notes with creation date and time.
- Collapsible encounter master section with encounter-only expand/collapse controls; encounter-wide mechanics grouped above the current phase. Duplicate phase artwork is not shown in the active view.
- Encounter-Specific Trackers display their current meaning, adjustment guidance and configured threshold; custom authors can define level labels. Encounters may have multiple trackers or none.
- Compact activity history includes expedition day and real-world time for new entries, and records phases, trackers, objectives, events and reward/identification activity. Existing collection remains unchanged. Updated manuals, wiki and walkthroughs.

## 1.1.19 — Unified interface and shared timekeeping

- Shared compact visual standard, right-aligned counts, installed-version indicator, contextual help and per-user window persistence.
- Integrated downtime advancement delegates to the Adventure Console; both show cumulative Travel, Search and Downtime Days, with a separate site search sequence.
- GM-only timestamped Session Notes and linked active encounter navigation.
- Updated in-game manuals, Wiki, walkthroughs and rendered examples.

## 1.1.18 — Pending Actions

- Shared compact action tracker, private reminders, outstanding test controls and day-advance protection.
- Narrative event review, deferral and dismissal.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.18)

## 1.1.17 — Clean imports and complete GM Guides

- Overwrite All stages replacement data and retains compatible native IDs without keeping a whole archived revision; archive mode remains available.
- Compact choice dialog, contextual warnings and tooltips; existing active/suspended and identical-package protection.
- Generated guide page order, readable cast, relevant equipment, powers, tests, tables and hidden identities; safe Refresh GM Guides action.
- Targeted edition-2 corrections and all-43 package and guide regression checks.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.17)

## 1.1.16 — Reliable collection revisions

- Stage, link and commit complete revisions without destructive overwrites; archive the prior documents and definition.
- Preserve old UUIDs and GM edits in archived folders, skip active/suspended and repeated packages, retain the in-place update option.
- Failure rollback and 43-encounter edition-2 upgrade regression coverage.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.16)

## 1.1.15 — Compact GM workflows and corrections

- Shared compact inline Award / Remove Currency with editable whole-coin allocations, current balances and live remainder notices.
- Item Claim cards use the visible item identity; received-item currency formatting is consistent.
- Consistent Actor name or drag & drop token fields, exclusion counts and right-aligned integration controls.
- Reset Encounter Console safely clears run state, history and eligibility; integrated expedition time and installed content are preserved.
- Import summaries distinguish protected Active/Suspended and review-required skips from genuine conflicts. Recognize verified original sample baselines; fix first-open window focus.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.15)

## 1.1.14 — Collection overwrite hotfix

- Fixed false conflicts from appraisals already applied by earlier module startup/repair and native blank Cost values.
- Recognize equivalent generated HTML and patch verified reward paragraphs without replacing surrounding GM notes or old layout. Genuine edits to the revised fields, unknown documents and active/suspended encounters remain protected.
- Apply the verified Drimak mining-pick correction when existing fields match known templates; compact import counts and expandable package groups.
- Automated upgrade test reconstructs the actual 1.1.12 collection against the 1.4.0 content revision; 42 eligible updates, one simulated active encounter protected. Collection revision unchanged; no need to redownload if you already have the 1.1.13 collection.

[Release verification](https://github.com/OCDrummer/Symbaroum-Encounter-Console/blob/main/docs/RELEASE-1.1.14.md)

## 1.1.13 — Compact controls, linked exclusions and valuations

- Direct Actor/Token drop into roster/exclusion textboxes; separate shared exclusions, order-independent roster synchronization and retained party on disconnect.
- Header integration indicator, standalone Advance Day, merged expedition context, phase tooltips and GM journal link, compact editor and maintenance controls.
- All 43 original magical rewards now have separate true appraisal formulas, including the Reed Mat; refreshed the portable collection, workbook and actor gear.

[Release verification](https://github.com/OCDrummer/Symbaroum-Encounter-Console/blob/main/docs/RELEASE-1.1.13.md)

## 1.1.12 — 2026-12-30

Configurable party exclusions, manual NPC and token-backed roster membership, discovery and receipt sound routing, identification and reversal refinements, compact interfaces and updated GM walkthroughs.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.12)

## 1.1.11 — 2026-12-29

Duplicate package policy and conflict-aware updates, currency planning, scoped sound events, revised native rule metadata for 43 encounters, updated collection, workbook, documentation and navigation. Back up before upgrading. See docs/RELEASE-CANDIDATE-2026-12-29.md for regression status.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.11)

## 1.1.10 — 2026-12-29

Final compact active-title banner alignment. Compact Encounter Console with reordered tabs, revised 43-encounter collection and 47 original actor builds, native Item reuse and marked fallbacks, updated journal guidance and workbook. GM-reviewed upgrade protects active and customized encounters. Refreshed illustrated GM handbook, README and Wiki. Back up before updating; live Foundry automation compatibility still needs GM verification.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.10)

## 1.1.9 — 2026-12-29

Compact Encounter Console with reordered tabs, revised 43-encounter collection and 47 original actor builds, native Item reuse and marked fallbacks, updated journal guidance and workbook. GM-reviewed upgrade protects active and customized encounters. Refreshed illustrated GM handbook, README and Wiki. Back up before updating; live Foundry automation compatibility still needs GM verification.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.9)

## 1.1.8 — 2026-12-29

Audio playback hotfix for Foundry V13: native Sound creation, reliable local previews and queued event sounds, improved file errors. Existing sound settings and world data are retained. Updated GM handbook and Wiki.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.8)

## 1.1.7 — 2026-12-29

Compact recovery and identification, identity-specific valuation, configured sound cues, scoped bulk reveal; includes the updated illustrated GM handbook.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.7)

## 1.1.6 — 2026-12-28

Stable upgrade for release-candidate installations. Retains the complete compact-card, recovery, identification, GM workflow and illustrated handbook release.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.6)

## 1.1.5 — 2026-12-28

Stable upgrade for release-candidate installations. Retains the complete compact-card, recovery, identification, GM workflow and illustrated handbook release.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.5)

## 1.1.4-rc.1 — 2026-12-28

Live release candidate made available through the normal Foundry module update path at the GM’s request. Binary identification and new GM walkthroughs are included. Artwork and association worksheet expansion remain under review.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.4-rc.1)

## 1.1.4 — 2026-12-28

Stable release: compact and consistent cards, shared presentation preferences, protected Item recovery and identification, updated GM workflows and illustrated handbook.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.4)

## 1.1.3 — 2026-12-27

Compact library and phase cards, linked rewards, shared card preferences, protected history archives and illustrated GM walkthroughs. Three bundled encounters and forty portable packs retained.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.3)

## 1.1.2 — 2026-12-27

Protected Item Recovery, separate encounter rewards, shared item distribution modes, quantity and recipient tracking, GM phase and lifecycle cards and illustrated walkthrough. Three bundled encounters and forty portable packs retained. Automated mock tests; verify live Foundry player and sheet behavior before campaign use.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.2)

## 1.1.1 — 2026-12-27

Compact Library and History, native Foundry duplication dialogs, editor validation previews, per-package import progress and GM summary, optional background Adventure Console synchronization, contextual mystical treasures and artifacts, native action codes, one-use contextual find tables, improved package previews, updated collection workbook and illustrated GM walkthroughs. Includes three bundled encounters and forty additional portable packs.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.1)

## 1.1.0 — 2026-12-27

Compact Library and History, native Foundry duplication dialogs, editor validation previews, per-package import progress and GM summary, optional background Adventure Console synchronization, contextual mystical treasures and artifacts, native action codes, updated collection workbook and illustrated GM walkthroughs. Includes three bundled encounters and forty additional portable packs.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.1.0)

## 1.0.0 — 2026-12-27

First regular release. Standard Foundry latest-release manifest and streamlined update discovery. Includes the compact phase-aware Encounter Console, native Foundry documents, SEEF 1.2 imports and exports, independent document duplication, 43 illustrated extended encounters, master workbook, creation kit and illustrated handbook.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/v1.0.0)


## Preserved detailed earlier build notes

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

