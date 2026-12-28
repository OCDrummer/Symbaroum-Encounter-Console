# Rebuild validation and deployment

Version 1.1.6. Validated source: `68f6228628169a482fd412f1c703bc0642d06ccb`.

- PASS: repository automated regression and browser-rendered validation ([run 52408084720](https://github.com/OCDrummer/Symbaroum-Encounter-Console/actions/runs/52408084720)).
- PASS: installable ZIP integrity and illustrated documentation generation; screenshots use mocked Foundry documents, not a live campaign world.
- NOT RUN: live Foundry V13 Symbaroum world installation, upgrade and gameplay tests. The module owner explicitly authorized deployment on December 28, 2026, so that those tests can be performed in Foundry.

Before exercising the new version, back up the world. Check existing card permissions, hotbar artwork, managed folder hierarchy, roster changes, item valuation on separate acquisitions, transfer/retry, identification and distribution. Use the normal latest-release manifest. The release workflow must complete its build and validation before publication.
