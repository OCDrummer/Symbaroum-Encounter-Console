# Events, phases and mechanics

Foundry is the authoritative combat tracker. Link a specific combat to the run;
round updates invoke threshold evaluation. Do not advance combat rounds twice.
Manual minutes advance only the encounter clock, not expedition days.
Day events are identified by unique stable IDs and processed once.

Example: Stillroot activity at 3 triggers Palehart, at 4 triggers husks.
The "Expose seed" event requires all three root node objectives. Counter and
objective changes cause evaluation; each event has a one-time receipt. Triggered
events cannot be rearmed accidentally. Postpone or Prevent an event before it
fires; restore Pending if appropriate. The GM resolves damage, corruption and
actor deployment manually. No arbitrary generated effects are executed.

Phase statuses: Pending, Current, Completed, Incomplete, Skipped, Abandoned.
Opening a phase has no effect; Enter Phase is an explicit transition. A phase
trigger can fire on entry, but merely expanding its contents is safe.
Suspended runs preserve state; day triggers configured suspended/always may fire
during expedition day advancement. Local clock and combat timers freeze.
Completed and abandoned runs never process additional events.

Limitations: single-shot event triggers; automatic recurring events, exact
hour/day reconciliation, per-timer pause and complex branching are planned.
