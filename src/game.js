// Browser version of the Game Vibes frame. The actions are semantic buttons so
// the game is also playable on touch screens and with WebGL disabled.
import { stories } from './stories.js'
import { main, lookup, nextChapter, fresh, stamp, loadGame, choose, complete, solved } from './campaign.js'
import { grades, cbse, base, books, reading, unitLabel } from './sources.js'
import { seal, icon } from './symbols.js'

const NAME = 'itihaas'
const PALETTE = themed({
  mode: 'dark',
  background: '#1a1b26',
  foreground: '#a9b1d6',
  accent: '#7aa2f7',
  muted: '#414868',
  red: '#f7768e',
  green: '#9ece6a',
  yellow: '#e0af68',
  blue: '#7aa2f7',
  magenta: '#ad8ee6',
  cyan: '#449dab',
  orange: '#eb927b',
})
const formatScore = (value) => Math.floor(value).toLocaleString()
const KEY_REPEAT = true // true: a held move key repeats, for cursors on boards and cards

// omarchy-games-vibes-launch opens the game as index.html#palette=<the current theme as JSON>, and
// `omarchy agent look page --theme` does the same for another theme. #seed=1 replays the same round.
function launchParam(name) {
  return new URLSearchParams(location.hash.slice(1)).get(name)
}

function themed(fallback) {
  let current = {}
  try {
    current = JSON.parse(launchParam('palette') ?? '{}')
  } catch {}
  const palette = { ...fallback }
  for (const key of Object.keys(fallback)) {
    const value = current[key]
    if (key === 'mode' ? value === 'light' || value === 'dark' : /^#[0-9a-f]{6}$/i.test(value ?? ''))
      palette[key] = value
  }
  return palette
}

for (const [key, value] of Object.entries(PALETTE))
  document.documentElement.style.setProperty(`--${key}`, value)

// Saved data. Storage can fail or hold junk; the game must still run.
const saved = {
  get(key, fallback) {
    if (FIXED_SEED) return fallback
    try {
      const v = JSON.parse(localStorage.getItem(`omarchy-game:${NAME}:${key}`))
      return v ?? fallback
    } catch {
      return fallback
    }
  },
  set(key, value) {
    if (FIXED_SEED) return
    try {
      localStorage.setItem(`omarchy-game:${NAME}:${key}`, JSON.stringify(value))
    } catch {}
  },
  remove(key) {
    try {
      localStorage.removeItem(`omarchy-game:${NAME}:${key}`)
    } catch {}
  },
}

// Seeded randomness, so #seed=1 plays the same round on every run.
const FIXED_SEED = launchParam('seed') !== null
let _seed = Number(launchParam('seed') ?? Date.now()) >>> 0
function random() {
  _seed = (_seed + 0x6d2b79f5) >>> 0
  let t = Math.imul(_seed ^ (_seed >>> 15), _seed | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// Keys. isHeld() is what is down now. wasPressed() is what went down since it was last asked: once per
// frame for the screens, and once per simulation step inside update(), so a press is never lost or doubled.
const ACTIONS = {
  left: ['ArrowLeft', 'a'],
  right: ['ArrowRight', 'd'],
  up: ['ArrowUp', 'w'],
  down: ['ArrowDown', 's'],
  action: ['Space', 'Enter'],
  pause: ['Escape', 'p'],
  leave: ['q'],
  mute: ['m'],
  help: ['/', '?'],
}
const keyBinding = (event) => {
  const key = event.key.toLowerCase()
  return /^[a-z/?]$/.test(key) ? key : event.code
}
const _held = new Map(),
  _pressed = new Set(),
  _stepPressed = new Set()
let _inStep = false
const wasPressed = (action) => ACTIONS[action].some((key) => (_inStep ? _stepPressed : _pressed).has(key))
addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || $('popup').open) return
  if (['Space', 'Enter'].includes(event.code) && event.target.closest('button,a')) return
  const key = (event.repeat && _held.get(event.code)) || keyBinding(event)
  if (Object.values(ACTIONS).flat().includes(key)) event.preventDefault()
  const moving = ['left', 'right', 'up', 'down'].some((action) => ACTIONS[action].includes(key))
  if (!event.repeat || (KEY_REPEAT && moving)) {
    _pressed.add(key)
    _stepPressed.add(key)
  }
  _held.set(event.code, key)
  _unlockSound()
})
addEventListener('keyup', (event) => _held.delete(event.code))
addEventListener('blur', () => _held.clear())

// Sound, synthesized so the game stays one file. Browsers allow it only after a key press or click.
let _audio = null,
  _muted = saved.get('muted', false)
function _unlockSound() {
  try {
    _audio ??= new AudioContext()
    _audio.resume()
  } catch {}
}
function sound(freq = 440, seconds = 0.1, type = 'square', slideTo = freq, volume = 0.15) {
  if (_muted || _audio?.state !== 'running') return
  const t = _audio.currentTime,
    osc = _audio.createOscillator(),
    gain = _audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + seconds)
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  osc.connect(gain).connect(_audio.destination)
  osc.start(t)
  osc.stop(t + seconds)
}
const $ = (id) => document.getElementById(id)
let state = 'title',
  score = 0
let _helpFrom = 'title'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const popup = $('popup')
const data = loadGame(saved.get('journey', null))
const save = () => saved.set('journey', data)
const image = (s) => '/scenes/' + s.art + '.webp'
const countDone = (list) => list.filter((s) => data.stars[s.id]).length
const backdrop = $('backdrop')
const seededUI = new URLSearchParams(location.hash.slice(1)).has('palette')
let chapter,
  run,
  selected = null,
  feedbackTimer,
  noticeTimer,
  busy = false
let soundWasOn = !_muted
let cursor = -1
let confetti

function stars(n) {
  return (
    '<span class="stars" aria-label="' +
    n +
    ' out of 3 stars">' +
    [1, 2, 3].map((i) => `<span class="${i <= n ? 'lit' : ''}">${icon('star')}</span>`).join('') +
    '</span>'
  )
}
function outside(url, label) {
  return `<a href="${url}" rel="noopener" target="_blank">${label} ${icon('link')}</a>`
}

function tell(message) {
  clearTimeout(noticeTimer)
  $('notice').textContent = message
  $('notice').classList.toggle('visible', Boolean(message))
  noticeTimer = setTimeout(() => $('notice').classList.remove('visible'), 1600)
}

function begin(s, restart = false) {
  clearTimeout(feedbackTimer)
  busy = false
  tell('')
  if (popup.open) popup.close()
  chapter = s
  data.current = s.id
  if (restart) delete data.runs[s.id]
  startRound()
}

function home() {
  clearTimeout(feedbackTimer)
  busy = false
  if (popup.open) popup.close()
  tell('')
  show('title')
}

function reset() {
  chapter ??= lookup(data.current) || main[0]
  run = data.runs[chapter.id] ??= fresh(chapter, random)
  selected = null
  backdrop.style.backgroundImage = 'url(' + image(chapter) + ')'
  $('chapter-info').innerHTML =
    `<div class="kicker">Class ${chapter.grade} · ${unitLabel(chapter)}</div><h2>${chapter.title}</h2>`
  $('paused').querySelector('.leave').hidden = !(seededUI && history.length > 1)
  save()
  render()
}

function render() {
  cursor = -1
  score = run.found
  $('score').textContent = score
  const field = $('field')
  field.className = run.found === 3 ? 'puzzling' : 'exploring'
  if (run.found < 3) {
    const stop = chapter.stops[run.found]
    const names = [...chapter.stops.map((p) => p.item), ...chapter.decoys]
    field.innerHTML = `<div class="markers count-${names.length}">
      ${run.order
        .map(
          (
            index,
            slot,
          ) => `<button class="marker spot${slot} ${index < run.found ? 'collected' : ''}" data-index="${index}" ${index < run.found ? 'disabled' : ''}>
        <i>${index < run.found ? icon('check') : '<b></b>'}</i>
        <span>${names[index]}</span></button>`,
        )
        .join('')}
      </div>
      <article class="narrative">
        <div class="bar"><span class="kicker">Clue ${run.found + 1} / 3</span>${stars(stamp(run))}
          <button data-do="journal" class="quiet hint">${icon('compass')} Hint</button></div>
        <p>${stop.story}</p>
        <h3>${stop.prompt}</h3>
      </article>`
  } else if (run.matched < 3) {
    const chronological = chapter.stops[0].date
    const step = run.prompts[run.matched]
    const sorted = run.prompts.slice(0, run.matched)
    field.innerHTML = `<section class="panel puzzle">
      <div class="bar"><span class="kicker">Final puzzle · ${run.matched + 1} / 3</span>${stars(stamp(run))}</div>
      <h2>${chronological ? 'Restore the timeline' : 'Match the evidence'}</h2>
      <p class="mission">${chronological ? 'Select the events from earliest to latest.' : 'Which discovery belongs with this note?'}</p>
      ${chronological ? '' : `<p class="note">${chapter.stops[step].clue}</p>`}
      <div class="answers">${run.options
        .map((i) => {
          const p = chapter.stops[i]
          return `<button data-index="${i}" ${sorted.includes(i) ? 'disabled' : ''}>
        ${sorted.includes(i) ? icon('check') : icon('compass')} ${chronological ? p.clue : p.item}
        ${sorted.includes(i) ? '<strong>' + (p.date || 'Matched') + '</strong>' : ''}</button>`
        })
        .join('')}</div>
      <button class="quiet" data-do="journal">${icon('book')} Review journal</button>
    </section>`
  } else {
    const cols = run.tiles.length / 2
    field.innerHTML = `<section class="panel puzzle mosaic"><div class="kicker">Class ${chapter.grade} finale</div>
      <h2>Restore the painting</h2><p class="mission">Choose two tiles to swap. Rebuild the scene.</p>
      <div class="tiles" style="--cols:${cols}">${run.tiles
        .map(
          (piece, i) =>
            `<button data-tile="${i}" aria-label="Tile ${i + 1}" aria-pressed="${i === selected}" style="background-image:url('${image(chapter)}');background-position:${((piece % cols) * 100) / (cols - 1)}% ${piece < cols ? 0 : 100}%"></button>`,
        )
        .join('')}</div>
      <button class="quiet" data-do="preview">${icon('map')} View original</button></section>`
  }
  field.scrollTop = 0
}

function swap(i) {
  if (selected === null) {
    selected = i
    $('field').querySelectorAll('[data-tile]')[i].setAttribute('aria-pressed', 'true')
    sound(400, 0.14, 'sine')
    return
  }
  const tiles = run.tiles
  ;[tiles[i], tiles[selected]] = [tiles[selected], tiles[i]]
  selected = null
  sound(550, 0.2, 'sine', 710)
  render()
  if (solved(run)) finish()
  else save()
}

function pick(node) {
  if (state !== 'playing' || busy || node.disabled) return
  if (node.dataset.tile !== undefined) return swap(Number(node.dataset.tile))
  const idx = Number(node.dataset.index)
  const exploring = run.found < 3
  const ok = choose(run, idx)
  busy = true
  node.classList.add(ok ? 'right' : 'wrong')
  if (ok) {
    sound(540 + idx * 80, 0.46, 'sine', 780, 0.1)
    setTimeout(() => sound(900, 0.4, 'sine', 1080, 0.06), 100)
    if (exploring) {
      tell('Journal updated · ' + chapter.stops[idx].item)
      score = run.found
    } else if (chapter.stops[idx].date) {
      tell(chapter.stops[idx].date + ' · ' + chapter.stops[idx].clue)
    }
  } else {
    sound(215, 0.22, 'triangle', 118, 0.08)
    tell(exploring ? 'Try another marker. Your journal has a hint.' : 'Check your journal and try again.')
  }
  if (solved(run)) return finish()
  save()
  feedbackTimer = setTimeout(
    () => {
      busy = false
      if (ok) render()
      else {
        node.classList.remove('wrong')
        $('field').querySelector('.stars').outerHTML = stars(stamp(run))
      }
    },
    reducedMotion.matches ? 60 : ok ? 480 : 320,
  )
}

function finish() {
  busy = false
  complete(data, chapter)
  save()
  tell('')
  const total = countDone(main)
  const won = total === main.length
  const next = nextChapter(chapter)
  score = 3
  endRound(true, {
    title: won ? 'Journey complete' : 'Chapter complete',
    detail: won
      ? 'From the first stone tools to the making of the Constitution, all 46 chapters are restored.'
      : chapter.title,
  })
  $('stars').innerHTML = stars(stamp(run))
  $('over-best').textContent =
    `${total} / ${main.length} chapters · ${run.misses === 0 ? 'Perfect run' : 'Best ' + data.stars[chapter.id] + ' / 3'}`
  $('results').innerHTML =
    chapter.stops.map((p) => `<div><b>${p.date || p.item}</b><span>${p.clue}</span></div>`).join('') +
    outside(reading(chapter), chapter.optional ? 'CBSE outline' : 'Read the NCERT chapter')
  $('advance').textContent = won
    ? 'Return to menu'
    : next
      ? next.grade === chapter.grade
        ? 'Next chapter'
        : 'Start class ' + next.grade
      : 'Find missed chapters'
  if (next) new Image().src = image(next)
  confetti?.()
  ;[523, 659, 784, 1046].forEach((hz, i) => setTimeout(() => sound(hz, 0.8, 'sine', hz, 0.09), i * 115))
}

function dialog(label, html, cls = '') {
  _pressed.clear()
  _stepPressed.clear()
  popup.className = 'panel ' + cls
  popup.innerHTML = `<div class="dialog-heading"><h2 id="popup-title">${label}</h2>
    <button class="circle" aria-label="Close" data-do="close">${icon('close')}</button></div>${html}`
  if (!popup.open) popup.showModal()
  popup.scrollTop = 0
}

function chapters(grade) {
  const list = stories.filter((s) => s.grade === grade)
  const compulsory = list.filter((s) => !s.optional)
  dialog(
    'Select chapter',
    `
    <div class="classes">${grades
      .map(
        (_, i) =>
          `<button data-grade="${i + 6}" aria-label="Class ${i + 6}" aria-pressed="${grade === i + 6}"><span>Class </span>${i + 6}</button>`,
      )
      .join('')}</div>
    <div class="bar"><h3>${grades[grade - 6]}</h3><span>${countDone(compulsory)} / ${compulsory.length} complete</span></div>
    <div class="list">${list
      .map(
        (s) => `<button data-id="${s.id}">
      <img alt="" src="${image(s)}" loading="lazy" />
      <span class="row-title"><small>${unitLabel(s)}${data.runs[s.id] ? ' · Resume' : ''}</small>${s.title}</span>
      ${data.stars[s.id] ? stars(data.stars[s.id]) : icon('next')}</button>`,
      )
      .join('')}
    </div>
    <div class="bar"><span>${countDone(main)} of ${main.length} chapters completed</span><button class="quiet" data-do="sources">${icon('book')} Sources</button></div>`,
    'selector',
  )
}

function journal() {
  dialog(
    'Field journal',
    `
    <p class="kicker">Class ${chapter.grade} · ${unitLabel(chapter)}</p>
    <h3>${chapter.title}</h3>
    ${run.found < 3 ? `<div class="note"><b>Hint</b> · ${chapter.stops[run.found].clue}</div>` : ''}
    <div class="records">${chapter.stops
      .slice(0, run.found)
      .map(
        (p) => `<details ${run.found === 3 ? '' : 'open'}>
      <summary>${p.item}${p.date ? ' · ' + p.date : ''}</summary><p>${p.story}</p></details>`,
      )
      .join('')}</div>
    ${run.found ? '' : '<p>Your discoveries will appear here as you solve clues.</p>'}
    <p>${books[chapter.book]} · ${outside(reading(chapter), chapter.optional ? 'CBSE outline' : 'Official PDF')}</p>
    <div class="inline"><button class="quiet" data-do="help">${icon('help')} How to play</button><button class="quiet" data-do="close">Back to game ${icon('next')}</button></div>`,
  )
}

function sources() {
  dialog(
    'Books & sources',
    `
  <div class="records">
  <p>Itihaas follows the history and cultural heritage chapters of NCERT’s English school books in their published order. The stories are condensed in original words. The scenes are imaginative illustrations. This independent project has no affiliation with NCERT or CBSE.</p>
  <p>Earlier primary grades explore people, places and heritage within <em>The World Around Us</em>. The dedicated sequence begins with Class 6, Chapter 4. History becomes a separate senior secondary subject in Classes 11–12. University courses have their own syllabi.</p>
  <p>${outside('https://cbseacademic.nic.in/curriculum_2027.html', 'CBSE 2026–27 curriculum')} · ${outside('https://ncert.nic.in/textbook.php', 'NCERT catalogue')}</p>
  ${grades
    .map((title, i) => {
      const list = stories.filter((s) => s.grade === i + 6)
      return `<details><summary>Class ${i + 6} · ${title}</summary>
    ${i >= 3 ? outside(cbse[Math.min(i + 6, 11)], 'CBSE syllabus') : ''}
    ${[...new Set(list.map((s) => s.book))]
      .map(
        (b) => `
      <h4>${b === 'ix' ? 'Optional' : outside(base + b + 'ps.pdf', books[b])}</h4>
      ${list
        .filter((s) => s.book === b)
        .map((s) => outside(reading(s), s.unit + '. ' + s.title))
        .join('<br>')}`,
      )
      .join('')}
    </details>`
    })
    .join('')}
  <h3>Edition notes</h3>
  <p>Class 8 uses the revised Part 2, with Cultural Currents at the end. In Class 9, the CBSE outline lists India and the World I. The ${outside(base + 'iest2ps.pdf', 'published Part 2 preface')} moves this topic to Class 10. Its optional expedition draws on related material in Classes 6, 7 and 12.</p>
  <p>Class 10 includes the whole book. Chapter 3 through section 1.3 is in the board examination scope. The remaining sections are for project work. Chapter 4 is for periodic assessment.</p>
  <p>Code and artwork on ${outside('https://github.com/piyushbodaa/itihaas.fun', 'GitHub')}. The textbook links open NCERT’s PDFs.</p>
  </div>`,
    'sources',
  )
}

function refreshSound() {
  soundWasOn = !_muted
  $('sound').innerHTML = icon(_muted ? 'mute' : 'sound')
  $('sound').title = _muted ? 'Enable sound' : 'Mute sound'
  $('sound').setAttribute('aria-label', $('sound').title)
}
function fullIcon() {
  $('full').innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
  $('full').title = document.fullscreenElement ? 'Exit full screen' : 'Full screen'
  $('full').setAttribute('aria-label', $('full').title)
}

const actions = {
  begin: () => begin(lookup(data.current) || main[0]),
  next: () =>
    countDone(main) === main.length
      ? home()
      : nextChapter(chapter)
        ? begin(nextChapter(chapter))
        : chapters(lookup(data.current)?.grade || 6),
  chapters: () => chapters((state === 'title' ? lookup(data.current) : chapter)?.grade || 6),
  sources,
  home,
  journal,
  restart: () => begin(chapter, true),
  pause: () => show('paused'),
  resume: () => show('playing'),
  sound() {
    _muted = !_muted
    saved.set('muted', _muted)
    refreshSound()
    sound(560, 0.25, 'sine')
  },
  async full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      tell('Full screen is unavailable here.')
    }
  },
  preview: () =>
    dialog(
      'Original painting',
      `<img class="original" alt="${chapter.title}" src="${image(chapter)}"><button class="quiet" data-do="close">Back to tiles ${icon('next')}</button>`,
    ),
  close: () => popup.close(),
  help() {
    if (popup.open) popup.close()
    _helpFrom = state
    show('help')
  },
  'close-help': () => show(_helpFrom),
}

function build() {
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
  document.querySelectorAll('[data-seal]').forEach((el) => (el.innerHTML = seal()))
  refreshSound()
  document.addEventListener('fullscreenchange', fullIcon)
  document.addEventListener('pointerdown', _unlockSound)
  document.addEventListener('click', (e) => {
    const node = e.target.closest('button')
    if (!node) return
    const { do: action, id, grade } = node.dataset
    if (action) actions[action]()
    else if (id) begin(lookup(id))
    else if (grade) chapters(Number(grade))
    else pick(node)
  })
  popup.addEventListener('click', (e) => {
    const r = popup.getBoundingClientRect()
    if (
      e.target === popup &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      popup.close()
  })
  if (!reducedMotion.matches && !FIXED_SEED) {
    import('./light.js')
      .then((m) => {
        confetti = m.buildLights(random)
      })
      .catch(() => {})
  }
}

function update() {
  if (!_stepPressed.size || popup.open || busy) return
  const buttons = [...$('field').querySelectorAll('button[data-index]:enabled,button[data-tile]')]
  const across = run.matched === 3 ? run.tiles.length / 2 : 1
  const move = wasPressed('right')
    ? 1
    : wasPressed('left')
      ? -1
      : wasPressed('down')
        ? across
        : wasPressed('up')
          ? -across
          : 0
  if (move) {
    const previous = buttons.indexOf(document.activeElement)
    cursor = previous === -1 ? 0 : (previous + move + buttons.length) % buttons.length
    buttons[cursor]?.focus()
  } else if (wasPressed('action')) buttons[0]?.focus()
}
function screenInput(key) {
  if (popup.open) return true
  if (['Space', 'Enter'].includes(key)) {
    if (state === 'title') actions.begin()
    else actions.next()
    return true
  }
  if (['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'w', 'a', 's', 'd'].includes(key)) {
    const buttons = [...document.querySelectorAll('.screen.show button')]
    const prev = buttons.indexOf(document.activeElement)
    const delta = ['ArrowUp', 'ArrowLeft', 'w', 'a'].includes(key) ? -1 : 1
    buttons[prev < 0 ? 0 : (prev + delta + buttons.length) % buttons.length]?.focus()
    return true
  }
  return false
}

function show(next) {
  state = next
  const playing = next === 'playing'
  $('game').hidden = !playing && next !== 'paused'
  $('game').inert = !playing
  $('journal').hidden = $('pause').hidden = !playing
  $('full').hidden = playing || !document.fullscreenEnabled
  $('tools').hidden = !playing && next !== 'title'
  document.body.dataset.view = next
  cursor = -1
  if (next === 'title') {
    backdrop.removeAttribute('style')
    $('begin-label').textContent = data.current
      ? 'Continue Journey'
      : countDone(main)
        ? 'Play Again'
        : 'Begin Journey'
  }
  if (next !== 'playing') tell('')
  if (next === 'paused') $('pause-detail').textContent = chapter.title
  if (next === 'help') $('help').scrollTop = 0

  for (const id of ['title', 'paused', 'over', 'help'])
    $(id).classList.toggle('show', id === next || (id === 'over' && next === 'won'))
}

function startRound() {
  reset()
  _stepPressed.clear() // the key that started the round is not its first move

  show('playing')
  sound(380, 0.3, 'sine', 640, 0.08)
}

function endRound(won, { title, detail } = {}) {
  if (state !== 'playing') return
  $('over-title').textContent = title ?? (won ? 'YOU WIN' : 'GAME OVER')
  $('over-detail').textContent = detail ?? `Score ${formatScore(score)}`

  show(won ? 'won' : 'over')
}

// The loop: keys → fixed-step simulation → draw → render. Game rules never run in draw.
const STEP = 1 / 120
let previous = performance.now()
let _accumulator = 0

function frame(now) {
  const dt = Math.min((now - previous) / 1000, 0.1)
  previous = now // a hidden window must not leap ahead

  if (wasPressed('mute')) {
    _muted = !_muted
    saved.set('muted', _muted)
  }
  if (state === 'help') {
    if (wasPressed('pause') || wasPressed('action') || wasPressed('help')) show(_helpFrom)
  } else if (wasPressed('help')) {
    _helpFrom = state
    show('help')
  } else if (
    (state === 'title' || state === 'over' || state === 'won') &&
    wasPressed('pause') &&
    seededUI &&
    history.length > 1
  ) {
    history.back() // back to Game Vibes, which opened the game
  } else if (state === 'title' || state === 'over' || state === 'won') {
    const kept = typeof screenInput === 'function' && [..._pressed].some((key) => screenInput(key))
    if (!kept && wasPressed('action')) startRound()
  } else if (state === 'paused') {
    if (wasPressed('pause')) show('playing')
    else if (wasPressed('leave')) seededUI && history.length > 1 ? history.back() : home() // back to Game Vibes, mid-round
  } else if (wasPressed('pause')) {
    show('paused')
  } else {
    _accumulator += dt
    for (let steps = 0; _accumulator >= STEP && steps < 12 && state === 'playing'; steps++) {
      _inStep = true
      update(STEP)
      _inStep = false
      _stepPressed.clear()

      _accumulator -= STEP
    }
  }
  if (state !== 'playing') {
    _accumulator = 0
    _stepPressed.clear()
  }
  _pressed.clear()
  if (soundWasOn === _muted) refreshSound()
  if (state === 'playing' && $('score').textContent !== String(score)) $('score').textContent = String(score)
  requestAnimationFrame(frame)
}

build()
show('title')
requestAnimationFrame(frame)
