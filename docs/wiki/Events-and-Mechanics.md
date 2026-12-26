# Events and Mechanics

The current phase changes what is displayed, not the run's history. Events with a phase association are displayed in Phase Events and unscoped events in Overall Encounter. Labels translate trigger data into readable text. Manual events do not fire just because a phase is selected. Explicit phase-entry triggers can execute on entry. The pure engine evaluates safe threshold actions once, logs them, and whispers GM alerts. Triggered events cannot be rearmed through the status dropdown.

Combat rounds are read from an explicitly linked Foundry combat when a round-based trigger exists. Minute triggers use local +5, +15, +30, +60 controls. Day events can be received from Adventure Console or advanced locally. Suspended days are tracked separately; completed/abandoned runs freeze. The implementation has simple threshold clocks only; recurring timer scheduling, correction/reconciliation and richer per-timer UI are planned.

Example: The Creditor Manifests is manual in Crossing: select Triggered when the party threatens the stone. On a phase jump, Investigation objectives stay recorded. The caravan storm uses a 60-minute threshold; advance local minutes only if the story warrants it. The Stillroot activity counter unlocks challenges through explicitly configured events.

Corruption and toughness effects described in the samples are GM-adjudicated; the engine does not automatically change player character stats. Roll tables use native Foundry v13 text results and roll/draw actions.
