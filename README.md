# EraVella Daylight

**What fits in the next 30 minutes?** Daylight turns public GitHub issues and personal tasks into one focus plan. Switch between English and Mexican Spanish at any point. A deterministic planner runs in the browser without model calls.

[Watch the 28-second walkthrough](EraVella-Daylight.mp4) · [Downloadable demo](docs/index.html)

## Try it in a browser

Download and open `docs/index.html`. It includes a saved public issue from [superfly/sprites-docs](https://github.com/superfly/sprites-docs/issues/226) retrieved through the Sprite on December 29, 2026. It makes no API calls. GitHub Pages can serve the docs folder directly.

1. Remove the examples, choose 30 minutes and import issue #226.
2. Add “Llamar a Ana hoy 15 min” and “Review slides 20 min”.
3. The call and the issue fit. Tap ES and change the budget to 45 minutes. Now the call and the slides make the fullest plan.
4. Check off the call and select Guardar plan. The text export includes links. GitHub stays unchanged.

## How planning works

Daylight recognizes urgency in task titles and issue labels, including “hoy” and “today”. It uses the first duration in minutes (1–999) and otherwise allows 15 minutes. A dynamic programming algorithm maximizes priority task count, then filled minutes, then total tasks. The time selector is the time available from now. Adjust it as time passes. Estimates are planning blocks, not promises of completion.

Typed titles retain their language. Tasks and completion state stay in the tab and disappear on refresh. Only the user initiates a download or opens an issue link.

## Run locally

Use Node 22 or later. No dependencies are required.

    node build.js
    node test.js
    node server.js

Visit http://localhost:8080. Without PUBLIC_REPO the service uses local tasks. Run node build.js after editing template.html or planner.js. The same command rebuilds docs/index.html with a fixed public sample and network requests disabled.

## Run with a Sprites 2 connector

The Hack-mas build ran on a Fly.io Sprite using a Custom API connector to https://api.github.com. The service fetches repository metadata and up to 30 open entries at startup, skips pull requests, and keeps up to 12 issues in memory. Visitors choose specific issues or import the remaining set. Restart the service to refresh. A failed gateway check prevents connected startup.

Configure Bearer authorization in the Fly dashboard with a fine-grained public read-only GitHub token. Limit the connector to the target Sprite. Never commit a token. Confirm the connector is connected and points at api.github.com using `sprite-env connectors find api.github.com`. Check current Fly pricing and credit availability before provisioning compute.

From the project directory inside a Sprite, register and verify the service.

    export DAYLIGHT_CONNECTOR=api.github.com
    export PUBLIC_REPO=superfly/sprites-docs
    sprite-env service register http --port 8080 --protocol http -- env DAYLIGHT_CONNECTOR="$DAYLIGHT_CONNECTOR" PUBLIC_REPO="$PUBLIC_REPO" node "$PWD/server.js"
    node verify.js "$PUBLIC_REPO"

The verifier compares a fresh gateway read against the served tasks and initial one-hour plan. An empty, unavailable or changed snapshot fails verification. The server restricts imports to a configured public repository, refuses redirects and serves only / and /issues.json. Keep the live service private when sharing the static demo.

[Fly Sprites connectors](https://docs.fly.io/sprites/sprites-2/connectors) · [Hack-mas](https://fly.io/hackmas/)
