import { test, expect } from '@playwright/test';
test('branding is centered, larger and compact on mobile and desktop', async ({ page }) => {
  await page.route('**/api/public/stand/browser-test', async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    await route.fulfill({
      json: {
        ...data,
        businessName: 'Neelam Nakshatra',
        category: 'hotel',
        aspects: ['Rooms', 'Cleanliness', 'Hospitality', 'Location', 'Facilities'],
        staffQuestion: 'Who helped you during your stay?',
        location: 'Kudal, Maharashtra',
        brandColor: '#00265b',
        welcomeMessage:
          'Thank you for visiting Neelam Nakshatra! Whether you stayed with us, joined us for a meal, or attended an event, we would love to hear how it went. Share your honest experience with us.',
        description:
          'Neelam Nakshatra is a hospitality destination in Kudal, Maharashtra, with boutique rooms, dining options, a co-working space, and a banquet venue for personal and corporate events.',
      },
    });
  });
  await page.goto('/r/browser-test');
  await page.getByRole('heading', { name: 'Neelam Nakshatra', exact: true }).waitFor();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    const logo = await page.locator('.customer-logo, .customer-monogram').boundingBox();
    const container = await page.locator('.customer-brand').boundingBox();
    expect(logo!.width).toBeGreaterThanOrEqual(110);
    expect(
      Math.abs(logo!.x + logo!.width / 2 - (container!.x + container!.width / 2)),
    ).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `test-results/review-two-step-${width}.png`, fullPage: true });
  }
  await expect(page.locator('.customer-about')).toBeVisible();
  await expect(page.locator('.customer-about')).toContainText('hospitality destination');
  await expect(page.locator('details, summary')).toHaveCount(0);
  await expect(
    page.getByRole('navigation', { name: 'Review steps' }).getByRole('button'),
  ).toHaveCount(2);
});

test('a sole outlet is selected automatically and uses its staff/category', async ({ page }) => {
  await page.route('**/api/public/stand/browser-test', async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    await route.fulfill({
      json: {
        ...data,
        outlets: data.outlets.filter((o: { id: string }) => o.id === 'browser-cafe'),
        defaultOutletId: null,
      },
    });
  });
  await page.goto('/r/browser-test');
  await expect(page.getByLabel('Which outlet did you visit?')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Coffee', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Coffee', exact: true }).click();
  await page.getByRole('button', { name: 'Create my review draft' }).click();
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue(/Hotel Cafe/);
});

test('direct Google path is available for all sentiments without copy or generation claims', async ({
  page,
}) => {
  for (const sentiment of ['positive', 'neutral', 'critical']) {
    const types: string[] = [];
    await page.route('**/api/public/stand/*/event', async (route) => {
      types.push(route.request().postDataJSON().type);
      await route.fulfill({ json: { ok: true } });
    });
    await page.route('https://g.page/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Google destination</h1>' }),
    );
    await page.goto('/r/browser-test');
    await page
      .getByRole('combobox', { name: 'How was your experience?', exact: true })
      .selectOption(sentiment);
    await page.getByRole('link', { name: 'Prefer to write directly on Google?' }).click();
    await expect(page).toHaveURL('https://g.page/r/browser-test/review');
    await expect.poll(() => types.includes('GOOGLE_LINK_CLICK')).toBe(true);
    expect(types).not.toContain('COPY_SUGGESTION');
    expect(types).not.toContain('SUGGESTION_GENERATE');
    await page.unroute('**/api/public/stand/*/event');
  }
});
test('outlet selection changes experience and staff while retaining one Google destination', async ({
  page,
}) => {
  await page.goto('/r/browser-test');
  await page.getByLabel('Which outlet did you visit?').selectOption('browser-cafe');
  await expect(page.getByRole('button', { name: 'Coffee', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lens quality', exact: true })).toHaveCount(0);
  // Existing custom/default business question is retained; staff choices are outlet-scoped.
  const staffSelect = page
    .locator('select')
    .filter({ has: page.locator('option', { hasText: 'Cafe Host' }) });
  await expect(staffSelect).toContainText('Cafe Host');
  await expect(staffSelect).not.toContainText('Priya');
  await page.getByRole('button', { name: 'Coffee', exact: true }).click();
  await staffSelect.selectOption({ label: 'Cafe Host' });
  await page.getByRole('button', { name: 'Create my review draft' }).click();
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue(
    /Hotel Cafe.*Cafe Host/,
  );
  await page.screenshot({ path: 'test-results/outlet-review-mobile.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Edit experience', exact: true }).click();
  await page.getByLabel('Which outlet did you visit?').selectOption('');
  await page.getByRole('button', { name: 'Write my own review', exact: true }).click();
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue('');
  await page.getByRole('button', { name: 'Edit experience', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Lens quality', exact: true })).toBeVisible();
});
test('mobile two-step review, one editable draft, regeneration, copy and navigation', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  let outbound = false;
  await page.route('https://g.page/**', async (r) => {
    outbound = true;
    await r.fulfill({
      contentType: 'text/html',
      body: '<h1>Google destination intercepted for test</h1>',
    });
  });
  await page.goto('/r/browser-test');
  await expect(page.getByRole('heading', { name: 'Shree Optical', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Lens quality', exact: true }).click();
  await page.getByRole('button', { name: 'Pricing', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'How was your experience?', exact: true })
    .selectOption('critical');
  await page.getByRole('button', { name: 'Create my review draft' }).click();
  await expect(
    page.getByRole('navigation', { name: 'Review steps' }).getByRole('button'),
  ).toHaveCount(2);
  await expect(page.locator('.suggestion')).toHaveCount(0);
  const editor = page.getByLabel('Your review — freely editable');
  const before = await editor.inputValue();
  await page.getByRole('button', { name: 'Another draft' }).click();
  await expect(editor).not.toHaveValue(before);
  await page.getByLabel('Your review — freely editable').fill('My real experience, edited by me.');
  await page.screenshot({ path: 'test-results/mobile-review.png', fullPage: true });
  await page.getByRole('button', { name: 'Copy & Continue to Google' }).click();
  await expect(page).toHaveURL('https://g.page/r/browser-test/review');
  expect(outbound).toBe(true);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'My real experience, edited by me.',
  );
});
test('clipboard denial preserves draft and exposes manual fallback without claiming copied', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('denied')) },
    });
  });
  await page.goto('/r/browser-test');
  await page.getByRole('button', { name: 'Write my own review', exact: true }).click();
  await page.getByLabel('Your review — freely editable').fill('My honest words.');
  await page.getByRole('button', { name: 'Copy & Continue to Google' }).click();
  await expect(page.locator('p[role=alert]')).toContainText('Could not copy');
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue('My honest words.');
  await expect(page.getByRole('link', { name: 'Open Google Reviews' })).toBeVisible();
  await expect(page.getByRole('status')).not.toContainText('Copied');
  await page.screenshot({ path: 'test-results/clipboard-fallback.png', fullPage: true });
});
test('invalid stand and unauthorized API are handled', async ({ page, request }) => {
  await page.goto('/r/missing');
  await expect(page.locator('p[role=alert]')).toContainText('unavailable');
  expect((await request.get('/api/admin/businesses')).status()).toBe(401);
  expect((await request.get('/api/admin/settings')).status()).toBe(401);
});

test('public page handles empty and HTML API failures without leaking parser errors', async ({
  page,
}) => {
  for (const body of ['', '<!DOCTYPE html><html>Internal server detail</html>']) {
    await page.route('**/api/public/stand/browser-test', (route) =>
      route.fulfill({ status: 500, contentType: 'text/html', body }),
    );
    await page.goto('/r/browser-test');
    await expect(page.locator('p[role=alert]')).toHaveText(
      'This page is temporarily unavailable. Please try again shortly.',
    );
    await expect(page.locator('p[role=alert]')).not.toContainText('JSON');
    await page.unroute('**/api/public/stand/browser-test');
  }
});
test('failed suggestion response preserves the customer editable draft', async ({ page }) => {
  await page.goto('/r/browser-test');
  await expect(page.getByRole('heading', { name: 'Shree Optical', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Lens quality', exact: true }).click();
  await page.getByRole('button', { name: 'Create my review draft' }).click();
  await page.getByLabel('Your review — freely editable').fill('My own genuine feedback.');
  await page.route('**/suggestions', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'text/html',
      body: '<!DOCTYPE html><html>Server error</html>',
    }),
  );
  await page.getByRole('button', { name: 'Another draft' }).click();
  await expect(page.locator('p[role=alert]')).toContainText('temporarily unavailable');
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue(
    'My own genuine feedback.',
  );
});

test('optional category staff selection appears in editable drafts for critical feedback', async ({
  page,
}) => {
  await page.goto('/r/browser-test');
  await page.getByRole('heading', { name: 'Shree Optical', exact: true }).waitFor();
  await page
    .getByLabel('Who helped you during your visit? (optional)')
    .selectOption({ label: 'Priya · Advisor' });
  await page.getByRole('button', { name: 'Lens quality', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'How was your experience?', exact: true })
    .selectOption('critical');
  await page.getByRole('button', { name: 'Create my review draft' }).click();
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue(/Priya \(Advisor\)/);
  await expect(page.getByLabel('Your review — freely editable')).not.toHaveValue(
    /excellent|amazing/i,
  );
  await page.screenshot({ path: 'test-results/branded-staff-review.png', fullPage: true });
  expect(
    await page.locator('.customer-page').evaluate((e) => getComputedStyle(e).colorScheme),
  ).toBe('light');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
