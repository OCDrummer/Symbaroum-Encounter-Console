# Installation and Upgrade

[Home](Home.md) / Installation


**Important — Allow Installation to Complete**

Content installation may take a little time. Keep Foundry VTT open and allow the process to finish without interruption.

**Wait until Foundry displays the installation completion messages before using the console.**

## Foundry core compatibility

Use the same stable manifest for Foundry 13 and 14. Leave an existing v13 world on v13 unless you intend to upgrade the core. For v14, install Symbaroum 6.1.7 or a later compatible system release. Both consoles automatically select the API for the running generation; no integration setting, reset or collection reimport is necessary. V14 is enabled and covered by automated API-contract tests; v13 remains the manifest's verified generation until native v14 runtime verification.

Before moving a campaign to a new core generation, back up all User Data and test with a separate v14 installation and a copied world. For rollback use the original v13 backup, not a world already migrated by v14. After installation, wait for the Foundry completion messages. With both consoles enabled, verify integration, a day advance, a GM-only roll, and a linked condition on a test Actor before using the live campaign.

1. Back up your Foundry world. Test in a disposable Symbaroum 1e world first.
2. Setup → Add-on Modules → Install Module: paste https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest/download/module.json . Existing installations can use Update All. The latest-release manifest tracks published regular releases, not unreleased branch changes. The former main-branch URL remains an upgrade bridge; earlier version-pinned manifest URLs are redirected by replacing only their manifest assets. Historical ZIPs are unchanged. If Foundry caches the old manifest, paste the stable manifest URL again in Install Module; do not remove world data.
3. Enable the module; reload as GM. Drag **Symbaroum Encounter Console** from Macros → Symbaroum Encounter Console to the hotbar.
4. Open Library and select a sample. Native actors, items, journals and tables are installed at GM startup, rather than waiting for play.
5. If content is missing, open GM Tools → Reset and Maintenance → Repair Content. Check the library audit and notifications. This uses stable encounter/document IDs, not just names. Missing documents are recreated if the definition provides data. Existing documents are retained; 1.1.0 retains the earlier migration that adds missing embedded items to owned core actors and upgrades the original unchanged Echo of Debt placeholder. The Private State journal is moved, not recreated.

## Folder Structure

Under each applicable Foundry document directory (Actors, Items, Journals, Roll Tables, Scenes), look for **Symbaroum Encounter Console / Encounter Title**. Folders are created only when a document of that type is made. The private state, item recovery, identification requests and history archive journals live under Symbaroum Encounter Console → Private Records, not an encounter subfolder. It must retain GM-only permissions. Existing earlier-version documents linked by their recorded UUID can be reused; a previous unstructured sample GM journal receives new phase pages without deleting the old page.

## Test migration

An in-progress run retains its phase, objectives, event statuses and notes. Missing sample document associations are filled where possible. Existing 1.0 and 1.1 JSON remain readable. New collection content uses SEEF 1.2. Check the actor sheets and journal in-world; older edits may need manual inspection. Before upgrading any production world, test a copy.

## Installer Warning in 0.2.2

If Foundry displayed amber warnings saying **game.system.documentTypes…includes is not a function**, update to 1.0.0 or later (the fix was introduced in 0.2.3). The installer now accepts the V13 object-based registry. Load the world as GM, then use Repair Content. Existing sample definitions and progress remain. Blue Token Variant Art caching messages belong to another module and are unrelated.

![Maintenance controls](images/v113-gm-tools.png)

## Import the Separate Collection

Download the cumulative collection ZIP, extract it locally, and use **Library → Import → Import Packages** to select one or more files from `packages/`. Do not select the outer collection ZIP in the single-pack importer. Choose **Overwrite All** to install complete revised encounters, including bundled samples; identical packages and active/suspended runs are skipped. Choose Overwrite All and Archive only to retain previous versions; ordinary overwrite may discard customizations. See [Encounters Collection](Encounter-Collection.md).



### Updating from an earlier release candidate

If Foundry lists 1.1.4-rc.1 as current, update to the latest published version from Setup → Add-on Modules → Update. If the old result remains cached, restart Foundry, then open Install Module and paste the current manifest URL shown above. The same module ID is retained, so you do not need to remove your world documents or reset your console data. Back up your world before updating.

The original custom launcher artwork is restored; existing managed launchers are moved to their console folder without changing the macro ID. The private state and recovery journals remain GM-only.

---

[Next: User Guide →](User-Guide.md)
