import { expect, test } from '@playwright/test';
import { pageReady } from './lib/ready';

/*
| The database copy is taken without a password (owner's request,
| 2026-11-24). The browser database is SQLite, so pg_dump cannot run here:
| the button sends the request straight away, with no password window.
*/

const baseURL = `http://127.0.0.1:${process.env.BROWSER_TEST_PORT ?? 8123}`;

test('a copy is taken without a password window', async ({ page }) => {
    await page
        .context()
        .addCookies([{ name: 'locale', value: 'en', url: baseURL }]);
    await page.goto('/admin/backup');
    await pageReady(page);

    const request = page.waitForRequest(
        (r) => r.method() === 'POST' && r.url().endsWith('/admin/backup'),
    );
    await page.locator('[data-test="backup-take"]').click();
    expect((await request).postData() ?? '').not.toContain('password');

    await expect(page.locator('[data-test="backup-password"]')).toHaveCount(0);
    await expect(page.locator('#backup-password')).toHaveCount(0);
});
