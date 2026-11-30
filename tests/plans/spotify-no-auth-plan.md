# Spotify – No Auth Search Page: Test Plan

**Plan ID:** spotify-no-auth
**Application:** Spotify Web Player search (`https://open.spotify.com/`)
**Starting state:** Unauthenticated (empty storage state) for every scenario.

## Scope

- Search input visibility on the unauthenticated search page.
- Search for an artist, verify the top result.
- Clear button behaviour after a search.

**Out of scope:** login, logged-in features, playlists, API tests.

## Scenarios

### NA-01 – Search page loads without a session (seed)
- **Spec:** `tests/seed.spec.ts`
- **Steps:**
  1. Open the search page with no saved session.
  2. Check that the search input is visible.
- **Expected:** Search input is visible.

### NA-02 – Search for an artist returns a top result
- **Spec:** `tests/tests/NoAuth/Search/search.spec.ts`
- **Steps:**
  1. Open the search page.
  2. Type `Coldplay` in the search input and press Enter.
  3. Check that the artist result card for `Coldplay` is visible.
  4. Check that the search input holds `Coldplay`.
- **Expected:** Top result card for Coldplay is visible; input value is `Coldplay`.

### NA-03 – Clear button empties the search input
- **Spec:** `tests/tests/NoAuth/Search/search.spec.ts`
- **Steps:**
  1. Run the NA-02 search.
  2. Click the clear button.
  3. Check that the search input is empty.
  4. Check that the clear button is hidden.
- **Expected:** Input is empty; clear button is hidden.

### NA-04 – Nonsense query opens a results page for that query
- **Spec:** `tests/tests/NoAuth/Search/search.spec.ts`
- **Steps:**
  1. Open the search page.
  2. Search for `zxqvjkwpl9473`.
  3. Check that the URL contains `/search/zxqvjkwpl9473`.
  4. Check that the search input holds the query.
  5. Check that the top result card is visible.
- **Expected:** Results page for the query is shown.
- **Note:** The live site shows no empty-state message. A probe on the live site (no session) showed a results page with unrelated content for this query. The plan was changed from the original "empty-state message" to match.

### NA-05 – Enter on an empty input does not open results
- **Spec:** `tests/tests/NoAuth/Search/search.spec.ts`
- **Steps:**
  1. Open the search page and check the input is empty.
  2. Press Enter.
  3. Check that the URL does not contain `/search/`.
  4. Check that no top result card is shown.
- **Expected:** No results page opened.

## Traceability

| Scenario | Spec | Status |
|---|---|---|
| NA-01 | tests/seed.spec.ts | Automated |
| NA-02 | tests/tests/NoAuth/Search/search.spec.ts | Automated |
| NA-03 | tests/tests/NoAuth/Search/search.spec.ts | Automated |
| NA-04 | tests/tests/NoAuth/Search/search.spec.ts | Automated |
| NA-05 | tests/tests/NoAuth/Search/search.spec.ts | Automated |
