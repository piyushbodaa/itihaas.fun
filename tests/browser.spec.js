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

import { films } from '../src/films.js'
import { quests } from '../src/quests.js'

async function play(page, s) {
  const q = quests[s.art - 1]
  await expect(page.locator('.film-name h2')).toHaveText(q.name)
  await expect(page.locator('.subtitle-track div')).toHaveText(films[s.art - 1].lines[0])
  await page.click('.skip')
  await expect(page.locator('#chapter-info h2')).toHaveText(s.title)
  await page.click('.touch-target')
  for (const kind of [q.first, q.second]) {
    await expect(page.locator('.board.' + kind)).toBeVisible()
    // Exercise the built-in assist. It must always advance a real move.
    const moves = await page.evaluate(() => {
      for (let n = 0; n < 36; n++) {
        if (document.querySelector('.board.solved')) return n
        document.querySelector('.nudge').click()
      }
      return -1
    })
    expect(moves, kind).toBeGreaterThan(0)
    await expect(page.locator('.board.' + kind)).toHaveCount(0)
  }
  await expect(page.locator('.choice p')).toHaveText(q.question)
  await page.getByRole('button', { name: q.answer, exact: true }).click()
  await expect(page.locator('#over.show')).toBeVisible()
  await expect(page.locator('#over-detail')).toContainText(q.ending)
  await expect(page.locator('#results a')).toHaveAttribute('href', reading(s))
  expect((await data(page)).stars[s.id]).toBe(3)
}

async function bonus(page, s) {
  await page.click('#extra')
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
    const tiles = await page.locator('[data-tile]').evaluateAll((nodes) =>
      nodes.map((n) => {
        const [x, y] = n.style.backgroundPosition.split(' ').map(parseFloat)
        return Math.round((x / 100) * (nodes.length / 2 - 1)) + (Math.round(y / 100) * nodes.length) / 2
      }),
    )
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
      if (s.art !== 47) await bonus(page, s)
      if (s !== main.at(-1)) await page.click('#advance')
    })
  }
  await expect(page.locator('#over-title')).toHaveText('Journey complete')
  await bonus(page, main.at(-1))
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
  await page.click('.skip')
  await page.click('#hud button')
  await page.click('[data-grade="12"]')
  await page.click('[data-id="lehs3-12"]')
  await play(page, main.at(-1))
  await page.click('#advance')
  await expect(page.locator('.selector')).toBeVisible()
})

test('a returning player gets the new introduction, guided moves, choices and saved stars', async ({
  page,
}) => {
  const s = main[0]
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({
          current: 'fees1-4',
          stars: { 'fees1-5': 3 },
          runs: {
            'fees1-4': {
              found: 0,
              matched: 0,
              misses: 0,
              order: [1, 0, 3, 2],
              prompts: [2, 1, 0],
              options: [0, 2, 1],
              tiles: [],
            },
          },
        }),
      ),
    saveKey,
  )
  await page.reload()
  await page.keyboard.press('Space')
  await expect(page.locator('.subtitle-track')).toContainText("I'm Mira")
  await page.click('.skip')
  await page.click('.guide .gold')
  await expect(page.locator('#score')).toHaveText('1')
  await page.reload()
  await page.click('#begin')
  await expect(page.locator('.dust canvas')).toBeVisible()
  const { x, y, width, height } = await page.locator('.dust canvas').boundingBox()
  await page.mouse.move(x + 18, y + height * 0.39)
  await page.mouse.down()
  await page.mouse.move(x + width - 18, y + height * 0.39, { steps: 8 })
  await page.mouse.move(x + 18, y + height * 0.6, { steps: 8 })
  await page.mouse.up()
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Plant seed ' + (i + 1) }).click()
  await page.click('#journal')
  await expect(page.locator('#popup')).toContainText(s.stops[0].story)
  await page.keyboard.press('Escape')
  await page.click('[data-do="rethink"]')
  await expect(page.locator('.choice p')).toHaveText(quests[0].retry)
  await page.click('[data-do="decide"]')
  const game = await data(page)
  expect(game.stars[s.id]).toBe(2)
  expect(game.stars['fees1-5']).toBe(3)
  await page.click('#advance')
  await page.keyboard.press('Escape')
  await page.click('[data-do=restart]')
  await page.click('.skip')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.touch-target:focus')).toHaveCount(1)
  await page.keyboard.press('p')
  await page.click('#paused [data-do=home]')
  await page.click('footer button')
  await expect(page.locator('#popup details')).toHaveCount(7)
})

test('a movie can be replayed, muted and paused, then yields control automatically', async ({ page }) => {
  await page.click('#begin')
  const video = page.locator('video')
  // Some open-source Chromium builds lack the H.264 codec.
  if (!(await video.evaluate((v) => v.canPlayType('video/mp4; codecs="avc1.42E01E"')))) {
    await expect(page.locator('.fallback')).toBeVisible()
    return
  }
  await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(0)
  await page.click('.toggle-film')
  await expect(video).toHaveJSProperty('paused', true)
  await page.click('#sound')
  await expect(video).toHaveJSProperty('muted', true)
  await page.click('.again')
  await expect(video).toHaveJSProperty('paused', false)
  await page.click('#pause')
  await expect(video).toHaveJSProperty('paused', true)
  await page.click('[data-do=resume]')
  await video.evaluate((v) => {
    v.currentTime = v.duration - 1.3
  })
  await expect(page.locator('.subtitle-track')).toContainText('Touch it')
  await expect(page.locator('.touch-target')).toBeVisible()
  await page.click('#pause')
  await page.click('#replay-story')
  await expect(video).toBeVisible()
})

test('when media fails the complete illustrated story still plays at the reader’s pace', async ({ page }) => {
  await page.route('**/film/**', (route) => route.abort())
  await page.click('#begin')
  await expect(page.locator('.fallback')).toBeVisible()
  for (const line of films[0].lines) {
    await expect(page.locator('.subtitle-track div')).toHaveText(line)
    await page.click('.toggle-film')
  }
  await expect(page.locator('.touch-target')).toBeVisible()
})

test('solve the boards using their visible controls on a phone', async ({ page }) => {
  test.setTimeout(75000)
  await page.setViewportSize({ width: 375, height: 667 })
  await page.click('#select')
  const open = async (s) => {
    await page.click('[data-grade="' + s.grade + '"]')
    await page.click('[data-id="' + s.id + '"]')
    await page.click('.skip')
    await page.click('.touch-target')
  }
  const map = () => page.click('#hud button')
  const part = (i) => page.locator('.board button[data-part="' + i + '"]')
  // Walk the paths as they are drawn, including backtracking from detours.
  const walk = async () => {
    const seen = new Set()
    for (let step = 0; step < 24; step++) {
      const here = await page.locator('.here').getAttribute('data-part')
      seen.add(here)
      if (here === '11') return
      const stops = await page
        .locator('.route button:enabled')
        .evaluateAll((nodes) => nodes.map((n) => [n.dataset.part, !!n.firstElementChild]))
      const move = stops.find(([i]) => !seen.has(i)) || stops.find(([, check]) => check)
      await part(move[0]).click()
      if (move[0] === '11') return
    }
    throw new Error('Could not reach the flag')
  }
  await open(stories[1])
  await walk()
  await expect(page.locator('.echo')).toBeVisible()
  // The small gold symbol on the pattern tells the player which icon to copy.
  while (await page.locator('.pattern .next').count()) {
    const icon = await page.locator('.pattern .next svg').innerHTML()
    const options = await page.locator('.echo button svg').evaluateAll((all) => all.map((s) => s.innerHTML))
    await part(options.indexOf(icon)).click()
  }
  await expect(page.locator('.choice')).toBeVisible()
  await map()
  await open(stories[2])
  for (let n = 0; n < 28; n++) {
    await page.locator('.waiting').click()
    if (!(await page.locator('.waiting').count())) break
  }
  await expect(page.locator('.press')).toBeVisible()
  await part(0).click()
  await part(0).click()
  await expect(page.locator('.choice')).toBeVisible()
  await map()
  await open(stories[4])
  // Inspect a pair of cards at a time. Matched symbols stay visible.
  for (let i = 0; i < 6; i++) {
    if (!(await page.locator('.pairs').count())) break
    if (await part(i).isDisabled()) continue
    for (let j = i + 1; j < 6; j++) {
      if (await part(j).isDisabled()) continue
      await part(i).click()
      await part(j).click()
      if (await part(i).isDisabled()) break
      await expect(part(i)).toHaveAttribute('aria-pressed', 'false')
    }
  }
  await expect(page.locator('.weave')).toBeVisible()
  for (const i of [0, 1, 2]) {
    const name = (await part(i).getAttribute('aria-label')).split(' · ')[1]
    await part(i).click()
    await page.getByRole('button', { name: new RegExp('Right .*' + name) }).click()
  }
  await expect(page.locator('.choice')).toBeVisible()
  await map()
  await open(stories[23])
  for (let n = 0; n < 4; n++) {
    const first = page.locator('.restore button:enabled').first()
    if (!(await first.count())) break
    const destination = Number((await first.getAttribute('aria-label')).split(' ').at(-1)) - 1
    await first.click()
    await part(destination).click()
  }
  await expect(page.locator('.press')).toBeVisible()
})

test('the intro can be watched separately without changing progress', async ({ page }) => {
  const before = await data(page)
  await page.click('[data-do=trailer]')
  await expect(page.locator('video')).toHaveAttribute('src', '/film/1.mp4')
  await page.click('.skip')
  await expect(page.locator('#begin')).toBeVisible()
  expect(await data(page)).toEqual(before)
})

test('a slow landscape never hides the first tap behind the dialogue', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  let release
  const slow = new Promise((resolve) => {
    release = resolve
  })
  await page.route('**/scenes/23.webp', async (route) => {
    await slow
    await route.continue()
  })
  try {
    await page.click('#select')
    await page.click('[data-grade="9"]')
    await page.click('[data-id="ix-1"]')
    await page.click('.skip')
    await expect(page.locator('.landscape')).toHaveJSProperty('naturalWidth', 0)
    await page.click('.touch-target')
    await expect(page.locator('.board.press')).toBeVisible()
  } finally {
    release()
  }
})
