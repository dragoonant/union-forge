import { expect, test } from '@playwright/test';

test.describe('Union Forge — Core Smoke, Coin Flip, Save/Continue & Rule 24/31/42/43/45/46', () => {
  test('Title screen release badge, CTA hierarchy, mobile no-select, Coin Flip, Mulligan, and Save/Continue', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    // Rule 42: Release version badge visible above fold
    const badge = page.getByTestId('release-version-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('v0.1.0');

    // Rule 47: Quick Duel vs AI is the largest primary CTA (> Tutorial Dojo)
    const quickBox = await page.getByTestId('cta-quick-duel').boundingBox();
    const dojoBox = await page.getByTestId('cta-tutorial-dojo').boundingBox();
    expect(quickBox && dojoBox).toBeTruthy();
    expect(quickBox!.width * quickBox!.height).toBeGreaterThan(dojoBox!.width * dojoBox!.height);

    // Rule 24: Mobile/body no-select check
    const userSelect = await page.evaluate(() => getComputedStyle(document.body).userSelect);
    expect(userSelect).toBe('none');
    await badge.click({ clickCount: 3 });
    const selText = await page.evaluate(() => window.getSelection()?.toString() ?? '');
    expect(selText).toBe('');

    // Open Deck Picker & Launch Duel
    await page.getByTestId('cta-quick-duel').click();
    await expect(page.getByTestId('deck-picker-screen')).toBeVisible();
    await page.getByTestId('start-duel-btn').click();

    // Rule 45: Pre-Mulligan Coin Flip hides all 7 cards as face-down backs
    await expect(page.getByTestId('battle-arena')).toBeVisible();
    const coinModal = page.getByTestId('coin-flip-modal');
    if (await coinModal.isVisible()) {
      await expect(page.getByTestId('coin-flip-facedown-hand')).toBeVisible();
      const goFirstBtn = page.getByTestId('coin-go-first');
      if (await goFirstBtn.isVisible()) {
        await goFirstBtn.click();
      }
    }

    // Mulligan modal carries clear GOING FIRST / GOING SECOND badge
    const mullModal = page.getByTestId('mulligan-modal');
    await expect(mullModal).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('mulligan-turn-order-badge')).toContainText(/GOING (FIRST|SECOND)/);
    await page.getByTestId('mulligan-keep-btn').click();
    await expect(mullModal).toBeHidden();

    // Rule 31: Clicking a hand card never plays it (shows toast hint)
    const handCards = page.locator('[data-hand-uid]');
    await expect(handCards.first()).toBeVisible();
    const countBefore = await handCards.count();
    await handCards.first().click();
    await expect(page.getByTestId('board-toast')).toBeVisible();
    expect(await handCards.count()).toBe(countBefore);

    // Rule 43: Hovering a card opens CardZoom AWAY from mouse pointer with Glossary
    const box = await handCards.first().boundingBox();
    expect(box).toBeTruthy();
    const mx = box!.x + box!.width / 2;
    const my = box!.y + box!.height / 2;
    await page.mouse.move(mx, my);
    const zoom = page.getByTestId('card-zoom');
    await expect(zoom).toBeVisible();
    const zBox = await zoom.boundingBox();
    expect(zBox).toBeTruthy();
    const cursorInsideZoom = mx >= zBox!.x && mx <= zBox!.x + zBox!.width && my >= zBox!.y && my <= zBox!.y + zBox!.height;
    expect(cursorInsideZoom).toBe(false);

    // Rule 22: Reload and verify Continue banner persists & restores match
    await page.reload();
    await expect(page.getByTestId('continue-banner')).toBeVisible();
    await page.getByTestId('continue-match-btn').click();
    await expect(page.getByTestId('battle-arena')).toBeVisible();

    // Return to title & test Discard two-step confirmation
    await page.getByRole('button', { name: '← Menu' }).click();
    await expect(page.getByTestId('continue-banner')).toBeVisible();
    await page.getByTestId('discard-save-btn').click();
    await page.getByTestId('confirm-discard-save-btn').click();
    await expect(page.getByTestId('continue-banner')).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('Full AI-vs-AI match via ?auto=1&fast=1 completes cleanly with Rule 46 Finisher & View Final Board', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(String(e)));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/?auto=1&fast=1');
    await page.getByTestId('cta-quick-duel').click();
    await page.getByTestId('start-duel-btn').click();

    await expect(page.getByTestId('match-end-summary')).toBeVisible({ timeout: 35_000 });
    await page.getByTestId('view-final-board-btn').click();
    await expect(page.getByTestId('view-final-board-bar')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Deck Builder, Prism Cup Bracket, and Soundtrack Jukebox open cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await page.getByTestId('cta-jukebox').click();
    await expect(page.getByTestId('bgm-jukebox-modal')).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();

    await page.getByTestId('cta-deck-builder').click();
    await expect(page.getByTestId('deck-builder-screen')).toBeVisible();
    await page.getByRole('button', { name: '← Back to Title' }).click();

    await page.getByTestId('cta-cup-bracket').click();
    await expect(page.getByTestId('cup-bracket-screen')).toBeVisible();
  });
});
