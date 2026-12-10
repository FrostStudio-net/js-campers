# JS Campers × Rekstra v0.7.13 — Shared rental-season calendar

## Scope
This is an **incremental patch** against the uploaded `js-campers-v2` snapshot. It changes only the homepage/booking calendar and public catalog adapter. It does not change Rekstra SQL, API authentication, checkout, prices or production deployment.

- In live booking mode, the homepage quote bar and `/book` read one tenant-specific rental season from Rekstra's **existing public catalog** API.
- Date grids, selection checks, and URLs use the live season. The old April 15–October 15 boundaries remain **demo-only**.
- Missing, malformed, or unreachable catalog responses don't silently fall back to demo dates. The calendar is disabled while the live catalog is loading or unavailable.
- Year-round tenants allow December dates subject to the normal calendar window; annual seasons disable outside dates.
- Existing embedded and manual booking workflows are preserved. The back end still validates and prices each request.
- In the calendar footer, the actual annual season appears (or “Year-round rentals”).

## Install
From `~/Desktop/js-campers-v2`, back up any uncommitted changes first (`git diff > ~/Desktop/js-campers-pre-v0713.diff`; copy important untracked files separately). Then:

```sh
cd ~/Desktop/js-campers-v2
unzip -o ~/Downloads/js-campers-v0713-season-calendar.zip
npm run build
node --test tests/rekstra-public.node.test.mjs tests/season-calendar.node.test.mjs
```

## Test with local staging
1. Start Docker Desktop.
2. In **another Terminal**, run `cd ~/Desktop/kavren-rental-os && bash scripts/start-js-campers-staging.sh`.
3. Use the **new** printed Rekstra URL and synthetic owner credentials. Set **Leigutímabil** to `05-01` through `09-30`, and save.
4. Open the printed JS Campers URL (the launcher uses this `js-campers-v2` project) and hard-refresh.
5. On the **homepage**, open the pickup picker: June 15–20, 2027 should work, October 1 / December 15 should be unavailable.
6. Click Get a quote and verify the dates are retained on `/book`, and a Rekstra live quote can be requested.
7. Test invalid season data / API downtime: the live date picker must show a loading/error message, **not** revert to April 15–October 15.
8. Stop staging with Ctrl+C. Nothing deploys automatically.

## Important limitations
- This implements **annual company seasons**, not per-vehicle blackout days or dynamic per-date inventory. Quotes and server validation remain authoritative.
- The calendar continues to have the existing **same-year** pickup/return rule and three-calendar-year navigation window.
- Season changes are picked up on a new page load. The site does not poll the API while a customer is already on the page.
- The separately hosted JS Campers site requires an HTTPS Rekstra public API endpoint and the production website origin must be allowed in Rekstra; local `127.0.0.1` ports are **not** usable from Vercel production.
- No code or migration is deployed to hosted Supabase or Vercel by this ZIP.

## Verification completed here
- 12 focused Node tests passed (public adapter + seasonal calendar contract).
- TypeScript/TSX syntax transpilation passed for changed source files.
- **Full `npm run build` was not run here** because installed React/Vite project dependencies were unavailable in this environment. Run it on your Mac before any commit or deployment.
