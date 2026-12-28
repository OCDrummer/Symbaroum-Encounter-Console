# GM Tools — Configure the encounter console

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

- **Install / Repair Content** installs missing managed documents and repairs supported legacy data in place. Back up first.
- **Validate Library** checks definitions and referenced documents; review warnings before running an encounter.
- **Reset Eligibility**: choose an encounter, then confirm to make it eligible again. A long encounter title fits the available dropdown space; hover for its full name. This does not erase history or edit awarded items.
- **User Manual** installs or updates the GM handbook in the console's Journal folder.
- **Creation Kit** opens the creation instructions and schemas.
- Archive, export and delete encounter history from the **History** tab, not GM Tools.

## Chat card presentation

Use the arrows directly on each chat card. The console remembers individual cards and the latest expansion default per card type and section. No separate Card Management menu is required. Private GM roll placeholders stay hidden from players; ordinary player rolls are unaffected.
