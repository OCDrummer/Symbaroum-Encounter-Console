# GM Tools — Configure, Repair and Maintain

[Home](Home.md) · [Installation](Installation.md) · [Integration](Integration.md)

## Overview

This tab controls Encounter Console preferences and maintenance. Adventure Console remains independent. Changes made here do not alter the Adventure Console expedition data.

![Compact integration controls in GM Tools](images/13-integration.webp)

*GM Tools: choose independent context, configure optional synchronization, select party members, set duplicate naming and repair content.*

| Section | Purpose |
|---|---|
| Expedition Context | Set region and habitat in standalone mode |
| Adventure Console Integration | One Enable Integration switch for time, region, habitat and party |
| Party Management | Select PC actors with player ownership from the world |
| Encounter Duplication | Keep original names, append encounter name or append Copy suffix |
| Reset and Maintenance | Install / Repair Content, Validate Library and reset selected encounter eligibility |
| Help and Documentation | Open Creation Kit or install/open the user manual |

## First-Time Setup

1. Expand Expedition Context.
2. Select **Ambria** and **Road**, for example.
3. Expand Party Management and select the PC actors you want included.
4. Return to Library and click Use Current Context if you want those filters applied.

## Repair Sample Content After Updating

1. Expand Reset and Maintenance.
2. Click **Install / Repair Content**. Wait for the progress window to finish.
3. Click **Validate Library** to generate a private diagnostic message.
4. Open the Actors, Items, Journals and Roll Tables directories. Check **Symbaroum Encounter Console → The Weight of a Promise**.
5. Open Edrena and the Creditor. Inspect their artwork and sheets before play.

**Version 0.2.3 correction (retained):** the installer now accepts the object-shaped documentTypes registry used by Foundry v13 as well as array-shaped registries. The earlier "includes is not a function" warning prevented native sample creation. Updating and running repair should retry missing documents without overwriting existing customizations.

## Duplicate Naming Options

Keep original names is recommended; separate encounter folders and UUIDs distinguish copies. Append Encounter Name or Copy can help distinguish documents in a global Foundry search. Native copied documents remain independently owned by the new encounter.

## Synchronization

Enable Integration to synchronize with the primary GM’s Adventure Console 1.1.27 saved state. See [Integration](Integration.md) for the walkthrough.

## Sample and State Migration (0.2.4 and Later)

The primary GM moves the existing Private State journal into the root Encounter Console journal folder without changing permissions or flags. Sample upgrades add missing embedded inventory/abilities by name and type; existing custom items and run progress are retained. Open the native sheet to inspect newly added content. The Echo of Debt placeholder is upgraded only if its original text remains unchanged. Repair is explicit after the initial upgrade; routine startup no longer reinstalls known content. Select an encounter from the reset menu rather than scrolling dozens of individual reset buttons.


## History Management

Open History to archive, search, export or delete resolved run records. The oldest 50 resolved records automatically archive when the current resolved history exceeds 100. Active and suspended encounters remain in current history. See [History](History.md) for the controls and example.

## Card Management and Item Recovery

![Card Management and distribution controls](images/v113-gm-tools.png)

The Remember option keeps collapse and expansion choices for the same card type. Change the default for a card body or its artwork, or expand/collapse all. The companion Adventure Console shares these preferences.

Use the distribution dropdown to choose GM assigns, GM approval or Players claim. Items are identified from the owned Item sheet, even after the discovery message is cleared.

## Item identification

Choose the distribution mode and identification roll mode. Open an owned Item to attempt identification. Use the shared recovery card to distribute a reward and keep its identity private. See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md).

## Section controls and private chat

Use **Expand All** and **Collapse All** at the top of the console to control the visible sections. Individual arrows remain available. Card Management shares presentation and private-roll preferences with Adventure Console when both are enabled. Recovery and identification use the same distribution workflows described in [Item Recovery and Distribution](Item-Recovery-and-Distribution).

### Card expansion

Use the arrow in a card header to collapse or expand that card. Opening one find does not open every find of that category. In Card Management, choose the default expansion behavior and whether to remember individual cards. Expand All and Collapse All change the section defaults and existing saved choices. Keep important outcomes visible while minimizing detail; disable private dice placeholders to keep player chat clear during GM-only rolls.
