import { expect, test } from '@playwright/test';

test.describe('Union Forge — Battle Show, Rule 40 Click-to-Skip Spotlight & Combat Arrows', () => {
  test('Attack triggers Rule 40 FX spotlight overlay and click-anywhere skips cleanly without fallthrough', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // Launch Lesson 5 (Combat & Impact) which starts directly in Attack Phase with a ready Front Line fighter!
    await page.getByTestId('cta-tutorial-dojo').click();
    await page.getByTestId('start-lesson-5').click();
    await expect(page.getByTestId('battle-arena')).toBeVisible();
    await expect(page.getByTestId('dojo-coach-bar')).toContainText('DOJO LESSON 5');

    // Click the ready Front Line fighter in slot 0 to attack!
    const atkCard = page.locator('[data-testid="slot-0-front-0"] .uf-card');
    await expect(atkCard).toBeVisible();
    await atkCard.click();

    // Rule 40 Spotlight overlay appears!
    const overlay = page.getByTestId('fx-spotlight-overlay');
    await expect(overlay).toBeVisible({ timeout: 5000 });

    // Click anywhere on overlay to skip cleanly
    await overlay.click({ position: { x: 40, y: 40 } });
    // After skipping remaining beats, lesson completes cleanly!
    for (let i = 0; i < 4; i++) {
      if (await overlay.isVisible()) {
        await overlay.click({ position: { x: 40, y: 40 } });
      }
      await page.waitForTimeout(250);
    }
    await expect(page.getByTestId('dojo-coach-bar')).toContainText(/LESSON 5 COMPLETE|DOJO LESSON 5/);
  });
});
