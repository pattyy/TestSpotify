# SampleSpotify — Playwright E2E Tests

End-to-end test suite for Spotify's web app, built with [Playwright](https://playwright.dev/) and TypeScript using the Page Object Model (POM).

## Tech Stack

- **Framework:** Playwright Test
- **Language:** TypeScript
- **Pattern:** Page Object Model

## Folder Structure

```
playwright.config.ts      # Playwright config: projects, storageState, reporter
.env.example              # Template for the required .env variables
tests/
├── pages/                # Page objects (one class per page)
│   ├── BasePage.ts
│   ├── LoginPage.ts
│   ├── HomePage.ts
│   ├── SearchPage.ts
│   ├── PlaylistPage.ts
│   └── ProfileGatePage.ts
├── fixtures/
│   └── pages.ts          # Custom test fixtures that inject page objects
├── utils/
│   └── authFile.ts       # Helpers for the stored auth state
├── tests/                # Spec files, grouped by auth requirement / feature
│   ├── login.spec.ts
│   ├── AuthTests/
│   │   ├── Logout/logout.spec.ts
│   │   └── Playlist/createPlaylist.spec.ts
│   └── NoAuth/
│       └── Search/search.spec.ts
├── seed.spec.ts          # Seed used by the Playwright test generator
└── plans/                # Test plans (scenario IDs such as NA-01)
reports/                  # Generated QA reports (ignored by git)
agents/
└── qa-orchestrator.agent.md  # QA workflow orchestrator
.github/agents/           # Playwright planner, generator and healer agent definitions
```

## Prerequisites

- Node.js 18+
- npm

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Install Playwright browsers:

   ```bash
   npx playwright install
   ```

3. Create a `.env` file in the project root (this file is gitignored and must be created manually — it is not generated automatically) and fill in your own Spotify test credentials, using `.env.example` as a reference for the required variables:

   ```
   SPOTIFY_EMAIL=your-test-account@example.com
   SPOTIFY_PASSWORD=your-password
   ```

   > Never commit real credentials. `.env.example` should only hold placeholder values; `.env` holds your real ones and stays local.

## Authentication

Most specs under `AuthTests/` reuse a saved, logged-in browser session instead of logging in through the UI every run.

Capture the session once:

```bash
npm run auth:capture
```

This opens a real browser against `https://accounts.spotify.com/login`, lets you log in manually, and saves the resulting storage state to `playwright/.auth/user.json`. `playwright.config.ts` automatically picks it up via `storageState` if the file exists; otherwise tests run unauthenticated.

Specs that must run logged out (for example everything under `NoAuth/`) opt out of the shared session at the top of the file:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

Re-run `auth:capture` whenever the session expires.

## Running Tests

Run the full suite (all browsers: Chromium, Firefox, WebKit):

```bash
npm test
```

Run a single file:

```bash
npx playwright test tests/tests/login.spec.ts
```

Run against one browser project:

```bash
npx playwright test --project=chromium
```

Step through a test with the Playwright Inspector:

```bash
npx playwright test --debug
```

Shortcut scripts (defined in `package.json`):

| Script | What it does |
|---|---|
| `npm run test:e2e` | UI specs on the `chromium` project only |
| `npm run test:api` | Specs in `tests/api/` (folder not created yet) |
| `npm run test:smoke` | Specs tagged `@smoke` (no tags yet) |
| `npm run test:clean` | Deletes `test-results/`, `playwright-report/`, `blob-report/` |
| `npm run test:report` | Cleans, runs `chromium` with trace, video and screenshot recorded for every test, then opens the HTML report |

View the HTML report after a run:

```bash
npx playwright show-report
```

## Test Plans and Reports

- Test plans live in `tests/plans/` (for example `spotify-no-auth-plan.md`). Each scenario has an ID such as `NA-01`, and specs reference that ID in their titles or comments.
- QA reports are written to `reports/` and are ignored by git.
- The QA workflow is described in `agents/qa-orchestrator.agent.md`. It orchestrates the Playwright planner, generator and healer agents in `.github/agents/`.

## Testing Conventions

- **UI specs** live in `tests/tests/**/*.spec.ts`; **API specs** (when added) go in `tests/api/*.spec.ts`.
- **Page objects** live in `tests/pages/[Name]Page.ts` and all extend `BasePage`.
  - Locators are `readonly` properties set in the constructor.
  - Each method is `async` and performs exactly one action.
  - No `expect()` calls inside page objects — assertions belong in spec files only.
- **Specs** must not use `waitForTimeout` or `waitForSelector(string)`. Use locator auto-waiting or `locator.waitFor({ state: 'visible' })` instead.
- Specs use `test.step('Given …')`, `When …`, `Then …` so the HTML report reads as scenarios.
- New page objects that need to be injected into tests should be registered as fixtures in `tests/fixtures/pages.ts`.

## Notes

- `playwright.config.ts` runs with a visible browser locally and headless on CI (`headless: !!process.env.CI`).
- CI (`.github/workflows/playwright.yml`) runs only the `NoAuth` specs until the `SPOTIFY_EMAIL` and `SPOTIFY_PASSWORD` GitHub secrets are configured. After that, change the workflow to run the full suite.
- `baseURL` is set to `https://accounts.spotify.com` (the login page). The search specs open `https://open.spotify.com/` directly.