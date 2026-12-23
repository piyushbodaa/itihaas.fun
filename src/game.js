// Browser version of the Game Vibes frame. The actions are semantic buttons so
// the game is also playable on touch screens and with WebGL disabled.
import { films } from './films.js'
import { quests } from './quests.js'
import { playFilm } from './cinema.js'
import { playActivity } from './activities.js'
import { stories } from './stories.js'
import { main, lookup, nextChapter, fresh, stamp, loadGame, choose, closeStory, solved } from './campaign.js'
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
let movie,
  activity,
  quest,
  film,
  bonus,
  report,
  trailer = false
const field = $('field')
const syncMovie = () => movie?.suspend(state !== 'playing' || popup.open || document.hidden)
function clearScene() {
  activity?.destroy()
  movie?.destroy()
  movie = activity = null
  trailer = false
  $('hud').hidden = false
  $('journal').hidden = state !== 'playing'
}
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
  clearScene()
  clearTimeout(feedbackTimer)
  busy = false
  if (popup.open) popup.close()
  tell('')
  show('title')
}

function reset() {
  clearScene()
  bonus = false
  chapter ??= lookup(data.current) || main[0]
  run = data.runs[chapter.id] ??= fresh(chapter, random)
  quest = quests[chapter.art - 1]
  film = films[chapter.art - 1]
  selected = null
  backdrop.style.backgroundImage = 'url(' + image(chapter) + ')'
  $('chapter-info').innerHTML =
    `<div class="kicker">Class ${chapter.grade} · ${unitLabel(chapter)}</div><h2>${chapter.title}</h2>`
  $('paused').querySelector('.leave').hidden = !(seededUI && history.length > 1)
  save()
  // Older saves have no watched flag, including a player stuck on the first clue.
  if (run.watched === true) render()
  else story()
}

function story() {
  clearScene()
  $('hud').hidden = $('journal').hidden = true
  movie = playFilm(field, chapter, quest, _muted, () => {
    run.watched = true
    save()
    render()
  })
  syncMovie()
}
function guide(line, inner = '') {
  return `<div class="guide"><img src="/stills/prologue-0.webp" alt="">
    <div class="words" aria-live="polite"><div class="kicker">Mira</div><p>${line}</p></div>${inner}</div>`
}
function discover() {
  if (busy || run.found >= 3 || movie) return
  run.found++
  save()
  sound(540 + run.found * 62, 0.4, 'sine', 920, 0.085)
  render()
}
function placeTarget() {
  const scene = field.querySelector('.landscape')
  if (!scene || field.clientWidth === 0) return
  const w = field.clientWidth,
    h = field.clientHeight
  // A skipped film can leave the painting in flight. Position the button now,
  // then refine the crop on load when we know the exact landscape dimensions.
  const ratio = scene.naturalHeight ? scene.naturalWidth / scene.naturalHeight : 2
  const zone = field.querySelector('.guide').getBoundingClientRect().top
  const y = Math.min(h * 0.44, (zone + Math.min(110, h * 0.19)) * 0.5)
  const scale = Math.max(w / ratio, h)
  const W = scale * ratio
  const H = scale
  const aimX = w < 600 ? 0.5 : 0.35 + film.x * 0.003
  // Bias the crop to the target. Fill any remaining margin with the matching blurred backdrop.
  const tx = Math.max(
    w * 0.13,
    Math.min(w * 0.87, Math.max((film.x * W) / 100 + w - W, Math.min((film.x * W) / 100, w * aimX))),
  )
  const ty = Math.max(
    Math.min(145, h * 0.34),
    Math.min(zone - 65, Math.max((film.y * H) / 100 + h - H, Math.min((film.y * H) / 100, y))),
  )
  scene.style.cssText = `width:${W}px;height:${H}px;left:${tx - (film.x * W) / 100}px;top:${ty - (film.y * H) / 100}px`
  const target = field.querySelector('.touch-target')
  target.style.left = tx + 'px'
  target.style.top = ty + 'px'
}
function playBeat() {
  if (run.found === 0) {
    const target = film.target
    const action = chapter.art === 1 ? 'Tap the glowing deer' : 'Tap the ' + target
    const text =
      chapter.art === 1
        ? 'Help me bring back the missing pages. Start with the deer on the wall.'
        : film.lines[2]
    field.className = 'landing'
    field.innerHTML = `<img class="landscape" alt="" fetchpriority="high" src="${image(chapter)}">
      <button class="touch-target" data-do="discover" aria-label="${action}"><span></span>
      <svg viewBox="0 0 44 52" aria-hidden="true"><path stroke="#3e2610" stroke-width="2" fill="#ffe2a2" d="M10 30V9a4 4 0 018 0v13a4 4 0 018 0v2a4 4 0 017 1v2q7-3 7 5c0 10-5 13-6 17H16L3 31q-2-6 3-5Z"/></svg></button>
      ${guide(text, `<button class="plate gold" data-do="discover">${action} ${icon('next')}</button>`)}`
    field.querySelector('img').onload = placeTarget
    placeTarget()
  } else if (run.found < 3) {
    const first = run.found === 1
    field.className = 'activity'
    field.innerHTML = `<div class="stage">
      ${guide(first ? quest.discovery : quest.turn)}
      <h3 class="instruction"></h3>
      <div class="board"></div>
      <div class="assist" role="status"></div>
      <button class="quiet nudge" data-do="assist">${icon('compass')} Help me</button>
    </div>`
    activity = playActivity({
      root: field,
      kind: first ? quest.first : quest.second,
      id: chapter.art,
      random,
      done: discover,
      tone: (hz) => sound(hz, 0.31, 'sine', hz * 1.15, 0.08),
      reduced: reducedMotion.matches,
      isActive: () => !popup.open && !document.hidden && state === 'playing',
    })
  } else {
    field.className = 'decision'
    const options = run.order[0] % 2 ? [0, 1] : [1, 0]
    field.innerHTML = `<div class="choice">
        ${guide(quest.question)}
        <div class="decide">${options.map((i) => `<button data-do="${i ? 'rethink' : 'decide'}">${i ? quest.other : quest.answer} ${icon('next')}</button>`).join('')}</div>
      </div>`
  }
}
function render() {
  clearScene()
  cursor = -1
  score = run.found
  $('score').textContent = score
  const kind = run.found === 1 ? quest.first : quest.second
  const detail = run.found === 3 || (run.found > 0 && !['restore', 'brush', 'press'].includes(kind))
  backdrop.style.backgroundImage =
    'url(' + (detail && !bonus ? '/stills/' + chapter.art + '.webp' : image(chapter)) + ')'
  field.className = 'puzzling'
  if (!bonus) {
    playBeat()
  } else if (run.matched < 3) {
    const chronological = chapter.stops[0].date
    const step = run.prompts[run.matched]
    const sorted = run.prompts.slice(0, run.matched)
    field.innerHTML = `<section class="panel puzzle">
      <div class="bar"><span class="kicker">Bonus puzzle · ${run.matched + 1} / 3</span>${stars(stamp(run))}</div>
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
  if (state !== 'playing' || busy || node.disabled || !bonus || !node.closest('#field')) return
  if (node.dataset.tile !== undefined) return swap(Number(node.dataset.tile))
  const idx = Number(node.dataset.index)
  const ok = choose(run, idx)
  busy = true
  node.classList.add(ok ? 'right' : 'wrong')
  if (ok) {
    sound(540 + idx * 80, 0.46, 'sine', 780, 0.1)
    setTimeout(() => sound(900, 0.4, 'sine', 1080, 0.06), 100)
    if (chapter.stops[idx].date) tell(chapter.stops[idx].date + ' · ' + chapter.stops[idx].clue)
  } else {
    sound(215, 0.22, 'triangle', 118, 0.08)
    tell('Check the journal for the order and try again.')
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
  if (!bonus) {
    if (run.found !== 3) return
    report = run
    closeStory(data, chapter)
    save()
  }
  clearScene()
  tell('')
  const total = countDone(main)
  const won = total === main.length
  const next = nextChapter(chapter)
  score = 3
  endRound(true, {
    title: bonus ? 'Puzzle complete' : won ? 'Journey complete' : quest.name,
    detail: won ? quest.ending + ' All 46 stories are back in Mira’s journal.' : quest.ending,
  })
  $('stars').innerHTML = stars(stamp(report))
  $('extra').hidden = bonus
  $('over').scrollTop = 0
  $('over-best').textContent =
    `${total} / ${main.length} chapters · ${report.misses === 0 ? 'Perfect run' : 'Best ' + data.stars[chapter.id] + ' / 3'}`
  $('results').innerHTML =
    '<details><summary>What we learned</summary>' +
    chapter.stops.map((p) => `<div><b>${p.date || p.item}</b><span>${p.clue}</span></div>`).join('') +
    '</details>' +
    outside(reading(chapter), chapter.optional ? 'CBSE outline' : 'Read the NCERT chapter')
  $('advance').textContent = won
    ? 'Return to menu'
    : next
      ? next.grade === chapter.grade
        ? 'Next chapter'
        : 'Start class ' + next.grade
      : 'Find missed chapters'
  $('memory-photo').src = '/stills/' + (won ? 48 : chapter.art) + '.webp'
  $('over').style.background = won
    ? 'linear-gradient(#00151860,#00151899),url(/stills/48.webp) center/cover'
    : ''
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
  syncMovie()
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
    <div class="note"><b>${quest.name}</b> · ${film.lines.join(' ')}</div>
    <div class="records">${chapter.stops
      .slice(0, run.found)
      .map(
        (p) => `<details ${run.found === 3 ? '' : 'open'}>
      <summary>${p.item}${p.date ? ' · ' + p.date : ''}</summary><p>${p.story}</p></details>`,
      )
      .join('')}</div>
    ${run.found ? '' : '<p>Tap the glowing object to begin.</p>'}
    <p>${books[chapter.book]} · ${outside(reading(chapter), chapter.optional ? 'CBSE outline' : 'Official PDF')}</p>
    <div class="inline"><button class="quiet" data-do="help">${icon('help')} How to play</button><button class="quiet" data-do="close">Back to game ${icon('next')}</button></div>`,
  )
}

function sources() {
  dialog(
    'Books & sources',
    `
  <div class="records">
  <p>Itihaas follows the history and cultural heritage chapters of NCERT’s English school books in their published order. The stories are condensed in original words. Mira, the compass, conversations and illustrated scenes are fictional. The historical notes in the journal link to the readings. The introductory films use generated artwork and voices. This independent project has no affiliation with NCERT or CBSE.</p>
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
  movie?.mute(_muted)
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
  trailer() {
    clearScene()
    trailer = true
    chapter = main[0]
    $('hud').hidden = true
    movie = playFilm(field, chapter, quests[0], _muted, home, true)
    show('playing')
  },
  discover,
  assist: () => activity?.help(),
  rethink() {
    if (run.found !== 3 || bonus) return
    run.misses++
    save()
    field.querySelector('.words p').textContent = quest.retry
    field.querySelector('[data-do="rethink"]').disabled = true
    field.querySelector('[data-do="decide"]').classList.add('suggest')
    sound(250, 0.3, 'triangle', 155, 0.06)
  },
  decide: () => finish(),
  extra() {
    bonus = true
    run = fresh(chapter, random)
    run.found = 3
    selected = null
    show('playing')
    render()
  },
  'replay-film'() {
    show('playing')
    story()
  },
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
  popup.addEventListener('close', syncMovie)
  document.addEventListener('visibilitychange', syncMovie)
  addEventListener('resize', placeTarget)
  document.fonts.ready.then(placeTarget)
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
  if (popup.open || busy) return
  activity?.update(STEP)
  if (!_stepPressed.size) return
  if (movie && wasPressed('action')) return movie.toggle()
  const buttons = [...field.querySelectorAll('button:enabled:not(.nudge)')]
  const across = bonus && run.matched === 3 ? run.tiles.length / 2 : 1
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
  } else if (wasPressed('action')) buttons[0]?.click()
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
  $('pause').hidden = !playing
  $('journal').hidden = !playing || !!movie
  $('paused').querySelector('[data-do=restart]').hidden = trailer
  $('replay-story').hidden = !!movie || !!bonus
  syncMovie()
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
  if (playing) requestAnimationFrame(placeTarget)
  if (next === 'paused') $('pause-detail').textContent = trailer ? 'Opening film' : chapter.title
  if (next === 'help') $('help').scrollTop = 0

  for (const id of ['title', 'paused', 'over', 'help'])
    $(id).classList.toggle('show', id === next || (id === 'over' && next === 'won'))
}

function startRound() {
  reset()
  _stepPressed.clear() // the key that started the round is not its first move

  show('playing')
  if (!movie) sound(380, 0.3, 'sine', 640, 0.08)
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
