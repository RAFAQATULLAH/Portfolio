import { expect, test } from '@playwright/test';

test('home page renders with a skip link and page heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#main-content')).toBeAttached();
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeAttached();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('theme choice persists after reload', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: /switch to light theme/i });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator('html')).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.getByRole('button', { name: /switch to dark theme/i })).toBeVisible();
});

test('contact form validates and submits successfully', async ({ page }) => {
  await page.route('**/api/contact', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' } });
      return;
    }
    await route.fulfill({ status: 202, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ data: { received: true }, error: null }) });
  });
  await page.goto('/contact');
  await page.getByRole('textbox', { name: /your name/i }).fill('Casey Example');
  await page.getByRole('textbox', { name: /email address/i }).fill('casey@example.com');
  await page.getByRole('textbox', { name: /subject/i }).fill('Portfolio inquiry');
  await page.getByRole('textbox', { name: /message/i }).fill('Hello, this is a smoke test.');
  await page.getByRole('button', { name: /send message/i }).click();
  await expect(page.getByRole('heading', { name: /message sent/i })).toBeVisible();
});

test('revalidation endpoint rejects requests without the secret', async ({ request }) => {
  const response = await request.post('/api/revalidate', { data: {} });
  expect(response.status()).toBe(401);
});

test('revalidation endpoint accepts the backend secret header', async ({ request }) => {
  const response = await request.post('/api/revalidate', {
    headers: { 'x-revalidate-secret': 'playwright-test-secret' },
    data: {},
  });
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ data: { revalidated: true }, error: null });
});
