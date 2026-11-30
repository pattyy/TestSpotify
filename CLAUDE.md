# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

This repo holds Spotify-specific Playwright tests, page objects, fixtures and utilities. Tests run against the live Spotify web app (`https://open.spotify.com/` and `https://accounts.spotify.com`), so results can change with the site.

## Tech Stack
- Framework: Playwright Test with the Page Object model
- Language: TypeScript
- Browsers: `chromium`, `firefox`, `webkit` (see `playwright.config.ts`)

## Folder Structure
All tests live inside the `tests` folder:
- `tests/pages/` – page object classes (`[Name]Page.ts`), all extending `BasePage.ts`
- `tests/fixtures/` – `pages.ts` exposes page objects as fixtures (for example `searchPage`)
- `tests/utils/` – helpers, including `authFile.ts` for the saved login session
- `tests/tests/` – spec files, grouped by feature:
  - `tests/tests/NoAuth/` – tests that run unauthenticated
  - `tests/tests/AuthTests/` – tests that need a logged-in session
- `tests/seed.spec.ts` – seed used by the Playwright test generator
- `tests/plans/` – test plans (scenario IDs such as `NA-01`)
- `reports/` – generated QA reports (ignored by git)
- `agents/qa-orchestrator.agent.md` – the QA workflow orchestrator
- `.github/agents/` – Playwright planner, generator and healer agent definitions. Treat these as the source of truth and do not edit them.

## Response Instructions
- Explain changes made and why.
- Generate production-ready code, not placeholders or TODOs, unless explicitly asked for a stub.
- Add error handling for real failure points (network/API calls, auth/search flows), not for cases that can't happen.

## Commands
- `npm test` – full suite, all projects
- `npm run test:e2e` – UI specs, `chromium` project only
- `npm run test:api` – specs in `tests/api` (folder not created yet)
- `npm run test:smoke` – specs tagged `@smoke` (no tags yet)
- `npm run test:clean` – delete `test-results/`, `playwright-report/`, `blob-report/`
- `npm run test:report` – clean, run `chromium` with trace, video and screenshot on for every test, then open the HTML report
- `npm run auth:capture` – open a browser to log in and save the session to `playwright/.auth/user.json`

## Testing Conventions

### File locations
- UI specs -> `tests/tests/**/*.spec.ts`
- API specs -> `tests/api/*.spec.ts`
- Page objects -> `tests/pages/[Name]Page.ts`
- Plans -> `tests/plans/*.md`

### Authentication
- The shared default session is loaded from `playwright/.auth/user.json` when that file exists (`tests/utils/authFile.ts`). Create it with `npm run auth:capture`.
- Specs that must run unauthenticated set `test.use({ storageState: { cookies: [], origins: [] } })` at the top of the file. The NoAuth specs and `tests/tests/login.spec.ts` already do this.
- Credentials for the login flow come from `.env`: `SPOTIFY_EMAIL` and `SPOTIFY_PASSWORD`. Never print or log them.

### Page Object Model rules
- All page objects extend `BasePage` (`tests/pages/BasePage.ts`)
- Locators are `readonly` properties initialized in the constructor
- Methods are `async` and perform one action each
- **No `expect()` calls inside page objects** – assertions belong in spec files only

### Spec file rules
- Use `test.describe` by feature, and `test.step('Given …')`, `When …`, `Then …` so the HTML report reads as scenarios.
- Reference the plan scenario ID in each test title or comment, for example `// Plan: NA-04`.
- `waitForTimeout` is banned – use locator auto-waiting or `waitFor({ state: 'visible' })`
- `waitForSelector(string)` is deprecated – use `locator.waitFor()`

### Review runs and reports
- `npm run test:report` sets `PW_REPORT_ALL=1`. `playwright.config.ts` reads it to turn on trace, video and screenshot for every test. Normal runs record traces on first retry only.
- Each QA cycle produces a plan in `tests/plans/` and a report in `reports/`. Both must match the specs they describe.
