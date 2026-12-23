import { test, expect } from '@playwright/test'
import { main, isFinale } from '../src/campaign.js'
import { stories } from '../src/stories.js'
import { reading } from '../src/sources.js'

const saveKey = 'omarchy-game:itihaas:journey'
const data = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), saveKey)
const errors = new WeakMap()
test.beforeEach(async ({ page }) => {
  const issues = []
  errors.set(page, issues)
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.url())
  })
  await page.goto('/')
})
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]))

async function play(page, s) {
  await expect(page.locator('#chapter-info h2')).toHaveText(s.title)
  for (const p of s.stops) {
    await expect(page.locator('.narrative h3')).toHaveText(p.prompt)
    await page.getByRole('button', { name: p.item, exact: true }).click()
  }
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.puzzle .bar .kicker')).toContainText(i + 1 + ' / 3')
    const p = s.stops[0].date
      ? s.stops[i]
      : await page
          .locator('.puzzle .note')
          .textContent()
          .then((text) => s.stops.find((p) => p.clue === text))
    await page
      .locator('.answers button')
      .filter({ hasText: p.date ? p.clue : p.item })
      .click()
  }
  if (isFinale(s)) {
    await expect(page.locator('.tiles')).toBeVisible()
    await page.click('[data-do=preview]')
    await expect(page.locator('.original')).toBeVisible()
    await page.keyboard.press('Escape')
    const { tiles } = (await data(page)).runs[s.id]
    for (let i = 0; i < tiles.length; i++) {
      const j = tiles.indexOf(i)
      if (i === j) continue
      await page.click('[data-tile="' + i + '"]')
      await page.click('[data-tile="' + j + '"]')
      ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
    }
  }
  await expect(page.locator('#over.show')).toBeVisible()
  await expect(page.locator('#results a')).toHaveAttribute('href', reading(s))
  expect((await data(page)).stars[s.id]).toBe(3)
}

test('complete every book from the beginning to the Constitution', async ({ page }) => {
  test.setTimeout(360000)
  await page.click('#begin')
  for (const s of main) {
    await test.step(s.title, async () => {
      await play(page, s)
      if (s !== main.at(-1)) await page.click('#advance')
    })
  }
  await expect(page.locator('#over-title')).toHaveText('Journey complete')
  await page.click('#advance')
  await expect(page.locator('#begin')).toContainText('Play Again')
})

test('touch layout, optional topic and the last painting', async ({ page }) => {
  test.setTimeout(45000)
  await page.setViewportSize({ width: 375, height: 667 })
  await page.click('#select')
  await page.click('[data-grade="9"]')
  await page.click('[data-id="ix-1"]')
  await play(
    page,
    stories.find((s) => s.optional),
  )
  await page.click('#advance')
  await expect(page.locator('#chapter-info')).toContainText('Class 10')
  await page.click('#hud button')
  await page.click('[data-grade="12"]')
  await page.click('[data-id="lehs3-12"]')
  await play(page, main.at(-1))
  await page.click('#advance')
  await expect(page.locator('.selector')).toBeVisible()
})

test('mistake, persistence, journal, pause, restart and source list', async ({ page }) => {
  await page.keyboard.press('Space')
  await page.getByRole('button', { name: 'Grain', exact: true }).click()
  await expect(page.locator('.narrative .lit')).toHaveCount(2)
  await page.getByRole('button', { name: 'Timeline', exact: true }).click()
  await expect(page.locator('#score')).toHaveText('1')
  await page.reload()
  await expect(page.locator('#begin')).toContainText('Continue Journey')
  await page.click('#begin')
  await expect(page.locator('.narrative h3')).toHaveText(main[0].stops[1].prompt)
  await page.click('#journal')
  await expect(page.locator('#popup')).toContainText(main[0].stops[0].story)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(page.locator('#paused')).toBeVisible()
  await page.click('#paused [data-do=restart]')
  await expect(page.locator('#score')).toHaveText('0')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.marker:focus')).toHaveCount(1)
  await page.keyboard.press('p')
  await page.click('#paused [data-do=home]')
  await page.click('footer button')
  await expect(page.locator('#popup details')).toHaveCount(7)
})
