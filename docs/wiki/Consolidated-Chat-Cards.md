# Consolidated Chat Cards — Follow an extended encounter

[Home](Home.md) / [Active Encounter](Active-Encounter.md) / Consolidated Chat Cards / [Events and Mechanics](Events-and-Mechanics.md)

The Encounter Console places the phase introduction and its GM instructions in one GM-only message. This is a presentation change; the active encounter state, objectives, events, roll tables, and rewards still use their original records.

## 1. Activate an encounter

In Library, choose an available encounter and Activate. The initial GM card includes the encounter background and first phase. Expand the labeled sections to read narration, GM guidance, actor links, tests, objectives, trackers, rewards and consequences as configured. The journal icon opens the encounter's native journal.

![Expanded phase card](images/v126-phase-expanded.png)

Use Read Aloud for public narration. The player-facing message does not contain the private guidance, trackers, progress legend or future phase information.

## 2. Keep progress visible while collapsed

During a later phase, collapse the GM card. The encounter name, current phase name, right-aligned phase number and thin segmented bar remain visible.

![Collapsed progress card](images/v126-phase-collapsed.png)

Hover over the bar to see the legend: muted green is completed, gold is current, gray is upcoming or not completed. Move the mouse away to dismiss it and hover again to reopen. The legend is not a permanent row. The current phase can be revisited or skipped; a gray segment is not proof that the phase was never visited. See the detailed phase statuses in the active view for the distinction.

![Expanded hover legend](images/v126-phase-tooltip.png)

## 3. Resolve a phase

Expand the relevant section rather than sending another introduction card. Open linked native Actors or roll tables, and follow the existing guidance to adjudicate. If an encounter defines a tracker such as Air Supply, the live card allows adjustment with minus and plus buttons. Values and meaning are read from the encounter definition; minimum/maximum limits and events use the same encounter state as the console.

![Current phase tracker](images/v126-phase-tracker.png)

A change to the live tracker updates the same phase card and encounter history; a historical card cannot change a different phase or replay. A triggered consequence may require a separate explicit resolution. When the fiction reaches the next phase, choose Next Phase, or select the intended phase in the console.

## 4. Finish or abandon

Use Complete Encounter when the story is resolved, or Abandon Encounter when the party leaves it unresolved. The conclusion is separate and does not show artwork. It records actual phase completion, expedition-day context and outcome where recorded. The reward distribution control gives access to eligible recovered rewards; unrecovered treasure is not automatically granted.

![Encounter conclusion](images/v126-encounter-completed.png)

Verify individual item claims, identification, or pending actions through their authoritative records. Receipts and owner requests may appear separately because they require different permission boundaries. Closing the card or deleting a chat message does not delete the encounter run history.

## 5. Standalone and integrated play

The same card layout applies when standalone or integrated with the Adventure Console. Integration does not make private GM content public, duplicate the item grant, or advance time twice. Each console retains its own function; when integrated, the Adventure Console remains the expedition time authority.

These screenshots use the release card renderers and deterministic browser fixtures. The tooltip example renders the native tooltip payload in a viewport overlay to test repeat hover and cropping; it is not a licensed Foundry runtime capture.

[Previous: Active Encounter](Active-Encounter.md) · [Next: Events and Mechanics](Events-and-Mechanics.md) · [History](History.md)
