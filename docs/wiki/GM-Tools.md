# GM Tools — Configure the encounter console

[Home](Home.md) / GM Tools


[Home](Home.md) · [Integration](Integration.md) · [History](History.md)

Expand only the section you need. Hover over the small question mark at the right of a section title for a short explanation. Individual actions and status labels also have concise tooltips.

![Standalone GM Tools, browser-rendered sample](images/v113-gm-tools.png)

## Expedition and roster

| Section | Use it to |
|---|---|
| Expedition Context | Read or change Region and Habitat on one line. |
| Adventure Console Integration | Enable the connection; the right-hand status shows Connected, Standalone, Disconnected or Not Installed. |
| Party Roster | Select world characters in standalone mode. When synchronized, the source is Adventure Console and the list is read-only, with portraits and participation status. |

![Synchronized roster, browser-rendered sample](images/v113-gm-connected.png)

Click **Manage Party in Adventure Console** to open the source Party Roster. Remove a character there; Encounter Console reflects the updated saved list without overriding saved explicit membership or exclusions. Existing encounter participants are not retroactively changed. If synchronization fails, the roster shows **Out of Sync**; check the integration and reopen the console.

## Items and duplication

**Item Recovery & Distribution** puts Distribution Mode and Identification Rolls on the same line when space permits. Choose GM Assigns, GM Approval or Players Claim; then choose Player Rolls or Automatic Rolls. See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md).

**Encounter Duplication** controls names of copied native documents: Original retains the source names, Encounter adds the new encounter name, Copy marks the copied documents. Stable document IDs and links remain distinct. The duplication dialog also allows a per-copy choice.

## Maintenance and documentation

- **Repair Content** installs missing managed documents and repairs supported legacy data in place. Back up first.
- **Validate Library** checks definitions and referenced documents; review warnings before running an encounter.
- **Reset Eligibility**: choose an encounter, then confirm to make it eligible again. A long encounter title fits the available dropdown space; hover for its full name. This does not erase history or edit awarded items.
- **User Manual** installs or updates the GM handbook in the console's Journal folder.
- **Creation Kit** opens the creation instructions and schemas.
- Archive, export and delete encounter history from the **History** tab, not GM Tools.

## Chat card presentation

Use the arrows directly on each chat card. The console remembers individual cards and the latest expansion default per card type and section. No separate Card Management menu is required. Private GM roll placeholders stay hidden from players; ordinary player rolls are unaffected.

## Display Settings

Three aligned checkbox rows: **Show Encounter Theme Text** (on), **Expand Artwork by Default** (on), and **Auto-resize to Content** (on); then **Reset Display Preferences**. Hover over any control or the section help button to learn its purpose. Theme text can be hidden once you recognize the icons; tooltips remain. The artwork default applies to the console and new chat cards; individual remembered states take precedence. Reset is specific to the GM and console and changes presentation only: theme names and artwork on, GM Tools and Pending Actions collapsed, active encounter/current phase and Read Aloud/GM Guidance expanded, chat body and artwork open, Roll Details closed. The default width is 620px, with automatic content height within the screen. Adventure opens on Adventure; Encounter opens Active Encounter if active, otherwise Library. Clicking the lower-right resize handle without dragging fits the visible content, preserving width and top-left position; repeated clicks do not move the window. The height is capped by the available screen space. Auto-resize to Content refits the window when changing tabs or expanding or collapsing sections. Opening Sound Settings scrolls the section into view if needed; its event list retains its own scrollbar. Closing any section removes unused window space. Disable it to retain your manually sized window on tab and section changes. Drag the handle to resize horizontally or make either console shorter; longer content scrolls. Vertical expansion stops at the content height or the available screen space, whichever is smaller. Reset turns automatic resizing back on.

**Worked example:** Open GM Tools and expand Sound Settings. The window grows only to the available content/screen height and brings the sound settings into view. Collapse it: the window shrinks without changing its width or top-left position. Drag the lower-right handle upward to make the console shorter; scroll the contents to work in that size. Drag downward and the window cannot exceed its natural content height. Disable Auto-resize to Content to retain your manually chosen height across tab/section changes. Click the handle once to fit explicitly.

The interface examples below use the module renderer with sample data.

**Show Artwork to Players** (image icon) is distinct from Reveal Item to Players (share nodes), Reveal True Identity (eye), Conceal True Identity (crossed eye), Open Journal Entry (book), and Open Item Sheet (external arrow). Click the artwork icon, select one, several or all connected players in the compact recipient selector, then choose Share Artwork (N). The artwork icon switches to Hide Artwork from Players for the previously selected recipients. It opens an image popout, not a revealed item or journal; selection does not change ownership, identities, or chat visibility.

![Display Settings](images/Display_Settings.png)

![Artwork Recipient Selection](images/Artwork_Recipients.png)

## Sound Settings

**Enable Sounds** controls automatic playback globally. Each of the 25 rows also has an enable checkbox. Dark semibold names indicate enabled events; disabled names are gray. All checkboxes are 14 × 14 pixels; the file, audience and volume are retained. Scroll within the event list (approximately ten rows visible); the master switch stays above it. Select a sound using the folder, clear it with ×, choose the audience and set volume. The play button previews locally for the GM even if automatic playback is disabled. Unconfigured sound paths, 0% and None are silent. The five audience options are **Player** (active owner of the affected character; requesting player where applicable), **GM**, **All Players** (excludes GMs), **Everyone**, and **None**. When integrated, the Adventure Console settings are authoritative; standalone consoles use their own settings. Existing custom and intentionally blank assignments are preserved on upgrades. New installations start with Enable Sounds and individual event switches checked, using the included spreadsheet defaults. New categories use the supplied mapping when specified; a blank mapping is silent. **Restore Default Sounds** below the scrollable list restores the displayed events’ default files, audiences, volumes and individual enable checkboxes after confirmation. The master Enable Sounds switch stays unchanged. When integrated, shared defaults also apply to the companion console; its unrelated event settings are unaffected.

Sound cues are serialized on each recipient's client: the next cue starts after the prior sound finishes and a 350 ms gap. Independent actual results may therefore play sequentially. The gap does not substitute for waiting for playback completion.

![Sound Settings](images/v117-sound-settings.png)



### Bundled Sound Collection

The installation includes **Console Sounds** with 326 MP3s and **Consoles Sound Default Settings.xlsx**. In GM Tools → Sound Settings, click the folder icon beside an event to browse the module’s Console Sounds folder (or browse to your own audio). Hover over controls for their purpose. The path can be cleared with ×, previewed locally with ▶, and the audience and volume changed independently. Restore Default Sounds is a text-only button below the scroll list; confirm to replace the displayed event defaults without changing the master switch. Existing custom and deliberately empty paths survive upgrades.

The independent [Console Sounds.zip collection](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/sound-collection-v1.1.0) is available separately; both consoles already include it. The **Encounters Collection** is a separate download.

Committed day advancement plays its specific day cue first, followed by day-caused results; a separately completed manual day plays the advancement cue when actually completed. A compound misfortune plays its cue once; a failed Stationary Discreet test queues its failure before the resulting encounter. Items Revealed plays once for a successful single or bulk discovery reveal, not for identity reveal or inventory receipt. All cues wait for actual prior playback completion plus 350 ms.

### Shared sound events (both consoles)

The first three rows in each console are day advancement cues. The remaining shared events follow console-specific gameplay events, in the order shown.

| Event | Default Audience | Trigger |
|---|---|---|
| Travel Day Advanced | GM | Travel day successfully committed |
| Search Day Advanced | GM | Search day successfully committed |
| Downtime Day Advanced | GM | Downtime day successfully committed |
| Find Discovered | GM | Ordinary find generation action (once, regardless of quantity) |
| Rare Treasure Discovered | GM | Rare find generation action (once, instead of ordinary when mixed); hidden details remain private |
| Items Revealed | All Players | Successful single or bulk discovery sharing |
| Identification Requested | GM | New approval-required identification request |
| Identification — Success | Player | New successful actual test, including another attempt on the same item |
| Identification — Failure | Player | New failed actual test |
| Identity Reveal | Player | True identity actually revealed |
| Item Claim Requested | GM | New approval-required claim |
| Item Claim Denied | Player | Explicit GM denial of a pending claim, only the requesting owner by default; not withdrawal, approval, cancellation or automatic closure |
| Item Received | Player | Ordinary item successfully added to the recipient’s character |
| Rare Treasure Received | Player | Visible rare treasure successfully added to the recipient’s character, instead of ordinary receipt |
| Currency Received | Player | Successful currency award, once per affected owner per distribution batch |
| Currency Removed | Player | Successfully deducted or retrieved currency, once per affected owner per removal batch |
| Pending Action Reminder | Player | Actual private reminder |

Only the committed day's type plays, never all three. A cancelled or blocked advancement, counter correction, standalone roll, pending day, or rerender is silent. When integrated, Adventure Console is the day authority; Encounter Console only delegates and does not produce a duplicate sound. Standalone Encounter Console advances downtime only; the other day settings synchronize when integrated. Related result sounds use the existing serialized queue. New events use the spreadsheet default when specified; existing settings are preserved.

### Encounter Console sound events

| Event | Default Audience | Trigger |
|---|---|---|
| Encounter Started | GM | Initial activation only |
| Encounter Phase Changed | GM | Actual subsequent forward, backward or non-linear phase change |
| Encounter Event Triggered | GM | Actual newly triggered event |
| Encounter Objective Completed | GM | Objective newly completed; not unchecking |
| Encounter Suspended | GM | Actual suspension |
| Encounter Resumed | GM | Actual resume, no start/phase cue |
| Encounter Completed | GM | Actual completion |
| Encounter Abandoned | GM | Actual abandonment instead of completion |

**Walkthrough:** activate an encounter, enter the next phase, complete an objective, trigger an event, suspend and resume. Each committed change produces its configured cue. Initial activation does not produce Phase Changed, resuming does not repeat Started or Phase Changed, and previewing the phase is silent. Return to an earlier phase to hear Phase Changed again. A tracker that triggers an event uses only Event Triggered.

If no sound plays, preview the configured file and check Foundry's Interface volume and mute settings. An unavailable file produces a warning. The module includes the Sound Collection in Console Sounds. The GM should test actual recipient audio and artwork popouts in a live multi-client Foundry world.


## Current roster and sound workflow

See [Party, discoveries and item ownership](Party-Discovery-and-Ownership.md) for exact exclusion settings, standalone roster editing, token/actor mapping, receipt and discovery sounds.


## Reset Encounter Console

In Reset and Maintenance, **Reset Encounter Console** clears all active, suspended, completed and abandoned runs, phase progress, objectives, events, counters, active/archived history and eligibility restrictions. All installed encounters become Available. Export history before confirming if you want an archive. There is no Undo for this operation.

Installed and custom definitions and documents, party roster, exact-name exclusions, settings, audio, integration, chat and awards are preserved. The standalone expedition day returns to 1; linked time remains under Adventure Console authority and is never reset by this action. Use Reset Eligibility instead to change the availability of an individual resolved encounter.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.

**Help and Documentation** displays the installed module version on the right, even when collapsed. Each question mark opens its relevant manual chapter.

## Encounter Theme Icons

Combat — swords; Exploration — compass; Investigation — magnifying glass; Puzzles — puzzle piece; Mystical — sparkling wand; Stealth — footprints; Hazards — warning triangle; Corruption — skull; Negotiation — handshake; Social — speech bubbles; Moral Dilemma — scales; Survival — campground; Ecological Horror — tree. Legacy Pursuit uses a running figure. Hover over each icon for its full theme name.

**Receipt sound troubleshooting:** Check that Enable Sounds and the applicable event are enabled, a playable file and nonzero volume are selected, and the audience is Player. An unrevealed rare item uses Item Received; a revealed rare item uses Rare Treasure Received. The player must be connected, own the recipient character, have clicked into Foundry to unlock audio, and have audible interface volume. The receipt sound plays automatically; the player need not click the card. GM-only preview tests the file on the GM’s client, not delivery to the player.

**Worked example:** Generate three artifacts in one action: three result cards, one Rare Treasure Discovered cue. Generate another artifact separately: another cue. In Adventure Console, if Special Terrain triggers Vengeful Terrain, the combined card contains both rolls and only the Vengeful Terrain cue plays. The new Adventure-only setting follows Special Terrain; its default is `vengeful-terrain-encountered-3.mp3`. The Encounter Console continues to show its own 25 supported settings.
