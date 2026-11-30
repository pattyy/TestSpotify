import { test, expect } from '../../../fixtures/pages';

test.use({ storageState: { cookies: [], origins: [] } });

test('search specific artist and clear out field by pressing clear button', async ({ searchPage }) => {
  await searchPage.goto();
  await searchPage.search('Coldplay');

  await expect(searchPage.getArtistResult('Coldplay')).toBeVisible();
  await expect(searchPage.searchInput).toHaveValue('Coldplay');

  await searchPage.clear();

  await expect(searchPage.searchInput).toHaveValue('');
  await expect(searchPage.clearButton).toBeHidden();
});

// Plan: NA-04 – live site returns a results page for any query (no empty-state message).
test('search with a nonsense query opens a results page for that query', async ({ searchPage, page }) => {
  const query = 'zxqvjkwpl9473';

  await test.step('Given the unauthenticated search page', async () => {
    await searchPage.goto();
  });

  await test.step('When I search for a query that matches nothing', async () => {
    await searchPage.search(query);
  });

  await test.step('Then the results page for that query is shown', async () => {
    await expect(page).toHaveURL(new RegExp(`/search/${query}`));
    await expect(searchPage.searchInput).toHaveValue(query);
    await expect(searchPage.topResultCard).toBeVisible();
  });
});

// Plan: NA-05 – Enter on an empty input does not open results.
test('pressing Enter with an empty search input does not open results', async ({ searchPage, page }) => {
  await test.step('Given the unauthenticated search page with an empty input', async () => {
    await searchPage.goto();
    await expect(searchPage.searchInput).toHaveValue('');
  });

  await test.step('When I submit the empty search', async () => {
    await searchPage.submit();
  });

  await test.step('Then no results page is opened', async () => {
    await expect(page).not.toHaveURL(/\/search\//);
    await expect(searchPage.topResultCard).toHaveCount(0);
  });
});
