# Installation and first use

In Foundry Setup > Add-on Modules > Install Module, use the [alpha manifest](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/download/v0.1.0/module.json). Alternatively follow the manual installation below.

1. Extract the development ZIP into the Foundry Data/modules directory. The directory
   must be named symbaroum-encounter-console and contain module.json at its root.
2. Start Foundry v13, open a disposable Symbaroum 1e world, and enable the module.
3. Locate the Toggle Encounter Console macro and drag it to the hotbar.
4. Open Library. Three sample encounter definitions appear on initial GM setup.
5. Select one and read its preview. Sample actors and items are text stat blocks,
   not verified native Symbaroum actor/item records. Create or link actual records
   as needed. Journals and tables are created when the encounter is started.
6. Keep a world backup before installing a new development version.

Use GM Tools > Install / Repair Samples to restore missing definitions. Existing
definitions are not overwritten. Closing the console does not suspend an encounter.
