# Adventure Console Integration

[Home](Home.md) · [GM Tools](GM-Tools.md) · [Events and Mechanics](Events-and-Mechanics.md)

The Encounter Console runs independently. If Symbaroum Adventure Console 1.1.27 is enabled, the primary GM can optionally use its saved expedition context as the source of truth. Neither window needs to be open. No Adventure Console upgrade is required for this compatibility adapter.

## Connect

1. Enable both modules in Foundry's Manage Modules screen.
2. Open Encounter Console → **GM Tools → Adventure Console Integration**.
3. Check **Enable Integration**. The compact status line shows the synchronized day, region, habitat and character count.
4. In Adventure Console change the party or location; the next persisted update refreshes the Encounter Console. Click **Use Current Context** in Library to apply current expedition filters.
5. Advance a travel, exploration or downtime day in Adventure Console. The Encounter Console receives the completed day and advances eligible encounter deadlines. The independent Advance Day button is hidden.

![Connected mode, single switch and synchronized context](images/13-integration.webp)

*Illustrative compact interface example using sample GM data.*

| State | Behavior |
|---|---|
| Connected | Day, region, habitat and party are read-only; Adventure Console owns them |
| Standalone | Local fields and Advance Day are editable |
| Disconnected | Last synchronized context is retained when Adventure Console is disabled |
| Not Installed | No connection possible; standalone remains available |

## Example: Change the Party and Terrain

At Day 9, the party has five members in Bright Davokar / Forest. In Adventure Console, remove one member and choose Wild Davokar / Water. The Encounter Console shows four party members and the new travel context. Use Current Context to search aquatic habitats; River, Lake and Wetland can match Water. The active encounter remains in its original context, and no prior actor, reward, note or historical record is deleted.

## Example: Time and Suspended Encounters

Suspend an encounter on Day 9, then complete a downtime day in Adventure Console. Its elapsed suspended days advance by one. Resume the encounter from History and retain the earlier phase and objectives. An Adventure Console display-counter correction does not advance elapsed time. The initial connection adopts the current displayed day, without retrospectively advancing older encounters.

**Expedition time** counts completed travel, exploration and downtime days. **Encounter time** counts local minutes and linked combat rounds; those changes never advance Adventure Console. All deadline effects remain GM-adjudicated.

## Technical Notes

The adapter reads the primary GM's saved Adventure Console user flags (`symbaroumAdventureExpeditionV1` and `symbaroumAdventurePreferencesV1`). Foundry update events trigger synchronization, not polling; duplicate events do not count time twice. The monotonic elapsed-day value is tracked independently of the displayed day. A different primary GM establishes a new baseline. Use the same GM account for both consoles. The adapter supports Adventure Console 1.1.27's saved-data format; later upstream format changes may require an update. No player receives private encounter records. This adapter was exercised with mocked persisted flags rather than a live multiplayer world.

> **1.1.2 — Item Recovery:** See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md). Imported source Items must remain GM-only. A reward is available only after the GM reveals it; each run has an independent recovery record. Live Foundry player-account verification is still required.
