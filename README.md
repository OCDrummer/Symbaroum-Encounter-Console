# Symbaroum Encounter Console

Standalone GM-only Foundry VTT v13 extended encounter manager for Symbaroum 1e. Optional Adventure Console integration; no live AI dependency, accounts or API keys.

**0.2.3 development alpha** — Compact phase-aware interface, native Symbaroum document import, illustrated sample actors/items, structured journals, portable SEEF 1.1 ZIPs and independent duplication. Source, automated tests and sample schema validation are published; a live Foundry world has not been exercised by CI. Back up your world and test before use.

**Compatibility declaration:** Foundry v13 verified per the owner’s successful live test of the preceding alpha. The 0.2.3 release corrects a Foundry v13 document-type registry compatibility error reported in the live world.

## Installation

In Foundry Setup → Add-on Modules → Install Module paste:

`https://raw.githubusercontent.com/OCDrummer/Symbaroum-Encounter-Console/main/module.json`

Enable in a Symbaroum 1e v13 test world. Drag **Toggle Encounter Console** to the hotbar. The three bundled original encounters install their documents on first GM startup. For existing worlds use **GM Tools → Reset and Maintenance → Install / Repair Content**. Old journal pages are preserved during migration.

## Documentation

The [illustrated GM Handbook](docs/wiki/Home.md) now includes tab-by-tab instructions, 10 interface examples, a session walkthrough, and worked examples for importing, running encounters, and resolving installer warnings.


- [Wiki home](docs/wiki/Home.md)
- [Installation and Upgrade](docs/wiki/Installation.md)
- [User Guide](docs/wiki/User-Guide.md)
- [Library](docs/wiki/Library.md)
- [Active Encounter](docs/wiki/Active-Encounter.md)
- [Encounter Editor](docs/wiki/Encounter-Editor.md)
- [History](docs/wiki/History.md)
- [GM Tools](docs/wiki/GM-Tools.md)
- [Foundry Documents](docs/wiki/Foundry-Documents.md)
- [Creation Guide](docs/wiki/Creator-Guide.md)
- [Standard Extended Encounter Format (SEEF)](docs/wiki/Standard-Encounter-Format.md)
- [Events and Mechanics](docs/wiki/Events-and-Mechanics.md)
- [Adventure Console Integration](docs/wiki/Integration.md)
- [Testing and Limitations](docs/wiki/Testing-and-Limitations.md)
- [Creation Brief](docs/CREATION-BRIEF.md)
- [JSON Schema](schema/encounter.schema.json)

The release includes a wiki-ready ZIP and creation kit. Native wiki publication is attempted separately; repository docs remain authoritative.
