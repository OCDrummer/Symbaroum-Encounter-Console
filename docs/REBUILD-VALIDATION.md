# Rebuild validation and deployment

Version 1.1.7.

- PASS: local automated regression suite (72 tests including 43 encounter packages, integration, recovery and permissions).
- The release workflow regenerates the illustrated handbook, checks all automated tests and package integrity, and verifies the latest release asset bytes and Wiki synchronization.
- Screenshots are captured from real module renderers with mocked Foundry documents, not a live Foundry campaign. Local Chromium could not launch; browser capture is performed in release CI.
- NOT RUN locally: live Foundry V13 GM/player multi-client checks, including audio playback and owner targeting, legacy item valuation, card permissions and death confirmation. The module owner requested a build for testing in Foundry; use a backup and disposable world before updating a campaign.
