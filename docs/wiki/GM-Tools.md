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

Click **Manage Party in Adventure Console** to open the source Party Roster. Remove a character there; Encounter Console reflects the updated saved list without re-adding a pseudo-actor called Party. Existing encounter participants are not retroactively changed. If synchronization fails, the roster shows **Out of Sync**; check the integration and reopen the console.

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

## Sound Settings

Each console has a compact Sound Settings section in GM Tools. Select an audio file with the folder icon, clear it with ×, choose the audience, adjust the volume, and use the play icon to preview locally. No file means no sound; **None** or 0% volume also silences the event. **Player** means the active owner of the affected character (requesting owner for identification), **GM** means active GMs, and **All Players** excludes GMs. For party-wide events choose All Players or GM; Player has no target if there is no affected character. All Players may announce otherwise private event timing; select Player or GM for private discoveries.

Events: Identity Reveal, Item Received, Encounter Discovered (Adventure), Encounter Started (Encounter), Corruption Threshold Reached (Adventure), Abomination Warning (Adventure), Death Test — First Failure, Second Failure, Character Death and Recovery (Adventure), Encounter Completed (Encounter), and Rare Treasure Discovered. A death test that leaves the character still dying without an additional failure does not play a success/failure cue. Concealed curiosities never signal a rare identity. The console does not replay cues for previously saved cards or resumed encounters. Sounds play in order with a 350 ms gap after each ends, including GM-only previews. When Adventure Console is active, both consoles read the same sound preferences.

Death Test sound settings now have independent First Failure, Second Failure, Character Death and Recovery events. Character Death defaults to Everyone (both players and GMs); the GM still confirms death on the original card, without replaying the sound.


![Sound Settings: select a file, target an audience, set volume and test locally.](images/v117-sound-settings.png)

**Example:** choose a short chime for Identity Reveal, set Player and 45%, then use the play button to preview. Choose a different cue for Item Received. Leave all other rows blank until you want them.


**If a sound does not play:** verify Foundry’s Interface audio slider and global mute, and click the row’s play button to test the selected file locally. An unavailable or unsupported file produces a warning identifying that file. This preview does not need an identification or other gameplay event, and does not affect other clients. The V13 sound playback hotfix preserves previously selected files, volume and audience settings.

---

[← Previous: History](History.md) · [Next: Currency →](Currency.md)

- [Currency](Currency.md)
- [Content Maintenance](Content-Maintenance.md)
