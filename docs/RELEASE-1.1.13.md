# Encounter Console 1.1.13 — release verification

| Check | Result | Evidence |
|---|---|---|
| JavaScript syntax and automated Node regression suite | PASS | Node syntax checks; engine, content, recovery, roster, integration, rendered HTML and valuation suites. |
| Linked roster and exclusions | PASS (automated) | Order-independent membership and status comparison, case-normalized exclusions, separate linked exclusion section and header/day controls. |
| Collection structure and portable packages | PASS | 43 unique complete encounter definitions, 43 portable ZIPs, schema validation, asset references, 47 actors, workbook's 15 worksheets, 134 embedded illustrations and exact SEEF payloads verified. |
| Item appraisal audit | PASS (data inspection) | 43 magical rewards have separate, paired true appraisal formulas (1d100+100 for mystical treasures, 1d1000+1000 for artifacts); one mundane clue has no sale value. All 43 associations carry independent mundane and revealed prices. Source templates normalize to blank Cost, owned copies realize price. |
| Actor compatibility | PASS (data inspection) | Drimak's mining pick now uses heavy reference and 1d10 base damage; existing role-appropriate encounter actor rules and powers retained. Original rewards checked against encounter context. Full live system/third-party automation compatibility not asserted. |
| Sound privacy and preference namespaces | PASS (automated) | Linked vs standalone routing, queued playback, concealed discovery/receipt privacy, separate ordinary/rare events. |
| Browser screenshot capture | NOT RUN locally | Local Chromium binary unavailable; release CI installs Chromium before illustrated handbook generation. |
| Live Foundry VTT v13 end-to-end testing | NOT RUN | Licensed application and user's world are unavailable. Validate linked exclusion editing, phase tooltips, journal links, receipt/valuation, audio, and existing-world updates in a backed-up test world. |

User explicitly authorized regular public releases after automated verification, with the live-world testing limitation documented. GitHub Actions assembles and tests the collection, generates documentation, validates archive/manifest, and verifies the public regular release and wiki.

## GM smoke checklist

1. Standalone: type or drop a world Actor or scene Token into the roster search textbox. Try duplicate and exclusion entry/removal, then automatic roster selection.
2. Link to Adventure Console. Verify header icon, hidden independent Advance Day, party synchronization and shared exclusion edits; unlink and verify retained local roster.
3. Activate The Barge of Reed Names. Hover phase icons; click book icon on the GM chat card. Verify players cannot access the GM journal.
4. Inspect Reed Mat of the Home Mooring. World source has paired true pricing rolls in its description and blank Cost; a revealed acquisition has a realized Cost independent of the mundane form. Review eligible content updates before overwriting a prior collection; active/suspended and GM-edited documents remain protected.
5. Verify ordinary and special discovery sounds, GM-only hidden rarity, and receipt sounds in live GM/player clients.
