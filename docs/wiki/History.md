# History — Suspend, Resume, Complete and Replay

[Home](Home.md) · [Active Encounter](Active-Encounter.md)

## What Gets Recorded?

The console stores a separate run for each play-through. It retains the encounter definition snapshot, phase, objectives, event statuses, elapsed days, notes and final outcome. Completed and abandoned runs do not continue processing time.

![History showing a completed caravan and suspended bridge](images/09-history.webp)

*History: expand a run to review phase progress, elapsed days, outcomes, notes and the optional Activity Log.*

| Action | Effect | Next Step |
|---|---|---|
| Suspend | Leaves the run unfinished and preserves progress | Select the suspended run in History or Library and Resume Encounter |
| Complete | Records a final GM outcome and archives the run | View in History; Replay creates a new run |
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

> **1.1.2 — Item Recovery:** See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md). Imported source Items must remain GM-only. A reward is available only after the GM reveals it; each run has an independent recovery record. Live Foundry player-account verification is still required.
