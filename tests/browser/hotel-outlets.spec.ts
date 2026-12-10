import { test, expect } from '@playwright/test';
test('independent customers choosing the same veg thali receive distinct complete drafts', async ({
  browser,
}) => {
  test.setTimeout(90000);
  const drafts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 1000 },
      extraHTTPHeaders: { 'x-forwarded-for': `198.51.100.${i + 30}` },
    });
    try {
      const page = await context.newPage();
      await page.goto('http://localhost:4317/r/browser-hotel');
      await page
        .getByLabel('Which outlet did you visit?')
        .selectOption({ label: 'Thali De Taali' });
      await page
        .getByLabel('Dish, drink or service (optional)', { exact: true })
        .selectOption('Veg thali');
      await page.getByLabel('How was your experience?').selectOption('positive');
      await page.getByRole('button', { name: 'Create my review draft', exact: true }).click();
      const editor = page.getByLabel('Your review — freely editable');
      await expect(editor).toHaveValue(/veg thali/i);
      const draft = await editor.inputValue();
      expect(draft).not.toMatch(/paneer|seafood|unlimited|refill|5 stars/i);
      drafts.push(draft);
      if (i === 0)
        await page.screenshot({ path: 'test-results/varied-veg-thali-mobile.png', fullPage: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    } finally {
      await context.close();
    }
  }
  expect(new Set(drafts).size).toBe(8);
});
test('menu choice changes with the outlet and six-topic limit includes the selected dish', async ({
  page,
}) => {
  await page.goto('/r/browser-hotel');
  await page.getByLabel('Which outlet did you visit?').selectOption({ label: 'KAFFA' });
  const menu = page.getByLabel('Dish, drink or service (optional)', { exact: true });
  await expect(menu).toContainText('Cappuccino');
  await expect(menu).not.toContainText('Elephanta Thali');
  await menu.selectOption('Cappuccino');
  const chips = page.locator('.chips button');
  for (let i = 0; i < 5; i++) await chips.nth(i).click();
  await expect(chips.nth(5)).toBeDisabled();
  await page.getByLabel('Which outlet did you visit?').selectOption({ label: 'Jus Jaas' });
  await expect(menu).toHaveValue('');
  await expect(menu).toContainText('Mango Mastani');
  await expect(menu).not.toContainText('Cappuccino');
  await menu.selectOption('Mango Mastani');
  await page.getByRole('button', { name: 'Create my review draft', exact: true }).click();
  await expect(page.getByLabel('Your review — freely editable')).toHaveValue(/mango mastani/i);
  await expect(page.getByLabel('Your review — freely editable')).not.toHaveValue(
    /cappuccino|veg thali/i,
  );
});
test('seven hotel experiences show menu-specific topics and clear prior selections', async ({
  page,
}) => {
  await page.goto('/r/browser-hotel');
  await page.getByRole('heading', { name: 'Neelam Nakshatra', exact: true }).waitFor();
  const outlet = page.getByLabel('Which outlet did you visit?');
  const expected = [
    ['Boutique Hotel', 'Room comfort'],
    ['Quadro', 'Meeting facilities'],
    ['Rohini', 'Vegetarian catering'],
    ['Pablo Escobar', 'Pizza and pasta'],
    ['Thali De Taali', 'Malvani flavours'],
    ['KAFFA', 'Sky cafe ambience'],
    ['Jus Jaas', 'Mastani'],
  ];
  for (const [name, topic] of expected) {
    await outlet.selectOption({ label: name });
    const option = page.getByRole('button', { name: topic, exact: true });
    await expect(option).toBeVisible();
    await expect(option).toHaveAttribute('aria-pressed', 'false');
    await option.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await expect(page.getByRole('button', { name: 'Room comfort', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Create my review draft', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Your review — freely editable' })).toHaveValue(
    /Jus Jaas[\s\S]*mastani/i,
  );
  await expect(page.getByRole('link', { name: /Google/ }).first()).toHaveAttribute(
    'href',
    'https://g.page/r/neelam/review',
  );
  await page.screenshot({ path: 'test-results/hotel-outlet-review-mobile.png', fullPage: true });
});

test('admin applies hotel pack then adds an outlet-only topic through the template editor', async ({
  page,
}) => {
  const base = 'http://localhost:4319';
  await page.goto(base + '/admin/outlets');
  await page.getByRole('combobox', { name: 'Business', exact: true }).selectOption('n');
  await page.getByRole('button', { name: 'Apply seven-outlet experience pack' }).click();
  await expect(page.getByRole('status')).toContainText('Experience pack applied');
  await expect(page.getByRole('cell', { name: 'Quadro', exact: true })).toBeVisible();
  await page.goto(base + '/admin/templates?businessId=n');
  await page.getByRole('button', { name: '+ Add template', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Template outlet', exact: true })
    .selectOption({ label: 'Quadro' });
  await page.getByLabel('Customer topic', { exact: true }).fill('Printing support');
  await page.getByRole('combobox', { name: 'Sentiment', exact: true }).selectOption('positive');
  await page.getByLabel('Text', { exact: true }).fill('I appreciated the {aspect}.');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved successfully.', { exact: true })).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Filter template outlet' })
    .selectOption({ label: 'Quadro' });
  await page.getByRole('textbox', { name: 'Search', exact: true }).fill('Printing support');
  await expect(
    page.getByRole('heading', { name: 'I appreciated the {aspect}.', exact: true }),
  ).toBeVisible();
  const data = await page.request.get(base + '/api/public/stand/permanent-n');
  expect(data.ok()).toBe(true);
  const payload = await data.json();
  expect(payload.outlets.find((o: { name: string }) => o.name === 'Quadro').aspects).toContain(
    'Printing support',
  );
  expect(
    payload.outlets
      .filter((o: { name: string }) => o.name !== 'Quadro')
      .every((o: { aspects: string[] }) => !o.aspects.includes('Printing support')),
  ).toBe(true);
  expect(payload.aspects).not.toContain('Printing support');
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: `test-results/outlet-template-editor-${width}.png`,
      fullPage: true,
    });
  }
});
