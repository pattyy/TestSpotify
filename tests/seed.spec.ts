import { test, expect } from './fixtures/pages';

// Unauthenticated seed: starts with no saved session, matching the NoAuth specs.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('No auth', () => {
  test('seed', async ({ searchPage }) => {
    await searchPage.goto();
    await expect(searchPage.searchInput).toBeVisible();
  });
});
