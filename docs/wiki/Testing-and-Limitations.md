# Testing and limitations — development alpha 0.1

Local validation covers the module source syntax, JSON schema and sample
definitions; Node tests cover skip/resume, threshold receipts, objective triggers,
day deduplication, reset and validation. Foundry itself has not been launched.

Before using a live world, verify:
- Module enables, macro toggles, window layout and closing/reopening.
- Multiple GMs do not overwrite state or process duplicate events.
- Actor, item, journal, roll table and scene document schemas match installed
  system; actors and item powers currently provided as reference stat blocks.
- Test drag/drop permissions, GM-only content and chat.
- Test linked combat rounds including reset, rewind and combat removal.
- Test import failures, duplicate IDs, and document cleanup in a backup world.
- Test persistence across restart and updates.

Not implemented: artwork files/maps, verified native actor/item samples and powers,
ZIP/asset import/export, compendium pack publishing, complete GUI editing, persistent
window preferences, automatic event replay reconciliation, multi-GM transactional
locking, native Adventure Console launcher, reverse launcher, advanced timers,
content version migration, fully portable exports, automated character effects.
The engine elects a primary GM for hooks, but this is not atomic distributed locking.
JSON imports with native document data require GM review.

Campaign state is stored in a GM-only world JournalEntry named "Encounter Console —
Private State (do not share)". Never grant players ownership or observer access
to that document. Back up before deleting, editing or repairing the world.
