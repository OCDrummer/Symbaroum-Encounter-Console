# Installation and Upgrade

1. Back up your Foundry world. Test in a disposable Symbaroum 1e world first.
2. Setup → Add-on Modules → Install Module: paste https://raw.githubusercontent.com/OCDrummer/Symbaroum-Encounter-Console/main/module.json . Existing installations can use Update All. The stable main-branch manifest tracks current releases; earlier version-pinned manifest URLs are redirected by replacing only their manifest assets. Historical ZIPs are unchanged. If Foundry caches the old manifest, paste the stable manifest URL again in Install Module; do not remove world data.
3. Enable the module; reload as GM. Drag **Toggle Encounter Console** from Macros to the hotbar.
4. Open Library and select a sample. Native actors, items, journals and tables are installed at GM startup, rather than waiting for play.
5. If content is missing, open GM Tools → Reset and Maintenance → Install / Repair Content. Check the library audit and notifications. This uses stable encounter/document IDs, not just names. Missing documents are recreated if the definition provides data. Existing documents are not overwritten.

## Folder Structure

Under each applicable Foundry document directory (Actors, Items, Journals, Roll Tables, Scenes), look for **Symbaroum Encounter Console / Encounter Title**. Folders are created only when a document of that type is made. The private state journal must retain GM-only permissions. Existing earlier-version documents linked by their recorded UUID can be reused; a previous unstructured sample GM journal receives new phase pages without deleting the old page.

## Test migration

An in-progress run retains its phase, objectives, event statuses and notes. Missing sample document associations are filled where possible. Existing 1.0 JSON is readable. Check the actor sheets and journal in-world; older edits may need manual inspection. Before upgrading any production world, test a copy.

## Installer Warning in 0.2.2

If Foundry displayed amber warnings saying **game.system.documentTypes…includes is not a function**, update to 0.2.3. The installer now accepts the V13 object-based registry. Load the world as GM, then use Install / Repair Content. Existing sample definitions and progress remain. Blue Token Variant Art caching messages belong to another module and are unrelated.

![Maintenance controls](images/10-gm-tools.webp)
