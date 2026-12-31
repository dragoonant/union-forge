import { expect, test } from '@playwright/test';

test.describe('Union Forge — Tutorial Dojo (Rule 38)', () => {
  test('Lesson 1 Card Anatomy + 2-Line Board Tour completes and advances into live Lesson 2', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/?fast=1');

    await page.getByTestId('cta-tutorial-dojo').click();
    await expect(page.getByTestId('tutorial-dojo-screen')).toBeVisible();

    // Open Lesson 1 visual primer
    await page.getByTestId('start-lesson-1').click();
    await expect(page.getByTestId('lesson-1-anatomy')).toBeVisible();
    await expect(page.getByTestId('board-tour-detail')).toContainText('Energy Line');

    // Click Front Line zone tour button
    await page.getByRole('button', { name: /Front Line/i }).click();
    await expect(page.getByTestId('board-tour-detail')).toContainText('Front Line');

    // Complete Lesson 1 -> advances directly into Lesson 2 live board with Dojo coach bar!
    await page.getByTestId('complete-lesson-1-btn').click();
    await expect(page.getByTestId('battle-arena')).toBeVisible();
    await expect(page.getByTestId('dojo-coach-bar')).toBeVisible();
    await expect(page.getByTestId('dojo-coach-bar')).toContainText('DOJO LESSON 2');
  });
});
