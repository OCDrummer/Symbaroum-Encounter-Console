# Foundry Documents — Actors, Items, Journals and Tables

[Home](Home.md) / Foundry Documents


[Home](Home.md) · [Active Encounter](Active-Encounter.md) · [Encounter Editor](Encounter-Editor.md)

## Why Use Native Documents?

Actors and items belong to the Foundry world, not just a text stat block. The console provides quick access to them and the journal contains the full GM reference. This avoids copying a character sheet into every phase.

## Document Links

| Document | Click Its Name | Other Actions |
|---|---|---|
| Actor | Open character sheet | Drag the row to the scene |
| Item or power | Open private source sheet | Reveal Item, then use the recovery chat card |
| Roll table | Inspect the native table | Roll draws directly |
| Journal | Open the GM guide | Use native Foundry journal navigation |
| Scene | Open the associated native document where supported | Use Foundry scene controls |

![Linked actors and roll table in the crossing phase](images/03-crossing.webp)

*The actor and table references are linked by UUID rather than matched by display name. The Creditor's compact row does not repeat all eight attributes.*

## Illustrated GM Journal

Open the journal directly from the encounter preview or the Overall Encounter document list. The GM Guide contains an overview, a page per phase, and outcomes. Each phase includes prominent headings, read-aloud text separated from GM guidance, relevant images and linked documents. Old sample journal pages are preserved during a repair or upgrade.

![Rendered Approach page with Edrena portrait and linked reference](images/06-journal.webp)

*Example of the generated journal markup with a controlled reference and original NPC artwork. The actual Foundry journal theme may differ.*

## Folder Structure

Each applicable Foundry directory has the same hierarchy. For example:

```text
Actors
└── Symbaroum Encounter Console
    ├── The Weight of a Promise
    │   ├── Edrena Vass
    │   └── The Creditor
    └── The Weight of a Promise — Modified
        ├── Edrena Vass
        └── The Creditor
```

Items, Journals, Roll Tables and Scenes use the same encounter-specific structure when those document types exist. The private state journal stores tracking information; never grant players ownership of it.

## Worked Example — Give the Party an Item

1. Open the relevant phase or Overall Encounter → Items and Powers.
2. Inspect the GM-only source Item when needed.
3. Click **Reveal Item**, confirm quantity, then use **Add to Character**, Claim or drag the revealed recovery card to the PC sheet.
4. The existing card and private recovery ledger record the recipient; the source remains hidden.

See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md) for player claims, approval and undo examples.

## If an Actor or Item Is Missing

Open **GM Tools → Reset and Maintenance → Repair Content**. The tool uses recorded UUIDs and stable encounter/document IDs to avoid duplicates. Review any warning, run **Validate Library** and inspect the folder and sheet. Repair does not overwrite GM-customized documents. If using a reference-only imported definition, supply native data or an appropriate UUID.

## Complete Native Character Sheets (0.2.4)

Inspect the actor’s inventory, weapons, armor, powers and abilities on the native sheet. Edrena has a Staff, Tollhouse Keys, Refugee Ledger, Hooded Lantern and original homebrew Tollkeeper’s Records. She has no mystical powers or armor. The Creditor has Binding Cords, armor, Binding, Echo of Debt and Reformation. Echo of Debt is an active original homebrew power, range 10 m, one visible target, once per combat round; Resolute −5 or 1d4 temporary Corruption. The GM applies results manually. Other sample NPCs have appropriate equipment and original or reviewed abilities. Creatures need not wear clothing or carry possessions. The new 40 packs use native equipment and custom abilities/traits, named homebrew rather than pretending to automate official mechanics.

A PC-facing mechanical effect is not automatically applied merely because it appears on an item card. Verify dice and active weapon/armor states in the native sheet.


## Drag a reference from the encounter

Drag a linked Actor title to the Scene or token layer as appropriate, and a linked Item/reward title or artwork to the intended character sheet. For a phase reward, confirm recovery and distribution before the character receives it. Stigma and condition reference Items from Adventure Console open that console’s corresponding assignment editor for the selected PC when installed; review duration and reveal options before applying. Ordinary Items use native Foundry drag-and-drop.


## Item folder organization

Managed Item folders are grouped beneath **Symbaroum Encounter Console**: Ordinary Encounter Curiosities, Unidentified Encounter Artifacts/Treasures when present, and individual encounter Item folders. The installer and maintenance routines reparent existing managed folders in place, preserving folder IDs, Item UUIDs and permissions. Personal folders and actor inventory are not moved. Back up the world before upgrading; verify the hierarchy in the Items directory after primary GM startup or content repair.

The console’s private state, recovery records and resolved history archives are organized under the module’s Private Records subfolder; existing managed journals are relocated in place with permissions retained.

## Actor abilities and powers

When installing a new encounter, the console checks the world Items first, then installed Item compendia, for a compatible rule name, native type and reference. It clones the first matching Item into the actor with the intended tier; it does not modify the source Item. A generated fallback (for example, **Robust (EC)**) uses the native reference if available, with original reference text and a swap reminder. If no matching automated Item exists, find the GM-only masters under **Items → Symbaroum Encounter Console → Encounter Console Abilities & Traits**. Original homebrew masters go into **Homebrew** and explicitly identify their status. A matching reference is not a guarantee that an external automation works; verify it in your own system and modules.

### Preparing an encounter

Open the actor sheet for weapons, armor, inventory, personal goals and tactics. Check the encounter’s Scaling Guidance for the specific Veteran or Experienced build; reduce the stated power tiers on a copy as needed. The original character is not a published NPC stat block. Encounter-derived pressure effects are not additional uses of a matching ability.


### Upgrade an existing collection

1. Back up the Foundry world before updating the module. Do not delete your imported encounters.
2. In **GM Tools → Reset and Maintenance**, select **Content Updates**. Review the eligible and skipped encounters. Only the 43 known collection definitions are considered.
3. Confirm only when ready. The upgrade preserves actor UUIDs, current health, ownership and existing unrelated inventory. It replaces unmodified managed abilities and updates unmodified biographies and generated journal pages.
4. Active and suspended encounters, changed definitions or linked external actors need manual review; finish the current encounter and review again, or use the revised collection to compare manually. For major revisions, choose Overwrite All to replace managed content, or Overwrite All and Archive to keep previous versions. Use Refresh GM Guides for layout improvements without importing again.
5. Open Hollowwing or another upgraded actor, verify its abilities, gear and tactics, and read the revised encounter guidance. Test your native automation on copies in a backed-up world. If a suffixed fallback has no compatible mechanic, swap it for your own automated Item.

---

[← Previous: Item Recovery and Distribution](Item-Recovery-and-Distribution.md) · [Next: Bundled Encounters →](Bundled-Encounters.md)
