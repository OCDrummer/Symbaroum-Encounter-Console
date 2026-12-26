# User Guide

## Library
Status counters filter Available, Active, Suspended and Completed encounters. Use region/habitat/challenge filters, search, or Roll Encounter. Random selection opens a preview without starting. An expanded title displays synopsis, classifications, GM background and documents. Element icons and text indicate encounter types (potential elements are not mandatory).

## Active Encounter
Only one encounter is active. Starting a different encounter can suspend the current one. Resume preserves the snapshot and progress. The day counter remains expedition context. Green highlights the current narrative phase; it has no status dropdown. Select a different row or choose Current from that row's status menu. Previous/Next are centered and do not advance Foundry combat. Next completes the leaving phase; a manual jump marks it Incomplete and untouched intermediate phases Skipped. Reopening a phase preserves objective/event state.

### Current Phase
The master section expands automatically on phase changes. It contains configured artwork, Read Aloud (Send to Chat), GM Guidance, Phase Objectives, Phase Events, phase counters, actors, items, roll tables, journal pages and Phase Notes. Empty sections are hidden. Event names appear with human-readable trigger labels rather than raw JSON. Actor rows show an image, disposition and notable abilities rather than full stats. Click actor/item/table/journal names or thumbnails to open native sheets; drag actor rows to the scene. Roll draws a table directly. Tables include purpose/when/frequency. Actor abilities are sourced from the live sheet where available. Read-aloud is explicitly sent to chat, not automatic. The GM guide is private.

### Overall Encounter
Collapse the master section while running a phase. Encounter-wide events/objectives/counters and configured time controls stay independent of phase selection. All Encounter Documents groups the entire encounter, and Rewards and Final Consequences lists the authored outcomes. GM Notes is for the whole run. Subsections remember collapse state. No clocks are duplicated when a combat is linked; Foundry's round is authoritative.

### Finish and replay
Suspend, Complete or Abandon. Completion records the GM's outcome. History retains runs and final notes. Select a completed encounter in Library and Replay Encounter to make a new run; previous history remains. Reset eligibility in GM Tools does not delete documents or previous run data.

## Encounter Editor
Opening from the selected Library/Active Encounter loads its SEEF JSON. Select a different definition or New Encounter. Discarding dirty drafts requires confirmation. Validate & Preview then Save Changes or Accept & Add to Library. Definition changes affect future runs; active runs keep their snapshots. Native documents remain separately editable in Foundry. Duplicate clones native documents, places them in the copy's folders and remaps supported references. Set duplicate naming in GM Tools (original, append encounter, or Copy). Export JSON returns the draft; Export Package captures current native document data and bundled local art into a ZIP. Import .json or .zip, validate then accept. See Creator Guide for limitations of document remapping.

## GM Tools
Edit standalone context/party; synchronization switches are independent; use Install / Repair Content, Validate Library, or Reset eligibility. The editor is intentionally JSON-based. No live AI service is called.
