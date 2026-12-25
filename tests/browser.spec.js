import { test, expect } from '@playwright/test'
import { stories } from '../src/stories.js'
import { films } from '../src/films.js'
import { quests } from '../src/quests.js'
import { reading } from '../src/sources.js'

import { layout } from '../src/world/expedition.js'
import { record } from './player.js'

const saveKey = 'omarchy-game:itihaas:journey'
const data = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), saveKey)
const errors = new WeakMap()
test.beforeEach(async ({ page }) => {
  const issues = []
  errors.set(page, issues)
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error' && msg.text().includes('THREE.')) issues.push(msg.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.url())
  })
  await page.goto('/')
})
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]))

// Replays recorded keyboard events. Only the browser clock is accelerated.
// The app has no debug API and every action goes through its regular controls.
async function rewind(page, flat) {
  await page.setViewportSize({ width: 640, height: 400 })
  await page.addInitScript(
    ({ flat }) => {
      const pending = new Map()
      let id = 0,
        t = performance.now() + 30000
      window.requestAnimationFrame = (fn) => {
        pending.set(++id, fn)
        return id
      }
      window.cancelAnimationFrame = (key) => pending.delete(key)
      window.advance = (keys = []) => {
        const event = (code, down) => {
          const key = code.startsWith('Key') ? code.at(-1).toLowerCase() : code
          document.body.dispatchEvent(
            new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, cancelable: true, code, key }),
          )
        }
        for (const code of keys) event(code, true)
        const batch = Array.from(pending.values())
        pending.clear()
        t += 101
        for (const fn of batch) fn(t)
        for (const code of keys) event(code, false)
      }
      if (flat) {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : original.call(this, name, ...args)
        }
      }
      localStorage.setItem('omarchy-game:itihaas:muted', 'true')
    },
    { flat },
  )
  await page.reload()
}

async function perform(page, s) {
  const result = await page.evaluate(
    async ({ frames, id, grade }) => {
      const get = (selector) => document.querySelector(selector)
      if (document.body.dataset.view === 'title') get('#select').click()
      else get('#over [data-do=chapters]').click()
      get('[data-grade="' + grade + '"]').click()
      get('[data-id="' + id + '"]').click()
      const movie = get('.film-name h2')?.textContent
      get('.skip').click()
      while (!get('.vista')) await new Promise((r) => setTimeout(r, 20))
      window.advance()
      const canvas = get('.vista')
      const renderer = canvas.hasAttribute('data-engine') ? 'webgl' : 'canvas'
      const gl = renderer === 'webgl' && canvas.getContext('webgl2')
      const sample = new Uint8Array(4)
      if (gl) {
        gl.readPixels(
          gl.drawingBufferWidth >> 1,
          gl.drawingBufferHeight >> 1,
          1,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          sample,
        )
        if (!sample.slice(0, 3).some(Boolean)) throw new Error('No colour at the centre of the opening frame')
      }
      const tasks = new Set()
      for (const [index, buttons] of frames.entries()) {
        // Sample the last playable frame before the results screen releases the map.
        if (!gl && index === frames.length - 1) {
          const ctx = canvas.getContext('2d')
          if (ctx.isContextLost?.()) throw new Error('Lost the overhead context in ' + id)
          const pixel = ctx.getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1)
          if (!pixel.data.slice(0, 3).some(Boolean))
            throw new Error('No colour in the overhead view of ' + id)
        }
        tasks.add(get('#field').dataset.verb)
        window.advance(buttons)
      }
      // Drain the GPU command queue before this tab can be closed.
      if (gl) {
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, sample)
        if (gl.isContextLost()) throw new Error('Lost the 3D context during the mission')
      }
      return {
        movie,
        renderer,
        tasks: [...tasks],
        ending: get('#over-detail').textContent,
        link: get('#results a')?.getAttribute('href'),
        view: document.body.dataset.view,
        objective: get('.objective h3')?.textContent,
        notice: get('.exchange p')?.textContent,
      }
    },
    { frames: record(s), id: s.id, grade: s.grade },
  )
  expect(result.view, JSON.stringify(result)).toBe('won')
  expect(result.tasks).toContain('recover')
  expect(result.movie).toBe(quests[s.art - 1].name)
  expect(result.ending).toContain(quests[s.art - 1].ending)
  expect(result.link).toBe(reading(s))
  return result.renderer
}
test('a player can walk up to the deer, interact and resume the new checkpoint', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 510 })
  await page.click('#begin')
  await page.click('.skip')
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'deer')
  await page.keyboard.down('w')
  await page.waitForFunction(() => Number(document.querySelector('#field').dataset.distance) < 3, null, {
    timeout: 14000,
  })
  await page.keyboard.up('w')
  await page.keyboard.press('e')
  await expect(page.locator('.exchange')).toBeVisible({ timeout: 12000 })
  await expect(page.locator('.exchange')).toContainText('timeline')
  await page.click('.exchange button')
  await page.keyboard.press('Escape')
  await expect(page.locator('#paused')).toBeVisible()
  await page.click('#paused [data-do=home]')
  await page.reload()
  await page.click('#begin')
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'trail')
  await expect(page.locator('.exchange')).toBeHidden()
  await page.click('#journal')
  await expect(page.locator('#popup')).toContainText('Rock shelter scout')
  await page.keyboard.press('Escape')
  await page.click('#pause')
  await page.click('#restart')
  await expect(page.locator('#restart')).toHaveText('Erase and restart')
  expect((await data(page)).runs['fees1-4'].leg).toBe(1)
  await page.click('#restart')
  await expect(page.locator('.film-name h2')).toHaveText('The missing pages')
})

test('mobile stick, action button and dialogue work with touch events', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(baseURL)
  const titleTools = await page.locator('#tools').boundingBox()
  await page.tap('#begin')
  await page.tap('.skip')
  const b = await page.locator('.stick').boundingBox()
  const session = await page.context().newCDPSession(page)
  const send = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2
  await send('touchStart', [{ x, y }])
  await send('touchMove', [{ x, y: y - 42 }])
  await page.waitForFunction(() => Number(document.querySelector('#field').dataset.distance) < 3, null, {
    timeout: 14000,
  })
  await send('touchEnd', [])
  await page.tap('[data-control=use]')
  await expect(page.locator('.exchange')).toContainText('deer', { timeout: 12000 })
  await page.tap('.exchange button')
  await expect(page.locator('.objective h3')).toContainText('Track')
  await page.tap('#pause')
  await page.tap('#paused [data-do=home]')
  expect(await page.locator('#tools').boundingBox()).toEqual(titleTools)
  await page.tap('#select')
  await page.tap('[data-grade="12"]')
  await page.tap('[data-id="lehs3-12"]')
  await expect(page.locator('.film-name h2')).toContainText('The last blank page')
  expect(errors).toEqual([])
  await page.close()
})
test('legacy chapters keep their stars and journal notes but start with the new briefing', async ({
  page,
}) => {
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          current: 'fees1-4',
          runs: { 'fees1-4': { order: [2, 3, 1, 0], found: 2, misses: 0, watched: true } },
          stars: { 'fees1-5': 3 },
        }),
      ),
    saveKey,
  )
  await page.reload()
  await page.click('#begin')
  await expect(page.locator('video')).toBeVisible()
  await page.click('.skip')
  await page.click('#journal')
  await expect(page.locator('.records')).toContainText(stories[0].stops[1].story)
  expect((await data(page)).stars['fees1-5']).toBe(3)
})
test('the gameplay trailer leaves the save untouched', async ({ page }) => {
  await page.click('[data-do=trailer]')
  await page.click('.skip')
  await expect(page.locator('#title')).toBeVisible()
  expect(await data(page)).toBeNull()
})
test('an unavailable trailer still previews the missions and returns to the menu', async ({ page }) => {
  await page.route('**/trailer.mp4', (route) => route.abort())
  await page.click('[data-do=trailer]')
  await expect(page.locator('.fallback')).toBeVisible()
  for (const role of ['scout', 'courier', 'fight']) {
    await expect(page.locator('video')).toHaveAttribute('poster', '/preview/' + role + '.jpg')
    await page.click('.toggle-film')
  }
  await expect(page.locator('#title')).toBeVisible()
  expect(await data(page)).toBeNull()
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
  await expect(page.locator('.vista')).toBeVisible()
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
  await expect(page.locator('.vista')).toBeVisible()
})

test('a mission link offers the right role and waits before changing the save', async ({ page }) => {
  await page.goto('/?mission=hees1-3')
  await expect(page.locator('#invitation')).toContainText('Hill fort courier')
  expect(await data(page)).toBeNull()
  await page.click('#begin')
  await expect(page.locator('.film-name h2')).toHaveText('The hill fort dispatch')
  await expect(page.locator('.film-name')).toContainText('Hill fort courier')
  await page.click('.skip')
  await expect(page.locator('.objective h3')).toContainText('dispatch')
  expect((await data(page)).current).toBe('hees1-3')
})

test('all classes and all of their mission roles are selectable', async ({ page }) => {
  await page.click('#select')
  for (let i = 6; i <= 12; i++) {
    await page.click('[data-grade="' + i + '"]')
    const list = stories.filter((s) => s.grade === i)
    await expect(page.locator('.list [data-id]')).toHaveCount(list.length)
    for (const s of list) await expect(page.locator('[data-id="' + s.id + '"]')).toContainText(s.title)
  }
  await page.click('#popup [data-do=sources]')
  await expect(page.locator('#popup details')).toHaveCount(7)
})

test('veil overlays scroll cleanly on small viewports, preserve focus, and enforce mobile HUD spacing', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 640 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const pageErrors = []
  page.on('pageerror', (e) => pageErrors.push(e.message))
  await page.goto(baseURL)

  // How to Play has dialog semantics, scrollable overflow, and reachable Got it button on 360x640.
  await page.tap('[data-do=help]')
  await expect(page.locator('#help')).toHaveAttribute('role', 'dialog')
  await expect(page.locator('#help')).toHaveAttribute('aria-modal', 'true')
  const helpOverflow = await page.locator('#help').evaluate((el) => getComputedStyle(el).overflowY)
  expect(helpOverflow).toBe('auto')
  await page.locator('#help [data-do=close-help]').scrollIntoViewIfNeeded()
  await page.tap('#help [data-do=close-help]')
  await expect(page.locator('#help')).toBeHidden()

  // Select Chapter preserves keyboard focus when switching class tabs.
  await page.click('#select')
  await page.click('#popup [data-grade="9"]')
  const focusedGrade = await page.evaluate(() => document.activeElement?.dataset?.grade)
  expect(focusedGrade).toBe('9')
  await page.click('#popup [data-do=close]')

  // Long header on ix-1 (scan) stays clear of #tools and shows only one Cast button.
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          current: 'ix-1',
          runs: { 'ix-1': { found: 0, leg: 0, misses: 0, relics: 0, watched: true } },
          stars: {},
        }),
      ),
    saveKey,
  )
  await page.reload()
  await page.tap('#begin')
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'scan')
  const ix1Layout = await page.evaluate(() => ({
    kickerRight: document.querySelector('#chapter-info .kicker').getBoundingClientRect().right,
    toolsLeft: document.getElementById('tools').getBoundingClientRect().left,
    useHidden: document.querySelector('[data-control=use]').hidden,
    castHidden: document.querySelector('[data-control=cast]').hidden,
    abBottom: document.querySelector('.abilities').getBoundingClientRect().bottom,
    guideTop: document.querySelector('.guide-key').getBoundingClientRect().top,
  }))
  expect(ix1Layout.kickerRight).toBeLessThanOrEqual(ix1Layout.toolsLeft)
  expect(ix1Layout.useHidden).toBe(true)
  expect(ix1Layout.castHidden).toBe(false)
  expect(ix1Layout.abBottom).toBeLessThanOrEqual(ix1Layout.guideTop)

  // Long choose question on kehs1-6 Act 3 stays clear of .fork banners.
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          current: 'kehs1-6',
          runs: { 'kehs1-6': { found: 2, leg: 9, misses: 0, relics: 0, watched: true } },
          stars: {},
        }),
      ),
    saveKey,
  )
  await page.reload()
  await page.tap('#begin')
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'choose')
  const chooseLayout = await page.evaluate(() => ({
    objBottom: document.querySelector('.objective').getBoundingClientRect().bottom,
    forkTop: document.querySelector('.fork').getBoundingClientRect().top,
  }))
  expect(chooseLayout.objBottom).toBeLessThan(chooseLayout.forkTop)
  expect(pageErrors).toEqual([])
  await page.close()
})

test('trailer labels, fallback replay, sail boost button, pause keyboard nav, and replay-story state preservation', async ({
  page,
}) => {
  // Trailer labels
  await page.click('[data-do=trailer]')
  await expect(page.locator('.cinema .again')).toHaveAttribute('aria-label', 'Replay trailer')
  await expect(page.locator('.cinema progress')).toHaveAttribute('aria-label', 'Trailer progress')
  await page.click('.cinema .skip')

  // Fallback cinema supports Replay from slide > 0
  await page.route('**/film/**', (route) => route.abort())
  await page.click('#begin')
  await expect(page.locator('.fallback')).toBeVisible()
  await expect(page.locator('.fallback .again')).toBeHidden()
  await page.click('.toggle-film')
  await expect(page.locator('.fallback .again')).toBeVisible()
  await page.click('.fallback .again')
  await expect(page.locator('.subtitle-track div')).toHaveText(films[0].lines[0])
  await page.click('.skip')

  // Pause menu ignores held W repeats and accidental W taps so Space resumes instead of restarting.
  await page.keyboard.down('w')
  await page.evaluate(() => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', repeat: true, bubbles: true }),
    )
  })
  await page.keyboard.press('Escape')
  await expect(page.locator('#paused')).toBeVisible()
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++)
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', repeat: true, bubbles: true }),
      )
  })
  await page.keyboard.up('w')
  await page.keyboard.press('w')
  await expect.poll(() => page.evaluate(() => document.activeElement?.dataset?.do)).toBe('resume')
  await page.keyboard.press('Space')
  await expect(page.locator('#paused')).toBeHidden()
  await expect(page.locator('#field')).toBeVisible()
  await expect(page.locator('.film-name')).toHaveCount(0)

  // Pause menu supports ArrowDown focus navigation and ignores Q outside Game Vibes
  await page.keyboard.press('Escape')
  await expect(page.locator('#paused')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => page.evaluate(() => document.activeElement?.dataset?.do)).toBe('replay-film')
  await page.keyboard.press('q')
  await expect(page.locator('#paused')).toBeVisible()

  // Replay story overlays without destroying the active 3D world beneath it
  await page.click('#replay-story')
  await expect(page.locator('#cinema-layer')).toBeVisible()
  await expect(page.locator('#field')).toBeHidden()
  await page.click('#cinema-layer .skip')
  await expect(page.locator('#cinema-layer')).toBeHidden()
  await expect(page.locator('#field')).toBeVisible()

  // Sail shows Boost on the Shift/dodge control and hides sword use button
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          current: 'gees1-5',
          runs: { 'gees1-5': { found: 0, leg: 0, misses: 0, relics: 0, watched: true } },
          stars: {},
        }),
      ),
    saveKey,
  )
  await page.reload()
  await page.click('#begin')
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'sail')
  await expect(page.locator('[data-control=dodge]')).toBeVisible()
  await expect(page.locator('[data-control=dodge] b')).toHaveText('Boost')
  await expect(page.locator('[data-control=use]')).toBeHidden()
  await expect(page.locator('[data-control=cast]')).toBeHidden()

  // Autoplay mute fallback updates #sound for the session without persisting muted across reloads.
  await page.addInitScript(() => {
    const origPlay = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (!this.muted) return Promise.reject(new DOMException('blocked', 'NotAllowedError'))
      return origPlay.call(this)
    }
  })
  await page.evaluate(() => localStorage.removeItem('omarchy-game:itihaas:muted'))
  await page.reload()
  await page.click('[data-do=trailer]')
  await expect(page.locator('#sound')).toHaveAttribute('aria-label', 'Enable sound')
  expect(await page.evaluate(() => localStorage.getItem('omarchy-game:itihaas:muted'))).toBeNull()
  await page.reload()
  await expect(page.locator('#sound')).toHaveAttribute('aria-label', 'Mute sound')
})

test('holding Enter at the end of a chapter does not skip the results screen', async ({ page }) => {
  await rewind(page, true)
  const s = stories[0]
  const frames = record(s)
  await page.evaluate(
    async ({ frames, id, grade }) => {
      document.querySelector('#select').click()
      document.querySelector('[data-grade="' + grade + '"]').click()
      document.querySelector('[data-id="' + id + '"]').click()
      document.querySelector('.skip').click()
      while (!document.querySelector('.vista')) await new Promise((r) => setTimeout(r, 20))
      window.advance()
      for (const buttons of frames) window.advance(buttons)
    },
    { frames, id: s.id, grade: s.grade },
  )
  await expect(page.locator('#over')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('advance')
  // Trusted repeated Enter keydowns (as when holding Enter across chapter end) must not click #advance.
  const cdp = await page.context().newCDPSession(page)
  for (let i = 0; i < 4; i++) {
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Enter',
      code: 'Enter',
      text: '\r',
      unmodifiedText: '\r',
      windowsVirtualKeyCode: 13,
      nativeVirtualKeyCode: 13,
      autoRepeat: true,
    })
  }
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Enter',
    code: 'Enter',
    windowsVirtualKeyCode: 13,
    nativeVirtualKeyCode: 13,
  })
  await cdp.detach()
  await page.evaluate(() => window.advance())
  await expect(page.locator('#over')).toBeVisible()
  await expect(page.locator('#over-title')).toHaveText(quests[0].name)
  // A fresh (non-repeat) Enter press advances to the next chapter.
  await page.keyboard.press('Enter')
  await expect(page.locator('#over')).toBeHidden()
})

// Start the page from a chosen checkpoint.
async function resume(page, id, run = {}, stars = {}) {
  await page.evaluate(
    ([key, id, run, stars]) =>
      localStorage.setItem(
        key,
        JSON.stringify({
          current: id,
          runs: { [id]: { found: 0, leg: 0, misses: 0, relics: 0, watched: true, ...run } },
          stars,
        }),
      ),
    [saveKey, id, run, stars],
  )
  await page.reload()
  await page.click('#begin')
  await expect(page.locator('.vista')).toBeVisible()
}

test('the journal opens from the keyboard, and Hindi layouts can move', async ({ page }) => {
  await resume(page, 'fees1-4')
  await page.keyboard.press('j')
  await expect(page.locator('#popup')).toContainText('Rock shelter scout')
  await page.keyboard.press('Escape')
  await expect(page.locator('#popup')).toBeHidden()
  await page.keyboard.press('Tab')
  await page.focus('#journal')
  await page.keyboard.press('Enter')
  await expect(page.locator('#popup')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#popup')).toBeHidden()
  // Focus is back on the button, but Space is a jump again.
  await page.keyboard.press('Space')
  await expect(page.locator('#popup')).toBeHidden()

  const start = Number(await page.getAttribute('#field', 'data-distance'))
  const key = (type) =>
    page.evaluate(
      (type) =>
        document.body.dispatchEvent(
          new KeyboardEvent(type, { key: 'ै', code: 'KeyW', bubbles: true, cancelable: true }),
        ),
      type,
    )
  await key('keydown')
  await expect
    .poll(async () => Number(await page.getAttribute('#field', 'data-distance')))
    .toBeLessThan(start - 1)
  await key('keyup')
})

test('losing the window pauses a mission, and two tabs keep both chapters', async ({ page, context }) => {
  const other = await context.newPage()
  await other.goto('/')
  await resume(page, 'fees1-4', { leg: 1 })
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.locator('#paused')).toBeVisible()
  await other.click('#select')
  await other.click('[data-grade="8"]')
  await other.click('[data-id="hees1-3"]')
  await expect.poll(async () => Object.keys((await data(page)).runs).sort()).toEqual(['fees1-4', 'hees1-3'])
  await page.click('[data-do=resume]')
  await page.click('#pause')
  await page.click('#restart')
  await page.click('#restart')
  await expect.poll(async () => (await data(page)).runs['fees1-4'].leg).toBe(0)
  expect(Object.keys((await data(page)).runs)).toContain('hees1-3')
})

test('a stalled film falls back to stills and can be resumed', async ({ page }) => {
  const mp4 = await page.evaluate(() =>
    document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'),
  )
  test.skip(!mp4, 'This Chromium build has no H.264 codec')
  await page.setViewportSize({ width: 360, height: 640 })
  await page.route('**/film/**', async (route) => {
    await new Promise((r) => setTimeout(r, 6500))
    await route.continue()
  })
  await page.click('#begin')
  await expect(page.locator('.fallback')).toBeVisible({ timeout: 9000 })
  // A tap on the picture still turns the page.
  await page.click('.shot video', { position: { x: 100, y: 60 } })
  await expect(page.locator('.subtitle-track div')).toHaveText(films[0].lines[1])
  await expect(page.locator('.play-film')).toBeVisible()
  expect(
    await page.evaluate(() => {
      const right = document.querySelector('.transport').getBoundingClientRect().right
      return [...document.querySelectorAll('.transport > *')].every(
        (el) => el.getBoundingClientRect().right <= right + 1,
      )
    }),
  ).toBe(true)
  await page.click('.play-film')
  await expect(page.locator('.fallback')).toHaveCount(0)
  await expect.poll(() => page.locator('video').evaluate((v) => v.currentTime)).toBeGreaterThan(0)
})

test('only the soundtrack in use keeps playing when volume is read-only, as on iOS', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLMediaElement.prototype, 'volume', { get: () => 1, set() {} })
    window.tracks = []
    const Native = window.Audio
    window.Audio = function (src) {
      const a = new Native(src)
      window.tracks.push(a)
      return a
    }
  })
  const playing = () =>
    page.evaluate(() => window.tracks.filter((a) => !a.paused).map((a) => a.src.split('/').pop()))
  await resume(page, 'fees1-4', { leg: 4 })
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'fight')
  await expect.poll(playing).toEqual(['shades.mp3'])
  await page.click('#pause')
  await page.click('#paused [data-do=home]')
  await page.click('#select')
  await page.click('[data-id="fees1-5"]')
  await page.click('.skip')
  await expect.poll(playing).toEqual(['hills.mp3'])
})

test('a save from another tab survives the trailer and title help', async ({ page, context }) => {
  const other = await context.newPage()
  await other.goto('/')
  const put = (leg) =>
    other.evaluate(
      ([key, leg]) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            current: 'fees1-4',
            runs: { 'fees1-4': { found: 0, leg, misses: 0, relics: 0, watched: true } },
            stars: {},
          }),
        ),
      [saveKey, leg],
    )
  await page.click('[data-do=trailer]')
  await put(1)
  await page.waitForTimeout(200)
  await page.click('.skip')
  await page.click('[data-do=help]')
  await put(2)
  await page.waitForTimeout(200)
  await page.click('[data-do=close-help]')
  await page.click('#begin')
  await expect(page.locator('#field')).toHaveAttribute('data-verb', 'choose')
  expect((await data(page)).runs['fees1-4'].leg).toBe(2)
})

test('ratings count retries, and the finale belongs to the run that completes the set', async ({ page }) => {
  await rewind(page, true)
  const s = stories[4]
  const leg = layout(s.art).steps.length - 1
  const frames = record(s, leg)
  const all = Object.fromEntries(stories.filter((c) => !c.optional).map((c) => [c.id, 3]))
  const { [s.id]: _, ...others } = all
  for (const [stars, fails, rating, title, next] of [
    [{}, 0, 'Perfect run', quests[4].name, 'Start class 7'],
    [{}, 2, 'All answers correct', quests[4].name, 'Start class 7'],
    [others, 0, 'Perfect run', 'Journey complete', 'Return to menu'],
    [all, 0, 'Perfect run', quests[4].name, 'Start class 7'],
  ]) {
    await page.evaluate(
      ([key, id, leg, fails, stars]) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            current: id,
            runs: { [id]: { found: 2, leg, misses: 0, relics: 0, fails, watched: true } },
            stars,
          }),
        ),
      [saveKey, s.id, leg, fails, stars],
    )
    await page.reload()
    await page.evaluate(async (frames) => {
      document.querySelector('#begin').click()
      while (!document.querySelector('.vista')) await new Promise((r) => setTimeout(r, 20))
      window.advance()
      for (const keys of frames) window.advance(keys)
    }, frames)
    await expect(page.locator('#over')).toBeVisible()
    await expect(page.locator('#over-best')).toContainText(rating)
    await expect(page.locator('#over-title')).toHaveText(title)
    await expect(page.locator('#advance')).toHaveText(next)
  }
})

test('a warning survives the results transition when storage first fails on completion', async ({ page }) => {
  await rewind(page, true)
  await page.evaluate((slot) => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === slot && Object.keys(JSON.parse(value).stars).length)
        throw new DOMException('full', 'QuotaExceededError')
      return write.call(this, key, value)
    }
  }, saveKey)
  await perform(page, stories[0])
  await expect(page.locator('#notice')).toContainText('Storage unavailable')
  await expect(page.locator('#save-warning')).toBeVisible()
  expect((await data(page)).stars).toEqual({})
  await page.evaluate(() => document.querySelector('#over [data-do=home]').click())
  await expect(page.locator('#journey-progress')).toContainText('1 / 46')
})

test('Tab stays inside the paused menu after a backdrop click', async ({ page }) => {
  await page.click('[data-do=trailer]')
  await page.click('#pause')
  await page.mouse.click(2, 2)
  await page.keyboard.press('Shift+Tab')
  await expect(page.locator('#paused [data-do=home]')).toBeFocused()
  await page.mouse.click(2, 2)
  await page.keyboard.press('Tab')
  await expect(page.locator('#paused [data-do=resume]')).toBeFocused()
})

test('answer cards and actions keep clear of each other on touch screens', async ({ browser, baseURL }) => {
  for (const [width, height] of [
    [360, 640],
    [667, 375],
    [740, 360],
    [844, 390],
    [1024, 768],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    await page.goto(baseURL)
    await resume(page, 'jess3-5', { leg: 1 })
    await expect(page.locator('.fork')).toBeVisible()
    const clashes = await page.evaluate(() => {
      const box = (el) => el.getBoundingClientRect()
      const cards = [...document.querySelectorAll('.fork > div')]
      const rest = [...document.querySelectorAll('.stick, .vitals, .objective, [data-control]:not([hidden])')]
      const hit = (a, b) =>
        a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
      return cards.flatMap((c) =>
        rest.filter((r) => hit(box(c), box(r))).map((r) => r.className || r.dataset.control),
      )
    })
    expect(clashes, width + 'x' + height).toEqual([])
    await page.close()
  }
})

test('a gamepad can start, pause and resume, and a wrong mission link says so', async ({ page }) => {
  await page.addInitScript(() => {
    window.pad = { axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }
    // Some WebViews expose an array-like list with empty slots and no Array methods.
    navigator.getGamepads = () => ({ 0: null, 1: window.pad, length: 2 })
  })
  const press = async (i) => {
    await page.evaluate((i) => (window.pad.buttons[i].pressed = true), i)
    await page.waitForTimeout(120)
    await page.evaluate((i) => (window.pad.buttons[i].pressed = false), i)
    await page.waitForTimeout(120)
  }
  await page.goto('/?mission=nope')
  await expect(page.locator('#invitation')).toContainText('Mission not found')
  await press(0)
  await expect(page.locator('.film-name')).toBeVisible()
  await press(9)
  await expect(page.locator('#paused')).toBeVisible()
  await press(9)
  await expect(page.locator('#paused')).toBeHidden()

  // The A press that resumes a mission is not also a jump.
  await resume(page, 'fees1-4')
  await page.evaluate(() => {
    window.tones = []
    const set = AudioParam.prototype.setValueAtTime
    AudioParam.prototype.setValueAtTime = function (value, t) {
      window.tones.push(value)
      return set.call(this, value, t)
    }
  })
  const JUMP = 151
  await press(9)
  await expect(page.locator('#paused')).toBeVisible()
  await press(0)
  await expect(page.locator('#paused')).toBeHidden()
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.tones)).not.toContain(JUMP)
  await press(0)
  await expect.poll(() => page.evaluate(() => window.tones)).toContain(JUMP)
})

// Navigation, storage and media regressions from the live site review.
test('focused dialogue ignores early Enter and Space presses, then accepts either key', async ({ page }) => {
  await rewind(page, true)
  for (const key of ['Enter', 'Space', 'NumpadEnter']) {
    await page.evaluate((key) => {
      const run = { found: 0, leg: 1, misses: 0, watched: true, speech: true }
      localStorage.setItem(key, JSON.stringify({ current: 'fees1-4', runs: { 'fees1-4': run } }))
    }, saveKey)
    await page.reload()
    await page.focus('#begin')
    await page.keyboard.press('Enter')
    await expect(page.locator('.vista')).toBeAttached()
    await page.evaluate(() => window.advance())
    const button = page.locator('.exchange button')
    await expect(button).toBeFocused()
    await page.keyboard.press(key)
    await page.evaluate(() => window.advance())
    await expect(button).toBeVisible()
    await page.evaluate(() => {
      for (let i = 0; i < 6; i++) window.advance()
    })
    await page.keyboard.press(key)
    await page.evaluate(() => window.advance())
    await expect(button).toBeHidden()
  }
})

test('chapter thumbnails preserve the source aspect ratio and match their markup', async ({ page }) => {
  await page.click('#select')
  const cover = page.locator('[data-id="fees1-4"] img')
  const sizes = await cover.evaluate(async (img) => {
    const original = new Image()
    original.src = '/scenes/1.webp'
    await Promise.all([img.decode(), original.decode()])
    return {
      height: img.naturalHeight,
      expected: Math.round((img.naturalWidth * original.naturalHeight) / original.naturalWidth),
      declared: Number(img.getAttribute('height')),
    }
  })
  expect(sizes.height).toBe(sizes.expected)
  expect(sizes.declared).toBe(sizes.height)
})

test('another tab updates the chapter picker while notes or sources are open', async ({ page, context }) => {
  const other = await context.newPage()
  await other.goto('/')
  const setStars = (stars) =>
    other.evaluate(([key, stars]) => localStorage.setItem(key, JSON.stringify({ stars })), [saveKey, stars])
  await page.setViewportSize({ width: 360, height: 640 })
  await page.click('#select')
  await page.click('[data-grade="12"]')
  await page.click('#popup [data-do=sources]')
  await setStars({ 'lehs3-12': 1 })
  await expect(page.locator('#journey-progress')).toContainText('1 / 46')
  await page.click('#popup [data-do=back]')
  await expect(page.locator('.bar[role=status]')).toContainText('1 / 12 complete')
  const notes = page.locator('[data-notes="lehs3-12"]')
  await notes.scrollIntoViewIfNeeded()
  const position = await page.locator('.list').evaluate((el) => el.scrollTop)
  await notes.click()
  await setStars({ 'lehs3-12': 3, 'lehs3-11': 2 })
  await expect(page.locator('#journey-progress')).toContainText('2 / 46')
  await page.keyboard.press('Escape')
  await expect(notes).toBeFocused()
  await expect(page.locator('.list')).toHaveJSProperty('scrollTop', position)
  await expect(page.locator('[data-id="lehs3-12"] .stars')).toHaveAttribute('aria-label', '3 out of 3 stars')
  await expect(page.locator('.totals')).toContainText('2 of 46')
})

test('save warnings stay clear of the title controls and footer on small screens', async ({ page }) => {
  await page.evaluate(
    (key) => localStorage.setItem(key, JSON.stringify({ stars: { 'fees1-4': 3 } })),
    saveKey,
  )
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  for (const mode of ['/?storage=full', '/?practice#seed=1']) {
    await page.goto(mode)
    await page.click('#begin')
    await page.click('#pause')
    await page.click('#paused [data-do=home]')
    await expect(page.locator('#save-warning')).toBeVisible()
    if (!mode.includes('#seed')) await expect(page.locator('#journey-progress')).toBeVisible()
    for (const [width, height] of [
      [320, 480],
      [320, 568],
      [390, 844],
      [568, 320],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height })
      const overlaps = await page.evaluate(async () => {
        await document.fonts.ready
        const warning = document.querySelector('#save-warning').getBoundingClientRect()
        return ['#title footer', '#tools', '.menu'].filter((selector) => {
          const box = document.querySelector(selector).getBoundingClientRect()
          return (
            box.left < warning.right &&
            warning.left < box.right &&
            box.top < warning.bottom &&
            warning.top < box.bottom
          )
        })
      })
      expect(overlaps, mode + ' ' + width + 'x' + height).toEqual([])
    }
  }
})

test('find a mission across classes, review restored notes and return to the same search', async ({
  page,
}) => {
  await page.evaluate(
    (key) => localStorage.setItem(key, JSON.stringify({ stars: { 'hees1-3': 2 } })),
    saveKey,
  )
  await page.reload()
  await page.click('#select')
  await page.focus('[data-grade="6"]')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-grade="7"]')).toBeFocused()
  const search = page.getByRole('searchbox')
  await search.fill('not a chapter')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toBeFocused()
  await search.fill('Hill fort courier')
  await expect(page.locator('.list [data-id]')).toHaveCount(1)
  await expect(page.locator('[data-id="hees1-3"] img')).toHaveAttribute('src', '/thumbs/15.webp')
  const notes = page.locator('[data-notes="hees1-3"]')
  await notes.click()
  await expect(page.locator('.records')).toContainText(stories[14].stops[2].story)
  await page.keyboard.press('Escape')
  await expect(notes).toBeFocused()
  await expect(search).toHaveValue('Hill fort courier')
  await page.click('#popup [data-do="sources"]')
  await page.click('[data-do="back"]')
  await expect(search).toHaveValue('Hill fort courier')
  expect(await data(page)).toEqual({ stars: { 'hees1-3': 2 } })
  await page.click('[data-id="hees1-3"]')
  await expect(page.locator('.film-name h2')).toHaveText('The hill fort dispatch')
})

test('help returns to the journal, and selecting the active chapter preserves the scene', async ({
  page,
}) => {
  await resume(page, 'fees1-4', { relics: 1 })
  const canvas = await page.locator('.vista').elementHandle()
  await expect(page.locator('#score')).toHaveText('1')
  await page.keyboard.press('j')
  const button = page.locator('#popup [data-do=help]')
  await button.click()
  await expect(page.locator('#help')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await expect(page.locator('.records')).toContainText(stories[0].stops[0].story)
  await page.keyboard.press('j')
  await expect(page.locator('#popup')).toBeHidden()
  await page.click('#hud [data-do=chapters]')
  await page.click('[data-id="fees1-4"]')
  await expect(page.locator('#popup')).toBeHidden()
  expect(await canvas.evaluate((el) => el.isConnected)).toBe(true)
})

test('film seeking works from the keyboard while paused without moving into the game', async ({ page }) => {
  await page.click('#begin')
  const video = page.locator('video')
  if (!(await video.evaluate((v) => v.canPlayType('video/mp4; codecs="avc1.42E01E"')))) {
    await expect(page.locator('.fallback')).toBeVisible()
    return
  }
  await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(0)
  await page.click('.toggle-film')
  const seek = page.getByRole('slider', { name: 'Seek story' })
  await seek.focus()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeCloseTo(5, 1)
  await expect(video).toHaveJSProperty('paused', true)
  await expect(seek).toHaveAttribute('aria-valuetext', /^0:05/)
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.subtitle-track div')).toHaveText(films[0].lines[0])
})

test('changing views preserves the mission and respects the saved preference', async ({ page }) => {
  await resume(page, 'fees1-4')
  await expect(page.locator('.vista')).toHaveAttribute('data-engine', /three/i)
  const before = await data(page)
  await page.click('#pause')
  await page.click('#change-view')
  await expect(page.locator('.vista')).toHaveAttribute('aria-label', 'Overhead mission view')
  await page.reload()
  await page.click('#begin')
  await expect(page.locator('.vista')).toHaveAttribute('aria-label', 'Overhead mission view')
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => /three-(renderer|core)-/.test(r.name)),
    ),
  ).toBe(false)
  await page.click('#pause')
  await page.click('#change-view')
  await expect(page.locator('.vista')).toHaveAttribute('data-engine', /three/i)
  expect(await data(page)).toEqual(before)
})

test('a missing 3D bundle still leaves an interactive overhead mission', async ({ page }) => {
  await page.route(/\/assets\/view-[^/]+\.js$|\/world\/view\.js/, (route) => route.abort())
  await page.click('#begin')
  await page.click('.skip')
  await expect(page.locator('.vista')).toHaveAttribute('aria-label', 'Overhead mission view')
  await page.keyboard.down('w')
  await expect.poll(async () => Number(await page.getAttribute('#field', 'data-distance'))).toBeLessThan(7)
  await page.keyboard.up('w')
})

test('storage failures and unavailable gamepads do not block play or lose in-tab progress', async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.getGamepads = () => {
      throw new DOMException('disallowed', 'SecurityError')
    }
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await page.goto('/?test=storage#palette=null')
  await page.click('#begin')
  await page.click('.skip')
  await expect(page.locator('.vista')).toBeVisible()
  await page.click('#pause')
  await expect(page.locator('#save-warning')).toBeVisible()
  await expect(page.locator('#save-warning')).toContainText('only in this tab')
  await page.click('#paused [data-do=home]')
  await expect(page.locator('#begin')).toContainText('Continue Journey')
  await page.click('#begin')
  await expect(page.locator('.vista')).toBeVisible()
  expect(await data(page)).toBeNull()
})

// Run the accelerated renders last so they do not compete with real-time input tests.
test('play all 47 missions and save every chapter when WebGL is unavailable', async ({ page }) => {
  test.setTimeout(240000)
  await rewind(page, true)
  for (const s of stories) expect(await perform(page, s)).toBe('canvas')
  const save = await data(page)
  expect(Object.keys(save.stars).length).toEqual(47)
  expect(save.current).toBe(null)
  expect(save.runs).toEqual({})
})
test('3D renderer plays a full mission and can replay it', async ({ page }) => {
  test.setTimeout(process.env.RENDER_CHAPTERS ? 720000 : 420000)
  await rewind(page, false)
  const which = process.env.RENDER_CHAPTERS?.split(',').map(Number) || [1]
  for (const n of which) {
    expect(await perform(page, stories[n - 1])).toBe('webgl')
    if (process.env.RENDER_CHAPTERS) console.log('Finished mission', n)
  }
  expect(
    await page.evaluate(() => {
      document.querySelector('#over [data-do=restart]').click()
      return document.querySelector('.film-name h2').textContent
    }),
  ).toBe(quests[which.at(-1) - 1].name)
})
