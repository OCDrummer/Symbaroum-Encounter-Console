# Adventure Console Integration

[Home](Home.md) / Integration


[Home](Home.md) · [GM Tools](GM-Tools.md) · [Events and Mechanics](Events-and-Mechanics.md)

The Encounter Console runs independently. If Symbaroum Adventure Console is enabled, the primary GM can optionally use its saved expedition context as the source of truth. Neither window needs to be open. Update both consoles together for the current roster and shared-card behavior.

## Connect

1. Enable both modules in Foundry's Manage Modules screen.
2. Open Encounter Console → **GM Tools → Adventure Console Integration**.
3. Check **Enable Integration**. The compact integration line shows Connected; the expedition header and context show day, region and habitat, while Party Roster shows the character count and Synchronized status.
4. In Adventure Console change the party or location; the next persisted update refreshes the Encounter Console. Click **Use Current Context** in Library to apply current expedition filters.
5. Advance a travel, exploration or downtime day in Adventure Console. The Encounter Console receives the completed day and advances eligible encounter deadlines. Either console’s Advance to Downtime Day button invokes the same Adventure Console operation. Travel and site search still use the Adventure Console.

![Connected mode, single switch and synchronized context](images/v113-gm-connected.png)

*Illustrative compact interface example using sample GM data.*

| State | Behavior |
|---|---|
| Connected | Day, region, habitat and party are read-only; Adventure Console owns them |
| Standalone | Local context and Advance to Downtime Day are independent. |
| Disconnected | Last synchronized context is retained when Adventure Console is disabled |
| Not Installed | No connection possible; standalone remains available |

## Example: Change the Party and Terrain

At Day 9, the party has five members in Bright Davokar / Forest. In Adventure Console, remove one member and choose Wild Davokar / Water. The Encounter Console shows four party members and the new travel context. Use Current Context to search aquatic habitats; River, Lake and Wetland can match Water. The active encounter remains in its original context, and no prior actor, reward, note or historical record is deleted.

## Example: Time and Suspended Encounters

Suspend an encounter on Day 9, then complete a downtime day in Adventure Console. Its elapsed suspended days advance by one. Resume the encounter from History and retain the earlier phase and objectives. An Adventure Console display-counter correction does not advance elapsed time. The initial connection adopts the current displayed day, without retrospectively advancing older encounters.

**Expedition time** counts completed travel, exploration and downtime days. **Encounter time** counts local minutes and linked combat rounds; those changes never advance Adventure Console. All deadline effects remain GM-adjudicated.

## Technical Notes

When enabled, the Encounter Console follows the saved Adventure Console region, habitat, party and expedition day even when the other window is closed.


**Connected** describes the module connection; **Synchronized** describes the roster. Hover on either status for an explanation. The standalone roster has editable membership, status and removal controls.

---

[← Previous: Content Maintenance](Content-Maintenance.md) · [Next: Item Recovery and Distribution →](Item-Recovery-and-Distribution.md)

Standalone Encounter membership and name exclusions are restored after unlinking. Use [Party, discoveries and item ownership](Party-Discovery-and-Ownership.md) for the current roster example.

## Header and connection example

The link icon on the right of the expedition header shows Integrated or Standalone (hover for the explanation); click it to reach Integration controls. Both headers show Advance to Downtime Day N. While linked, either button invokes the Adventure Console procedure; the Encounter Console does not maintain a second clock. Both controls are unavailable during resolution. Connection status and party roster status are separate. Roster comparison uses membership and statuses rather than row ordering. A missing/inactive companion has no integration controls. If the companion is available, **Open Encounter Console** is an independent launcher even when integration is unchecked.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.
