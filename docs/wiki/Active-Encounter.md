# Active Encounter — Run the Story

[Home](Home.md) / Active Encounter


[Home](Home.md) · [Library](Library.md) · [Events and Mechanics](Events-and-Mechanics.md)

## Overview

This tab presents the current narrative phase. Phase changes refresh the content without erasing tracked objectives, events or notes. The overall encounter reference remains available separately. Only configured content is presented.

![Investigation phase with read aloud, GM guidance and checked objective](images/02-investigation.webp)

*Investigation: the green row is the current phase. The discovered ledger objective is recorded. Edrena's actor name opens her native Foundry sheet.*

## 1. Read the Phase List

| Status | Meaning |
|---|---|
| Pending | Not yet entered |
| Current | Actively being played — highlighted in green |
| Completed | GM considers the phase resolved |
| Incomplete | Previously entered but not finished |
| Skipped | Bypassed when moving forward |
| Abandoned | GM intentionally discarded this phase |

Click another phase row or choose **Current** from its status selector. **Next Phase** completes the leaving phase; a manual jump marks an unfinished leaving phase Incomplete and untouched intermediate phases Skipped. The GM can revise non-current statuses. Returning to a phase does not reset its objectives or event state.

> Do not advance a phase simply because combat ended. Advance when the story reaches a new situation.

## 2. Run the Current Phase

| Subsection | GM Action |
|---|---|
| Read Aloud | Read the text or select Send to Chat to publish the narration |
| GM Guidance | Read the private explanation, tests, modifiers and potential outcomes |
| Phase Objectives | Check the objectives as the characters achieve them |
| Phase Events | Trigger or review configured events |
| Phase-Specific Trackers | Use plus/minus counters where the encounter defines them |
| Actors and Creatures | Click a native actor link or drag the actor row to the scene |
| Items and Powers | Open linked native item sheets |
| Roll Tables | Read context, click the name to inspect, or press Roll |
| Journal Entries and Handouts | Open the relevant document |
| Phase Notes | Enter private notes for this phase |

The console hides unconfigured subsections. Collapse the master Current Phase section when you do not need it; changing phase expands it again.

## Worked Example — Crossing the Bridge

1. Approach: meet Edrena. Ask players to explain their promises if they want.
2. When the party examines the missing travelers, select **Investigation**. Check **Find Ledger** only when the PCs actually discover it.
3. The players choose to cross: select **Crossing**.
4. Read the crossing guidance and apply the Resolute test and failure consequence as written. The console does not automatically apply these player-stat changes.
5. If the party threatens the stone, set **The Creditor Manifests** to Triggered in Phase Events. This sends a private event message.
6. Click **The Creditor** to inspect the sheet or drag the actor to the canvas. If the scene can be resolved without combat, leave Foundry combat unused.
7. Roll **Echoes of the Bridge** when its guidance applies. Record the consequences.

![Crossing phase showing the manual event, actor and roll table](images/03-crossing.webp)

*Crossing: the Creditor event, linked actor, special abilities and contextual roll table replace Investigation-specific content.*

## 3. Overall Encounter

Collapse the phase content and expand **Overall Encounter** to find the encounter-wide events and objectives, configured time controls, encounter-wide document references, authored outcomes and general GM notes. This does not change the current phase.

Phase-specific items, actors and tables are not repeated under Overall Encounter. The encounter title opens the complete illustrated GM Guide.

### Contextual Finds — The Glass Roof

After resolving the cavern danger and reaching Aftermath, check the guidance on recovering the relic. Click **Find Artifact** to roll the local recoverable-relic table once for this run. The result is sent privately to the GM; a successful result links the actual native item. The button is unavailable outside its defined phase and cannot be used again on the same run, even after suspension. The GM confirms whether the party obtains the item; it is not automatically added to a character sheet. Other encounters may award a specific item without a random roll.

## 4. End or Pause

- **Suspend Encounter:** Stop active play without losing progress.
- **Complete Encounter:** Record an outcome and close the run.
- **Abandon Encounter:** End the run without completing it.

See [History](History.md) for the effect of each action.

## Compact GM Background and Guidance

The Library and Editor combine background and guidance in GM Overview. The active encounter presents GM background and current phase guidance in context. Actor names are links within sentences, not separate rows. Classifications use consistent Title Case such as Potential Combat.

![Compact GM Background and GM Guidance](images/12-compact-background.webp)

## Chat cards and recovery

Start/resume, suspend, complete and abandon create concise GM lifecycle cards. Each visited phase has a private expandable card that updates with objectives, triggered events and table results; returning to a phase updates that card. Send to Chat under Read Aloud generates a separate player-facing narration card. Mechanics remain GM-adjudicated. Reveal actual recovered items from Items and Powers rather than granting rewards on phase entry. See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md).

## During the encounter

![Active encounter and compact phase controls](images/v113-active.png)

Expand the phase to read the scene, check objectives and track events. The phase card in GM chat updates as the phase progresses. Expand or collapse artwork, objectives, events, read aloud and GM guidance independently. Drag linked Actors to the scene. A world reward Item link is protected: dropping it onto a party sheet asks the GM to reveal and assign the item, or uses its existing recovery record.

## Worked example — drag a referenced actor or reward

In an active encounter, open GM Background or Rewards and Final Consequences. A linked NPC name can be dragged directly into the scene to use the world Actor. A linked reward can be dragged to a character sheet; the console checks whether it is available in the current phase. Confirm the recovery and assignment. The recovery card updates to reflect the award. Other eligible characters cannot claim the same physical item again.

## First phase and narration

Activating an encounter creates a single GM-only phase card with the encounter overview and first phase, including the configured narration, guidance, actors, challenges, tracker controls and rewards. The title, phase name and segmented progress remain visible even when collapsed. Later phase changes update the current phase card as appropriate; use the narration action to publish only the **Scene Description** to players. The GM-only guidance and roll details are not shared. Read Aloud is the action, Scene Description is the player-facing card title.

---

[← Previous: Library](Library.md) · [Next: Events and Mechanics →](Events-and-Mechanics.md)

## Access the encounter journal

The GM-only phase card header includes a book icon next to the title when the generated encounter journal is linked. Hover for Open Encounter Journal and click to open it even when the card is collapsed. Phase element icons have tooltips describing their mechanics. Players are not sent GM-only journal links.

## Compact encounter navigation

The active encounter title remains a link to its guide. The disclosure arrow on its surrounding section collapses or expands all encounter content. The two double-chevron controls at the right of that header expand or collapse the encounter's nested sections only; they do not change Expedition Context, Pending Actions or other console panels.

The encounter-wide overview groups events, objectives, encounter-specific trackers and time controls separately from the narrative phases and current phase. Phase-specific material remains inside Current Phase. The artwork section has no reserved image height while closed. When the same artwork is supplied for the encounter and its phase, the active view avoids displaying it twice. Collection Edition 2.1.0 supplies distinct artwork for all 175 phases across 43 encounters. Import the collection packages to update the artwork; a console software update is not required.

## Compact scrolling and artwork

The active encounter has one scrolling body between the encounter heading and lifecycle controls. Expand or collapse the encounter as a whole or individual sections. Encounter and phase artwork remain separate, scene-specific illustrations; use the image icon to show a selected illustration to connected players. Theme text can be hidden in [Display Settings](GM-Tools.md#display-settings).


Use the lower-right window resize handle to fit visible content without moving the window. Auto-resize to Content is enabled by default; tab changes and section expansion or collapse refit the window. See [GM Tools](GM-Tools.md#display-settings).

### Consolidated chat workflow

The progress bar stays visible with the phase card collapsed; hover for the legend, move away, then hover again. Expand only the section you need. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
