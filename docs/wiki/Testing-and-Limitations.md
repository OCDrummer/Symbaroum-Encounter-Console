# Testing and Limitations

The release pipeline validates all 43 definitions against SEEF 1.2, tests portable ZIP files and artwork, tests the state engine and renderer, and checks workbook XML, relationships, image count and exact reconstructed JSON. It also checks Adventure Console day reconciliation and roster changes with mocked saved data.

## Recommended Foundry Smoke Test

1. Back up a world and update the module there or in a disposable clone.
2. Open Library: the three bundled encounters should appear; click a title to open its journal.
3. Start one, advance a phase, suspend it, and resume from History.
4. In Editor, duplicate an encounter using the native dialog; inspect copied actor and item sheets and cancel a second duplication.
5. Try a valid individual ZIP and a malformed ZIP in one batch; review per-package status.
6. With Adventure Console 1.1.27 enabled, connect, change region and roster, and complete one day. Check both open and closed window cases.
7. In The Glass Roof, resolve Aftermath and test Find Artifact, then suspend and resume to confirm the one-use limit persists.
8. Open the updated workbook in Excel; compare SEEF contents and artwork against the collection.

Automated checks exercise the implementation but do not substitute for testing a live Foundry VTT world or opening the workbook in desktop Excel. Updated interface illustrations use example state; they are not screenshots from a running Foundry server. GM adjudication remains required for native sheet effects, artifacts, time reversal, corruption and rewards. Existing GM-edited content is not overwritten automatically when a conflict is recognized.

> **1.1.2 — Item Recovery:** See [Item Recovery and Distribution](Item-Recovery-and-Distribution.md). Imported source Items must remain GM-only. A reward is available only after the GM reveals it; each run has an independent recovery record. Live Foundry player-account verification is still required.
