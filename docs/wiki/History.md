# History — Suspend, Resume, Complete and Replay

[Home](Home.md) / History


[Home](Home.md) · [Active Encounter](Active-Encounter.md)

## What Gets Recorded?

The console stores a separate run for each play-through. It retains the encounter definition snapshot, phase, objectives, event statuses, elapsed days, notes and final outcome. Completed and abandoned runs do not continue processing time.

![Compact history with active and completed runs](images/v113-history.png)

*History: expand a run to review phase progress, elapsed days, outcomes, notes and the optional Activity Log.*

| Action | Effect | Next Step |
|---|---|---|
| Suspend | Leaves the run unfinished and preserves progress | Select the suspended run in History or Library and Resume Encounter |
| Complete | Records a final GM outcome and retains the resolved run | View in History; Replay creates a new run |
| Abandon | Records that the GM ended the run prematurely | Review History; reset eligibility if desired |
| Replay | Creates a fresh run while keeping prior records | Start with initial phase and defaults |
| Reset eligibility | Makes a resolved encounter available again without deleting documents or history | Use GM Tools → Reset and Maintenance |

## Example — Paused Between Sessions

The group discovers the ledger, but the session ends just before crossing. Click Suspend Encounter. At the next session, open History, expand The Weight of a Promise and click Resume Encounter. The ledger objective is still checked.

If you run a different encounter during the pause, its state is independent. Advancing expedition day can increment elapsed suspended days according to day-trigger rules.

## Example — Replay a Completed Encounter

Complete The Last Caravan of Winter with the outcome **All rescued; rivals reconcile**. Later select Completed in Library and use Replay Encounter. The new run begins fresh, while History still shows the original conclusion.

> Resetting eligibility is not a delete or a rewind. Native actor/item edits and previous run history remain.

## Compact History

Active and Suspended runs appear first, followed by Completed and Abandoned; newest activity first within each status. Expand Activity Log only when needed. Journals open directly from encounter titles. Resuming a suspended run will ask to suspend any different active encounter.

## History Management and Archives

The History toolbar shows current and archived counts. Current history includes active, suspended, completed and abandoned runs. Only completed and abandoned records can be archived or deleted.

| Control (hover for its full name) | What it does |
|---|---|
| Archive box | Archive all resolved records, or just the selected row |
| Export | Download all current and archived records as JSON |
| Trash | Delete a resolved current history record (or all resolved current history from the toolbar) |
| Archive trash | Permanently delete archived history only |
| Search / Include archived | Find an earlier run by encounter, status, outcome, notes or activity |

When resolved current history exceeds 100 records, the next successful state update automatically moves the oldest 50 at a time to separate GM-only Encounter History Archive journals. Archived records are searchable when **Include archived** is selected. Each archive page contains a verified full encounter snapshot, and the journal itself is readable by the GM. Archive failures retain current records and display a warning.

### Example — Clear a test run

1. Open History and find your abandoned test run.
2. Expand **Activity Log** and use its trash icon to clear the log only, retaining the outcome and notes.
3. Alternatively use the archive icon beside the collapsed run title to move the entire record into the archive.
4. Select **Include archived** to review the archived run. Export first if you intend to delete it permanently.

Archive, clear and delete actions ask for confirmation. Active and suspended runs, installed documents, granted rewards, character sheets and item recovery records are never deleted by these controls. Removing history does not make an encounter available again; use **GM Tools → Reset and Maintenance → Reset Eligibility** for that separate action.

## Find and review an archived run

![Current and archived encounters in History](images/v113-history.png)

The status and archive controls remain visible with a collapsed record. Expand only the run you need. For example, archive a completed run of The Weight of a Promise, then select Include archived and search by its title. Reset eligibility separately if you plan to replay it.

## Worked example — archive a completed encounter

After completing an encounter, open History. Expand the record to review its outcome and Activity Log. Use its archive icon to move the completed record out of current history while keeping it retrievable. Enable Include archived to review it later. Clear the activity log only when you intend to discard the phase and event entries; this does not change the recorded encounter outcome. Export the history before permanent deletion if you need a copy.

The compact toolbar combines record counts, archive/export/delete icon buttons, search and Include Archived. Hover over an icon for its action. Each row shows status and its action beside the title, and the expanded line shows start day, elapsed days, phase and progress. Archive policy is displayed at the bottom of History.

---

[← Previous: Encounter Editor](Encounter-Editor.md) · [Next: GM Tools →](GM-Tools.md)


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.

## Compact Activity Log

Expand Activity Log for the newest actions first. New entries include expedition day and real-world local time; hover the time for the full date and timestamp. The log records starts, resumed/suspended runs, phase transitions, tracker and objective changes, triggered events, rolls, and linked recovery and identification actions. Historic entries without timestamps show a dash, not a fabricated time. Session Notes remain separate multiline expedition notes.

Example: `Day 5 · 20:15   Visibility: 1 → 2`. Opening or collapsing a section is not a story action.

Use the lower-right window resize handle to fit visible content without moving the window. Auto-resize to Content is enabled by default; tab changes and section expansion or collapse refit the window. See [GM Tools](GM-Tools.md#display-settings).

### Consolidated chat workflow

A completion or abandonment card reports actual completed phase count and outcome, without artwork. History remains authoritative even if the chat card is deleted. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
