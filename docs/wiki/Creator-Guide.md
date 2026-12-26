# Creator Guide

1. Copy docs/CREATION-BRIEF.md and fill out the fields you know.
2. Supply the brief, schema and SEEF reference with one or more sample encounters
   to an external human author or AI engine of your choice. No provider is required.
3. Ask for valid JSON, not executable code. Include phase summaries, separate
   player narration, GM guidance, complete NPC stats, rewards and events.
4. Request real artwork separately where appropriate. Verify rights. Upload
   assets to Foundry and replace image references with actual relative paths.
5. Validate the definition with a Draft 2020-12 JSON Schema validator. In Console,
   import JSON and select Validate & Preview. Copy errors to the author to correct.
6. Verify all native references, and review actual game rules, statistics and
   homebrew content. Accept only when satisfied.

Examples: bridge (investigation and moral choice), stillroot (combat and counter
triggers), caravan (social and elapsed time). Begin with these as patterns,
not as a claim of official mechanics. A human creator can edit and import JSON
without ever using AI. Duplicate an existing definition for customization, using
a new ID. The alpha editor is JSON-oriented; a full visual authoring interface is
not included. For sharing across worlds, use portable native data where verified,
and distribute authorized assets separately.
