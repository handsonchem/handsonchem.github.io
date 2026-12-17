import { expect, test, type Page } from '@playwright/test';

// One pass through every section of the lab in a real browser: each page renders,
// its first prediction can be answered, and nothing logs an error.
/** Wait until the slide pile has finished gliding and rests exactly on a slide, as a person would before clicking again. */
async function settled(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const el = document.querySelector('.room') as HTMLElement;
          const a = el.scrollTop;
          await new Promise((r) => setTimeout(r, 150));
          const b = el.scrollTop;
          return a === b && Math.abs(b / el.clientHeight - Math.round(b / el.clientHeight)) < 0.01;
        }),
      { timeout: 5000 },
    )
    .toBe(true);
}

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

test('build page: water loads, shape shows, Remove H⁺ gives hydroxide', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#build');
  await expect(page.locator('.pane-head h2').first()).toContainText('Water');
  await expect(page.locator('.shape-name')).toHaveText('bent');
  await page.getByRole('button', { name: 'Remove H⁺' }).click();
  await expect(page.locator('.pane-head h2').first()).toContainText('Hydroxide');
  expect(errors).toEqual([]);
});

test('share link opens a preset with predict-first', async ({ page }) => {
  await page.goto('./?p=SF4&predict=1#build');
  await expect(page.getByText(/What is the molecular shape of SF/)).toBeVisible();
});

test('forces: ethanol boils higher than dimethyl ether', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#forces');
  await page.locator('.verdict-card .choices button').first().click();
  await expect(page.locator('.verdict-card .answer')).toContainText('Correct');
  expect(errors).toEqual([]);
});

test('energy: methane combustion is exothermic and N₂O₄ ΔG flips sign', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#reactions');
  await page.getByRole('button', { name: /Exothermic/ }).click();
  await expect(page.locator('.qcard .answer').first()).toContainText('Correct');
  await page.locator('.pick-row select').first().selectOption('n2o4');
  await expect(page.locator('.g-fig + .note')).toContainText(/changes sign at T = ΔH\/ΔS ≈ 32\d K/);
  expect(errors).toEqual([]);
});

test('acids: buffer and titration respond', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#acids');
  await page.getByRole('button', { name: 'Add 2 mmol HCl' }).click();
  await expect(page.locator('.log')).toContainText('4.74 → 4.57');
  await page.getByRole('button', { name: 'Half-equivalence' }).click();
  await expect(page.locator('.step-text').last()).toContainText('pH = pKa');
  expect(errors).toEqual([]);
});

test('cells: Zn/Cu gives 1.10 V', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#cells');
  await page.getByRole('button', { name: /Left: Zn/ }).click();
  await expect(page.locator('.stat').first()).toContainText('1.10 V');
  expect(errors).toEqual([]);
});

test('PES, kinetics and lessons render', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#pes');
  await expect(page.getByRole('heading', { name: 'Mystery spectrum' })).toBeVisible();
  await page.goto('./#kinetics');
  await expect(page.locator('.sim canvas')).toBeVisible();
  await page.goto('./#challenges');
  await page.locator('textarea').first().fill('My answer');
  await page.getByRole('button', { name: 'Show model answer' }).first().click();
  await expect(page.locator('.answer.model').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('equilibrium: ICE table solves N₂O₄ ⇌ 2NO₂ and Le Chatelier stresses shift it', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#equilibrium');
  await expect(page.locator('.lab-about summary')).toContainText('Le Chatelier');
  await page.getByRole('button', { name: 'Forward, making products' }).click();
  await expect(page.locator('.qcard .answer').first()).toContainText('Correct');
  const eqRow = page.locator('table.eq-ice tbody tr').nth(2);
  await expect(eqRow.locator('td b').nth(0)).toHaveText('0.04');
  await expect(eqRow.locator('td b').nth(1)).toHaveText('0.12');
  await page.getByRole('button', { name: 'Products only' }).click();
  await page.getByRole('button', { name: 'In reverse, making reactants' }).click();
  await expect(page.locator('.qcard .answer').first()).toContainText('Correct');
  await expect(page.locator('.eq-state')).toContainText('settled', { timeout: 20000 });
  await page.getByRole('button', { name: 'Halve volume' }).click();
  await expect(page.locator('.eq-log li').first()).toContainText('Q > K');
  await page.getByRole('button', { name: 'Heat +50 K' }).click();
  await expect(page.locator('.eq-log li').first()).toContainText('K rises');
  await page.getByLabel('Reaction').selectOption('hi');
  await expect(page.locator('.eq-state')).toContainText('settled', { timeout: 20000 });
  await page.getByRole('button', { name: 'Halve volume' }).click();
  await expect(page.locator('.eq-log li').first()).toContainText('no shift');
  expect(errors).toEqual([]);
});

test('experiments slideshow: About on top, slides step one at a time, expand full screen, open an experiment', async ({ page }) => {
  const errors = watchErrors(page);
  const top = page.locator('.pslide.is-top h2');
  const num = page.locator('.pile-foot p b');
  await page.goto('./');
  await expect(page.locator('.pslide')).toHaveCount(10);
  await expect(page.locator('.tabs')).toHaveCount(0);
  await expect(top).toHaveText('About Molecule Lab');
  await expect(num).toHaveText('1');
  await page.mouse.move(640, 360);
  await page.mouse.wheel(0, 120);
  await expect(top).toHaveText('Photoelectron spectroscopy');
  await expect(num).toHaveText('2');
  await settled(page);
  await page.locator('.pslide.is-top').hover();
  await expect(page.locator('.pslide.is-top svg.scene.run')).toBeVisible();
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(top).toHaveText('From Lewis structure to 3D shape');
  await settled(page);
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(top).toHaveText('Intermolecular forces');
  await expect(num).toHaveText('4');
  await page.locator('.pslide.is-top').getByRole('button', { name: 'View full screen' }).click();
  await expect(page.getByRole('dialog', { name: 'Intermolecular forces' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(top).toHaveText('Intermolecular forces');
  await page.getByRole('button', { name: 'Previous slide' }).click();
  await expect(top).toHaveText('From Lewis structure to 3D shape');
  await page.getByRole('link', { name: 'Open Build' }).click();
  await expect(page.locator('.shape-name')).toHaveText('bent');
  await expect(page.locator('.lab-about summary')).toContainText('VSEPR');
  expect(errors).toEqual([]);
});

test('About slide contents jump straight to an experiment', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Experiments in this lab' }).getByRole('button', { name: /Galvanic cells/ }).click();
  await expect(page.locator('.pslide.is-top h2')).toHaveText('Galvanic cells');
});

test('about page opens from the corner, by link, and closes back to the slides', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await page.locator('.about-btn').click();
  await expect(page.getByRole('dialog', { name: 'How to use Molecule Lab' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('./#about');
  await expect(page.getByRole('heading', { name: 'For teachers' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to slides' }).click();
  await expect(page.locator('.pslide.is-top h2')).toHaveText('About Molecule Lab');
  expect(errors).toEqual([]);
});
