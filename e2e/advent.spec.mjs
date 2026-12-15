import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-15T12:00:00+03:00'));
});

test('E2E-ADV-01: открытые окна сохраняются отдельно от учебных результатов', async ({ page }) => {
  await page.goto('/');
  const calendar = page.getByRole('region', { name: 'Адвент-календарь' });
  const firstDay = calendar.getByRole('button', { name: 'День 1', exact: true });
  const select = page.getByLabel('Ребёнок');
  const before = await page.getByTestId('all-completed').textContent();
  const yearBefore = await page.getByTestId('year-completed').textContent();
  await firstDay.click();
  await expect(firstDay).toHaveAttribute('aria-pressed', 'true');
  await firstDay.click();
  await expect(calendar.getByTestId('advent-count')).toHaveText('Открыто 1 из 24');
  await expect(page.getByTestId('all-completed')).toHaveText(before);
  await expect(page.getByTestId('year-completed')).toHaveText(yearBefore);
  await page.reload();
  await expect(firstDay).toHaveAttribute('aria-pressed', 'true');
  await select.selectOption('misha');
  await expect(firstDay).toHaveAttribute('aria-pressed', 'false');
});

test('E2E-ADV-02: в календаре заблокировано завтрашнее окно', async ({ page }) => {
  await page.goto('/');
  const calendar = page.getByRole('region', { name: 'Адвент-календарь' });
  await expect(calendar.getByRole('button', { name: 'День 15', exact: true })).toBeEnabled();
  await expect(calendar.getByRole('button', { name: 'День 16', exact: true })).toBeDisabled();
});

test('E2E-ADV-03: при отказе записи день остаётся закрытым', async ({ page }) => {
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'study-rhythm') throw new DOMException('Тестовый отказ записи', 'QuotaExceededError');
      return set.call(this, key, value);
    };
  });

  await page.goto('/');
  const calendar = page.getByRole('region', { name: 'Адвент-календарь' });
  const firstDay = calendar.getByRole('button', { name: 'День 1', exact: true });
  await firstDay.click();
  await expect(calendar.getByText('Не получилось сохранить открытый день.')).toBeVisible();
  await expect(calendar.getByTestId('advent-count')).toHaveText('Открыто 0 из 24');
  await expect(firstDay).toHaveAttribute('aria-pressed', 'false');
});
