# Events, Trackers and Time

[Home](Home.md) / Events and Mechanics


[Home](Home.md) · [Active Encounter](Active-Encounter.md)

## Events

A phase event is displayed in a phase, while an unscoped event is shown under Overall Encounter. Events have a human-readable trigger label. The GM can trigger a manual event when the situation calls for it; explicit automated thresholds fire once and whisper a private event message. Merely changing phases does not fire manual events.

| Trigger | When It Fires |
|---|---|
| Manual Trigger | GM chooses Triggered |
| On Phase Entry | The configured phase becomes current |
| Objectives Completed | All named objectives are checked |
| Counter Threshold | The configured value is reached |
| Combat Round | The linked Foundry combat reaches the round |
| Minutes Elapsed | Manually advanced encounter minutes reach the threshold |
| Day Threshold | Eligible expedition day events reach the threshold |

![Crossing phase with manual event and roll table](images/03-crossing.webp)

The status menu includes Pending, Triggered, Postponed and Prevented. A triggered event cannot be rearmed. Postponed/Prevented events do not fire automatically. Review the situation before manually changing a status.

### Worked Example — The Creditor

The Creditor Manifests is manual and belongs to Crossing. When the PCs threaten the stone or refuse resolution, change Pending to Triggered. The console records the event and sends a GM-only message. It does not start combat automatically.

## Counters and Objectives

![Stillroot encounter with activity counter and triggered event context](images/08-trackers.webp)

*The Stillroot encounter uses activity and objectives. The GM increases a counter when the fiction warrants it; configured event thresholds are evaluated.*

For Stillroot, increase Activity when the PCs disturb a node or otherwise escalate the scene as described in GM Guidance. Do not advance the counter solely because the GM switched phases.

## Time

![Caravan example with 60 minutes elapsed](images/07-time.webp)

*Caravan: advancing local minutes evaluates the storm threshold. The expedition day remains separate.*

| Clock | Authority |
|---|---|
| Expedition day | Standalone Advance to Downtime Day or completed Adventure Console day |
| Combat rounds | Foundry's linked combat, if the encounter includes a round trigger |
| Local elapsed minutes | GM uses +5, +15, +30 or +60 controls, when configured |
| Suspended days | Recorded separately when expedition days advance |

### Worked Example — The Last Caravan of Winter

The party spends one hour negotiating. Open Overall Encounter → Encounter Time and Timers. Click **+60 min** once. Review the storm event (the threshold is 60 minutes), apply the stated crossing modifier in play, and continue. Do not advance the expedition day for the same hour.

Simple elapsed thresholds are implemented. With integration enabled, persisted elapsed-day changes reconcile eligible deadlines, including days completed while the Encounter Console window was closed. Display-counter corrections do not undo events. Recurrence and automatic rollback are not implemented. Player health/corruption effects are adjudicated using the native character sheets, not automatically modified by the console.

---

[← Previous: Active Encounter](Active-Encounter.md) · [Next: Encounter Editor →](Encounter-Editor.md)


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.

## Encounter-Specific Trackers

A tracker represents a mechanic particular to a scene or encounter, not a universal ability. Some adventures have no trackers; others have several. For example, The Barge of Reed Names tracks **Visibility**: 0/3 Undetected, 1/3 Risk of Discovery, 2/3 Discovery Imminent, and 3/3 Trader Spots Cargo. Click + or − when the fictional circumstances justify a change. The adjacent level meaning updates, and the hover explanation describes adjustment guidance and configured thresholds. Controls are disabled at their bounds. Reducing a tracker does not undo an event already triggered. Phase-specific trackers are displayed within their phase.

Authors may provide optional `levels` keyed by numeric counter value and an `adjustment` guidance string. For existing definitions without these fields, the console uses known collection meanings, configured threshold titles, or a generic progress label where no authored meaning exists.

### Consolidated chat workflow

The current GM phase card includes configured tracker controls. Adjust minus/plus there or in the console; both use the same run state. Historical cards cannot modify the current tracker. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
