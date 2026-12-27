# GM Tools — Configure, Repair and Maintain

[Home](Home.md) · [Installation](Installation.md) · [Integration](Integration.md)

## Overview

This tab controls Encounter Console preferences and maintenance. Adventure Console remains independent. Changes made here do not alter the Adventure Console expedition data.

![GM Tools with context, party, naming preferences and content repair](images/10-gm-tools.webp)

*GM Tools: choose independent context, configure optional synchronization, select party members, set duplicate naming and repair content.*

| Section | Purpose |
|---|---|
| Expedition Context | Set region and habitat in standalone mode |
| Adventure Console Integration | Enable separate context, roster and time synchronization requests |
| Party Management | Select PC actors with player ownership from the world |
| Encounter Duplication | Keep original names, append encounter name or append Copy suffix |
| Reset and Maintenance | Install / Repair Content, Validate Library and reset selected encounter eligibility |
| Help and Documentation | Open Creation Kit or install/open the user manual |

## First-Time Setup

1. Expand Expedition Context.
2. Enter **Ambria** and **Road**, for example.
3. Expand Party Management and select the PC actors you want included.
4. Return to Library and click Use Current Context if you want those filters applied.

## Repair Sample Content After Updating

1. Expand Reset and Maintenance.
2. Click **Install / Repair Content**. Wait for the operation to finish.
3. Click **Validate Library** to generate a private diagnostic message.
4. Open the Actors, Items, Journals and Roll Tables directories. Check **Symbaroum Encounter Console → The Weight of a Promise**.
5. Open Edrena and the Creditor. Inspect their artwork and sheets before play.

**Version 0.2.3 correction (retained):** the installer now accepts the object-shaped documentTypes registry used by Foundry v13 as well as array-shaped registries. The earlier "includes is not a function" warning prevented native sample creation. Updating and running repair should retry missing documents without overwriting existing customizations.

## Duplicate Naming Options

Keep original names is recommended; separate encounter folders and UUIDs distinguish copies. Append Encounter Name or Copy can help distinguish documents in a global Foundry search. Native copied documents remain independently owned by the new encounter.

## Synchronization

The optional settings request integration through the public API. They do not establish a connection by themselves. See [Integration](Integration.md) for current supported hooks and restrictions.

## Sample and State Migration (0.2.4 and Later)

The primary GM moves the existing Private State journal into the root Encounter Console journal folder without changing permissions or flags. Sample upgrades add missing embedded inventory/abilities by name and type; existing custom items and run progress are retained. Open the native sheet to inspect newly added content. The Echo of Debt placeholder is upgraded only if its original text remains unchanged. Repair is explicit after the initial upgrade; routine startup no longer reinstalls known content. Select an encounter from the reset menu rather than scrolling dozens of individual reset buttons.
