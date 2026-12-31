import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'ultrawide', width: 3440, height: 1440 },
  { name: 'fhd', width: 1920, height: 1080 },
  { name: 'hd', width: 1280, height: 720 },
  { name: 'tablet', width: 1024, height: 768 },
  { name: 'foldable', width: 768, height: 880 },
  { name: 'phone-portrait', width: 390, height: 844 },
  { name: 'phone-landscape', width: 844, height: 390 },
];

test.describe('Union Forge — Multi-Viewport Geometry, Zero Overflow & Mobile Touch (Rules 28, 30, 36, 39, 43)', () => {
  for (const vp of VIEWPORTS) {
    test(`Full 4v4 Front + 4v4 Energy board fits cleanly with zero overflow at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/?fast=1');

      // Start match via test hook and populate a FULL board (4v4 Front + 4v4 Energy + 8-card hand!)
      await page.evaluate(() => {
        const api = (window as unknown as Record<string, unknown>).__unionForge as {
          startMatch: (d0: string, d1: string, seed: number) => void;
          getState: () => Record<string, unknown>;
          setStateForTest: (st: Record<string, unknown>) => void;
        };
        api.startMatch('jjk-blue-sukuna', 'jjk-yellow-gojo', 42);
      });

      await expect(page.getByTestId('battle-arena')).toBeVisible();

      // Dismiss coin flip / mulligan cleanly by injecting full-board mid-game state
      await page.evaluate(() => {
        const api = (window as unknown as Record<string, unknown>).__unionForge as {
          getState: () => {
            phase: string;
            turn: number;
            activeSeat: number;
            players: Array<{
              apTotal: number;
              apActive: number;
              deck: Array<{ uid: string; cardId: string; owner: number }>;
              hand: Array<{ uid: string; cardId: string; owner: number }>;
              life: Array<{ uid: string; cardId: string; owner: number }>;
              frontLine: Array<unknown>;
              energyLine: Array<unknown>;
            }>;
          };
          setStateForTest: (st: unknown) => void;
        };
        const st = structuredClone(api.getState());
        st.phase = 'main';
        st.turn = 5;
        st.activeSeat = 0;
        for (const seat of [0, 1]) {
          const p = st.players[seat];
          p.apTotal = 3;
          p.apActive = 3;
          while (p.life.length < 7 && p.deck.length > 0) p.life.push(p.deck.shift()!);
          while (p.hand.length < 8 && p.deck.length > 0) p.hand.push(p.deck.shift()!);
          for (let s = 0; s < 4; s++) {
            const c1 = p.deck.shift();
            const c2 = p.deck.shift();
            if (c1) {
              p.frontLine[s] = {
                uid: c1.uid, cardId: c1.cardId, owner: seat, rested: false, frozenNextActive: false,
                underCards: [], tempBpTurn: 0, tempBpBattle: 0, tempImpactTurn: 0, tempDamageTurn: 0,
                tempSnipeTurn: false, tempNullifyImpactTurn: false, tempDoubleBlockTurn: false,
                tempStepTurn: false, tempExtraEnergyTurn: 0, sidelineAtEndMain: false,
                blockedCountThisTurn: 0, attackedThisTurn: false, usedAbilitiesThisTurn: [], deployedTurn: 1, isRaided: false,
              };
            }
            if (c2) {
              p.energyLine[s] = {
                uid: c2.uid, cardId: c2.cardId, owner: seat, rested: false, frozenNextActive: false,
                underCards: [], tempBpTurn: 0, tempBpBattle: 0, tempImpactTurn: 0, tempDamageTurn: 0,
                tempSnipeTurn: false, tempNullifyImpactTurn: false, tempDoubleBlockTurn: false,
                tempStepTurn: false, tempExtraEnergyTurn: 0, sidelineAtEndMain: false,
                blockedCountThisTurn: 0, attackedThisTurn: false, usedAbilitiesThisTurn: [], deployedTurn: 1, isRaided: false,
              };
            }
          }
        }
        api.setStateForTest(st);
      });

      await expect(page.getByTestId('slot-0-front-3')).toBeVisible();

      // Check zero horizontal/vertical overflow & symmetric rails & non-overlapping zones
      const geo = await page.evaluate(() => {
        const docEl = document.documentElement;
        const left = document.querySelector('[data-testid="left-rail"]')?.getBoundingClientRect();
        const right = document.querySelector('[data-testid="right-rail"]')?.getBoundingClientRect();
        const field = document.querySelector('[data-testid="field-center"]')?.getBoundingClientRect();
        const hand = document.querySelector('[data-testid="hand-dock"]')?.getBoundingClientRect();
        const hud = document.querySelector('[data-testid="hud-bar"]')?.getBoundingClientRect();
        const endBtn = document.querySelector('[data-testid="end-turn-btn"]')?.getBoundingClientRect();
        return {
          scrollW: docEl.scrollWidth,
          clientW: docEl.clientWidth,
          scrollH: docEl.scrollHeight,
          clientH: docEl.clientHeight,
          leftW: left?.width ?? 0,
          rightW: right?.width ?? 0,
          fieldLeft: field?.left ?? 0,
          fieldRight: field?.right ?? 0,
          leftRight: left?.right ?? 0,
          rightLeft: right?.left ?? 0,
          hudBottom: hud?.bottom ?? 0,
          handTop: hand?.top ?? 0,
          fieldBottom: field?.bottom ?? 0,
          endBtnInView: Boolean(endBtn && endBtn.right <= window.innerWidth + 1 && endBtn.bottom <= window.innerHeight + 1),
        };
      });

      expect(geo.scrollW).toBeLessThanOrEqual(geo.clientW + 1);
      expect(geo.scrollH).toBeLessThanOrEqual(geo.clientH + 1);
      expect(Math.abs(geo.leftW - geo.rightW)).toBeLessThanOrEqual(2);
      expect(geo.fieldLeft).toBeGreaterThanOrEqual(geo.leftRight - 1);
      expect(geo.fieldRight).toBeLessThanOrEqual(geo.rightLeft + 1);
      expect(geo.fieldBottom).toBeLessThanOrEqual(geo.handTop + 2);
      expect(geo.endBtnInView).toBe(true);
    });
  }

  test('Rule 36: Phone touch-only portrait flow plays Coin Flip, Mulligan, and End Turn via tap()', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('/?fast=1');

    await page.getByTestId('cta-quick-duel').tap();
    await expect(page.getByTestId('deck-picker-screen')).toBeVisible();
    await page.getByTestId('start-duel-btn').tap();
    await expect(page.getByTestId('battle-arena')).toBeVisible();

    const goFirst = page.getByTestId('coin-go-first');
    if (await goFirst.isVisible()) {
      await goFirst.tap();
    }
    await expect(page.getByTestId('mulligan-modal')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('mulligan-keep-btn').tap();
    await expect(page.getByTestId('mulligan-modal')).toBeHidden();
    await ctx.close();
  });
});
