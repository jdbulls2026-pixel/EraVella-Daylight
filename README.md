# EraVella Daylight

A bilingual personal planning agent for Hack-mas 2026. It uses deterministic rules, with no model fees or third-party scripts. Open index.html directly or run Node 22+.

    node build.js
    node test.js
    node server.js

Visit http://localhost:8080. The generated index.html includes planner.js. Regenerate after changing the planner or template.

## Try it

Remove the examples. Add “Enviar el contrato hoy 20 min”, “Review design 30 min” and “Call Sam 10 min”. Switch to 30 minutes. The urgent contract and call fit. Switch to ES, mark the call complete and export. User-entered titles remain in the original language.

The budget is the time available from now. Adjust it as time passes. Daylight prioritizes urgent titles and issue labels, then shorter tasks, deferring anything that doesn't fit. It uses the first explicit duration in minutes (1–999) or assumes 15. This is a greedy planner, not a calendar or reminder service. Session data disappears on refresh. Exported plans are plain text.

## Live integration checklist

This build has been tested with simulated gateway responses only. The offline demo alone does not qualify for Hack-mas.

1. Confirm the Fly organization has a hard zero out-of-pocket limit covering compute, storage and public traffic. Confirm expiry and judging availability with Fly. Do not add billing, purchase credits or enable overages. If uncertain, stay offline.
2. Use one Sprites 2 instance and the [GitHub connector](https://docs.fly.io/sprites/sprites-2/connectors). Limit access to this Sprite and read-only metadata and issues for one public demo repository. Use fictional issues only. Create the three example tasks as issues there. No secrets belong in this repo.
3. Inside the Sprite, check that `sprite-env connectors find github` reports connected for the correct account. Clone the public code repo, enter its folder and run the build and tests above. Replace OWNER/REPO below with the public issue repository.

    PUBLIC_REPO=OWNER/REPO node server.js

4. Verify “Gateway verified” and a nonzero issue count. Visit /issues.json privately and check that only public demo data appears. Remove examples, import issues, switch languages and repeat the 30-minute test. Stop the foreground process. To register the service from the same directory inside Sprites 2 use

    sprite-env service register http --port 8080 --protocol http -- env PUBLIC_REPO=OWNER/REPO node "$PWD/server.js"

5. Check the service privately. After authorization, make only the demo URL public and verify from a signed-out browser. Capture a new demo showing the import. Remove the Sprite and revoke connector access when finished in line with the confirmed cost window.

The server reads metadata and the first page of 30 open issues once per process start through Fly's internal gateway. It drops pull requests and returns at most 12 issues, with an initial 60-minute ordering. Restart for a fresh snapshot. Public visitors cannot trigger arbitrary API requests. Titles, numbers and labels are public. Personal entries and completion state stay in the tab. Checking a box never closes a GitHub issue. A configured but unavailable gateway stops startup.

[Rules](https://fly.io/hackmas/) · [Submission form](https://docs.google.com/forms/d/e/1FAIpQLSfyfa0GMCBakU0rt54H54aFKYaVroS7R0yL96fNtbItREuRxg/viewform)

## Verify the running service

Inside the Sprite, run `node verify.js OWNER/REPO` with the public issue repository. It compares a fresh read through the GitHub connector with the running service on port 8080. Offline, restricted, empty and stale snapshots fail. If issues changed after startup, restart the service before retrying.

For a custom GitHub API connector named daylight-github, set DAYLIGHT_CONNECTOR=daylight-github on both the service and verify.js. Confirm the discovered gateway points to the intended connector. Configure the GitHub API base URL https://api.github.com and Bearer authentication in Fly. Use a fine-grained token with public read-only access, stored only in Fly's connector settings.
