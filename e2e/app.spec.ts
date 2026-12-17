import { expect, type Page, test } from '@playwright/test';

const tid = (page: Page, id: string) => page.getByTestId(id);

/** Press a piano key low down, where a finger would — the top of white keys is under the black keys. */
async function pressKey(page: Page, midi: string | number) {
  const key = tid(page, `key-${midi}`);
  const box = (await key.boundingBox())!;
  await key.click({ position: { x: box.width / 2, y: box.height * 0.88 } });
}

async function onboard(page: Page, level: 'new' | 'some' | 'reader' = 'new') {
  await page.goto('/');
  await tid(page, 'onboarding-next').click();
  await tid(page, `level-${level}`).click();
  await tid(page, 'onboarding-next').click();
  await tid(page, 'goal-30').click();
  await tid(page, 'onboarding-next').click();
  await expect(tid(page, 'learn-screen')).toBeVisible();
}

/** Answers whatever question is on screen correctly, using the E2E answer marker. */
async function answerCurrent(page: Page) {
  const answer = (await tid(page, 'e2e-answer').textContent()) ?? '';
  if (await tid(page, 'staff-tap').count()) throw new Error('staff-tap questions are covered by unit tests');
  if (answer.includes(',')) {
    for (const m of answer.split(',')) await pressKey(page, m);
    return;
  }
  if (/^\d+$/.test(answer) && (await tid(page, `key-${answer}`).count())) {
    await pressKey(page, answer);
    return;
  }
  await tid(page, `choice-${answer}`).click();
}

test.describe('Oculus', () => {
  test('onboarding lands on the course', async ({ page }) => {
    await onboard(page);
    await expect(page.getByText('The Musical Alphabet').first()).toBeVisible();
    await expect(tid(page, 'xp-chip')).toContainText('0');
  });

  test('completes a full lesson with perfect accuracy and earns XP', async ({ page }) => {
    await onboard(page);
    await tid(page, 'continue-lesson').click();
    for (let guard = 0; guard < 40; guard++) {
      if (await tid(page, 'results').isVisible().catch(() => false)) break;
      if (await tid(page, 'teach-card').isVisible().catch(() => false)) {
        await tid(page, 'continue').click();
        continue;
      }
      await expect(tid(page, 'question')).toBeVisible();
      await answerCurrent(page);
      await expect(tid(page, 'feedback-correct')).toBeVisible();
      await tid(page, 'continue').click();
    }
    await expect(tid(page, 'results')).toBeVisible();
    await expect(page.getByText('Flawless!')).toBeVisible();
    await expect(page.getByText('First Steps')).toBeVisible(); // achievement toast
    await tid(page, 'results-continue').click();
    await expect(tid(page, 'xp-chip')).not.toHaveText('0');
    await expect(tid(page, 'streak-chip')).toContainText('1');
    // progress survives a reload (persisted storage)
    await page.reload();
    await expect(tid(page, 'learn-screen')).toBeVisible();
    await expect(tid(page, 'streak-chip')).toContainText('1');
  });

  test('wrong answers show an explanation and are reviewed again', async ({ page }) => {
    await onboard(page, 'some');
    await page.goto('/lesson/u1-lines');
    await tid(page, 'continue').click(); // teach card
    const answer = (await tid(page, 'e2e-answer').textContent()) ?? '';
    const wrong = ['C', 'D', 'E', 'F', 'G', 'A', 'B'].find((l) => l !== answer)!;
    await tid(page, `choice-${wrong}`).click();
    await expect(tid(page, 'feedback-wrong')).toBeVisible();
    await expect(page.getByText('Every Good Boy Does Fine')).toBeVisible();
  });

  test('key signature trainer runs a full set', async ({ page }) => {
    await onboard(page);
    await page.goto('/trainer/keysigs');
    await tid(page, 'opt-max-7').click();
    await tid(page, 'mode-set').click();
    await tid(page, 'trainer-start').click();
    for (let i = 0; i < 20; i++) {
      await answerCurrent(page);
      await tid(page, 'continue').click();
    }
    await expect(tid(page, 'results')).toBeVisible();
    await expect(page.getByText('New personal best!')).toBeVisible();
  });

  test('note-reading sprint counts down and scores', async ({ page }) => {
    await onboard(page);
    await page.goto('/trainer/notes');
    await tid(page, 'opt-clef-bass').click();
    await tid(page, 'trainer-start').click();
    await expect(tid(page, 'sprint-timer')).toBeVisible();
    for (let i = 0; i < 5; i++) {
      await answerCurrent(page);
      await page.waitForTimeout(400);
    }
    await expect(tid(page, 'sprint-score')).toContainText('5');
  });

  test('sight-reads a repertoire piece note by note', async ({ page }) => {
    await onboard(page);
    await page.goto('/practice');
    await tid(page, 'piece-clair-de-lune').click();
    await answerCurrent(page);
    await expect(tid(page, 'results')).toBeVisible();
    await expect(page.getByText('Concert ready!')).toBeVisible();
  });

  test('composes, saves and reloads a melody', async ({ page }) => {
    await onboard(page);
    await page.goto('/compose');
    await tid(page, 'compose-title').fill('E2E Etude');
    for (const m of [72, 74, 76, 77]) await pressKey(page, m);
    await tid(page, 'dur-w').click();
    await pressKey(page, 72);
    await tid(page, 'compose-save').click();
    await expect(page.getByText('Saved to your library.')).toBeVisible();
    await expect(page.getByText('Composer', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText('E2E Etude')).toBeVisible();
  });

  test('appearance can be switched and persists', async ({ page }) => {
    await onboard(page);
    await page.goto('/profile');
    const root = tid(page, 'profile-root');
    await expect(root).toBeVisible();
    const bg = () => root.evaluate((el) => getComputedStyle(el).backgroundColor);
    await tid(page, 'theme-dark').click();
    await expect.poll(bg).toBe('rgb(13, 17, 16)');
    await page.reload();
    await expect.poll(bg).toBe('rgb(13, 17, 16)');
    await tid(page, 'theme-light').click();
    await expect.poll(bg).toBe('rgb(245, 244, 239)');
  });

  test('accent colour can be changed and persists', async ({ page }) => {
    await onboard(page);
    // the XP chip is tinted with the accent colour
    const accent = () => tid(page, 'xp-chip').evaluate((el) => getComputedStyle(el).backgroundColor);
    const emerald = await accent();
    await page.goto('/profile');
    await tid(page, 'accent-ocean').click();
    await page.goto('/');
    await expect.poll(accent).not.toBe(emerald);
    const ocean = await accent();
    await page.reload();
    await expect.poll(accent).toBe(ocean);
  });
});
