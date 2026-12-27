# Optional Adventure Console integration

No dependency is declared. Encounter Console owns encounter state only. The
Adventure Console must eventually expose a single show-launch setting and
a button immediately to the left of GM Tools. This repository does NOT modify
Adventure Console or promise its current versions expose the planned API.

## Proposed API 1
Adventure Console can open the module with:
```js
game.modules.get("symbaroum-encounter-console")?.api?.open()
```
The public API also provides toggle(), getContext(), receiveContext(context),
and receiveDay(event). A compatible integration may emit:
```js
Hooks.callAll("symbaroumAdventureConsoleContext", {
  region:"Wild Davokar", habitat:"Forest", day:5, party:["actorId"]
});
Hooks.callAll("symbaroumAdventureConsoleDay", {id:"stable-unique-day-event",day:6});
```
Only explicitly enabled synchronization options are acted on by the elected
active GM. Context is read-only with respect to Adventure Console. Existing
run context is snapshotted; changes cannot rewrite it. No polling is used.
Stable day IDs must be unique even after resetting displayed day count.
Missed-event reconciliation requires a durable Adventure Console event feed,
not included in this release. The optional reverse launcher appears immediately before GM Tools only when the installed Adventure Console exposes a compatible api.open or api.launch function (Adventure Console 1.1.26 publicly exposes launch). No phantom button is shown.

## 1.0.0 Status
The integration remains optional and API-based. This release does not edit Adventure Console or add its launcher. Existing hooks must be provided by a compatible release of Adventure Console; test before relying on synchronization.

Manual Advance Day stays available until a compatible integration declares API version 1 (via api.encounterConsoleIntegrationVersion) or provides a valid day or context event in this world session.
