import { test, expect } from '@playwright/test';

test('E2E-BASE-01 — родитель выбирает ребёнка, выбор сохраняется', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Учебный прогресс' })).toBeVisible();
  await page.getByLabel('Ребёнок').selectOption('misha');
  await expect(page.getByTestId('all-completed')).toHaveText('2');
  await page.reload();
  await expect(page.getByLabel('Ребёнок')).toHaveValue('misha');
  await page.getByLabel('Ребёнок').selectOption('vika');
  await expect(page.getByText('Выполненных заданий пока нет')).toBeVisible();
  expect(errors).toEqual([]);
});
