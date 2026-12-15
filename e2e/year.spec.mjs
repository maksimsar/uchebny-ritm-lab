import { test, expect } from '@playwright/test';

test('E2E-YEAR-01: родитель переключает год и профиль', async ({ page }) => {
  await page.goto('/');
  const report = page.getByRole('region', { name: 'Итоги года' });
  await expect(report.getByTestId('year-completed')).toHaveText('7');
  await report.getByLabel('Год').selectOption('2025');
  await expect(report.getByTestId('year-completed')).toHaveText('1');
  await page.getByLabel('Ребёнок').selectOption('misha');
  await expect(report.getByTestId('year-completed')).toHaveText('0');
});
