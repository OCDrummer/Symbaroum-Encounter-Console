# Symbaroum Encounter Console

Standalone GM-only Foundry VTT v13 extended encounter manager for Symbaroum 1e. Optional Adventure Console integration; no live AI dependency, accounts or API keys.

**0.2.1 development alpha** — Compact phase-aware interface, native Symbaroum document import, illustrated sample actors/items, structured journals, portable SEEF 1.1 ZIPs and independent duplication. Source, automated tests and sample schema validation are published; a live Foundry world has not been exercised by CI. Back up your world and test before use.

**Compatibility declaration:** Foundry v13 verified per the owner’s successful live test of the preceding alpha. This metadata-only patch does not certify every new 0.2.x workflow; test the current release in-world.

## Installation

In Foundry Setup → Add-on Modules → Install Module paste:

`https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/download/v0.2.1/module.json`

Enable in a Symbaroum 1e v13 test world. Drag **Toggle Encounter Console** to the hotbar. The three bundled original encounters install their documents on first GM startup. For existing worlds use **GM Tools → Reset and Maintenance → Install / Repair Content**. Old journal pages are preserved during migration.

## Documentation

- [Wiki home](docs/wiki/Home.md)
- [Installation and Upgrade](docs/wiki/Installation.md)
- [User Guide](docs/wiki/User-Guide.md)
- [Creation Guide](docs/wiki/Creator-Guide.md)
- [Standard Extended Encounter Format (SEEF)](docs/wiki/Standard-Encounter-Format.md)
- [Events and Mechanics](docs/wiki/Events-and-Mechanics.md)
- [Adventure Console Integration](docs/wiki/Integration.md)
- [Testing and Limitations](docs/wiki/Testing-and-Limitations.md)
- [Creation Brief](docs/CREATION-BRIEF.md)
- [JSON Schema](schema/encounter.schema.json)

The release includes a wiki-ready ZIP and creation kit. Native wiki publication is attempted separately; repository docs remain authoritative.

## Development

`npm test` runs pure Node tests and `node --check scripts/*.mjs` checks syntax. CI validates samples against the machine-readable schema, builds the ZIP and publishes a versioned prerelease. No proprietary official content or copied artwork is included. Samples and original generated portraits are AI-assisted homebrew. The native adapter targets the publicly documented Symbaroum system template (github.com/pwatson100/symbaroum, template.json); actual derived values, sheet actions and compatibility require in-world testing.

No third-party license grant is asserted without the repository owner's selection.
