# Symbaroum Encounter Console

A standalone, GM-only Foundry VTT v13 extended encounter manager for Symbaroum 1e.
Independent of Adventure Console and any AI service. AI-assisted examples are explicitly labeled.

**Status: 0.1.0 development alpha.** Core state engine and sample validation tested
outside Foundry. Live Foundry and Symbaroum document schemas are not yet verified.
Do not deploy into a production world without a backup and a disposable test world.

## Install the alpha

In Foundry Setup > Add-on Modules > Install Module, paste the version-specific
[manifest URL](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/download/v0.1.0/module.json).
Use a disposable test world. This is a prerelease, not a verified production build.

## Install locally

Download the alpha ZIP, extract its contents into
`FoundryData/Data/modules/symbaroum-encounter-console/` so module.json is directly
inside that folder. Restart Foundry if needed to discover the module, enable it in a
test world, and drag **Toggle Encounter Console** from Macros to the hotbar.
The three sample definitions are loaded on first GM startup.

## Documentation

The wiki-ready documentation is in [docs/wiki](docs/wiki/Home.md), including the
[User Guide](docs/wiki/User-Guide.md), [Creator Guide](docs/wiki/Creator-Guide.md),
[SEEF specification](docs/wiki/Standard-Encounter-Format.md), [Integration](docs/wiki/Integration.md),
and [Testing and Limitations](docs/wiki/Testing-and-Limitations.md). Machine-readable
schema: [schema/encounter.schema.json](schema/encounter.schema.json).
[Creation brief](docs/CREATION-BRIEF.md) and three original sample definitions
in [encounters](encounters/) can be supplied to any external author or AI.

## Development

`npm test` runs pure Node tests; no AI connection, API keys or runtime npm packages.
GitHub Actions validates JavaScript and builds a draft package artifact.
No connection to a running Foundry server is included here.

## Content and licensing

Original homebrew samples are AI-assisted. Official setting references are not official product
endorsements. No proprietary artwork or copied official stat blocks are bundled. Review applicable
rights before distributing assets or published references. Source is supplied for the repository owner;
no third-party license grant is asserted without owner's selection.
