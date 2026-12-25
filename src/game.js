// Browser version of the Game Vibes frame. The actions are semantic buttons so
// the game is also playable on touch screens and with WebGL disabled.
import { films } from './films.js'
import { quests } from './quests.js'
import { playFilm } from './cinema.js'
import { missions } from './world/missions.js'
import { resumeMission } from './world/expedition.js'
import { stories } from './stories.js'
import { main, lookup, nextChapter, fresh, stamp, loadGame, mergeSaves, closeStory } from './campaign.js'
import { grades, cbse, base, books, reading, unitLabel } from './sources.js'
import { seal, icon } from './symbols.js'
import { browse, collection } from './library.js'
import { gamepad } from './pad.js'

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
const KEY_REPEAT = false

// omarchy-games-vibes-launch opens the game as index.html#palette=<the current theme as JSON>, and
// `omarchy agent look page --theme` does the same for another theme. #seed=1 replays the same round.
function launchParam(name) {
  return new URLSearchParams(location.hash.slice(1)).get(name)
}

function themed(fallback) {
  let current = {}
  try {
    current = JSON.parse(launchParam('palette') ?? '{}') ?? {}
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
    if (FIXED_SEED) return false
    try {
      localStorage.setItem(`omarchy-game:${NAME}:${key}`, JSON.stringify(value))
      return true
    } catch {
      return false
    }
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
  use: ['e'],
  cast: ['f'],
  dodge: ['ShiftLeft', 'ShiftRight'],
  pause: ['Escape', 'p'],
  leave: ['q'],
  mute: ['m'],
  help: ['/', '?'],
  journal: ['j'],
}
const keyBinding = (event) => {
  if (event.key === 'Enter') return 'Enter' // includes the numeric keypad
  const key = event.key.toLowerCase()
  // Hindi and other non-Latin layouts type no a–z characters, so use the position of the key.
  if (/^Key[A-Z]$/.test(event.code) && !/^[\x20-\x7e]$/.test(key)) return event.code.at(-1).toLowerCase()
  return /^[a-z/?]$/.test(key) ? key : event.code
}
const _held = new Map(),
  _pressed = new Set(),
  _stepPressed = new Set()
let _inStep = false,
  _tabbed = false // the focused toolbar button was reached with Tab, so Enter and Space belong to it
const wasPressed = (action) => ACTIONS[action].some((key) => (_inStep ? _stepPressed : _pressed).has(key))
addEventListener('keydown', (event) => {
  _unlockSound()
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.target instanceof HTMLInputElement && event.target.type === 'search') return
  if (event.key === 'Tab' && !popup.open && !['title', 'playing'].includes(state)) {
    const screen = document.querySelector('.screen.show')
    const tabs = [...screen.querySelectorAll('button, a, summary')].filter((el) => el.offsetParent)
    const edge = event.shiftKey ? tabs[0] : tabs.at(-1)
    if (event.target === edge || !tabs.includes(event.target)) {
      event.preventDefault()
      const target = event.shiftKey ? tabs.at(-1) : tabs[0]
      target?.focus()
    }
    return
  }
  if (state === 'help' && event.key.startsWith('Arrow')) return
  if (event.repeat && (event.code === 'Space' || event.key === 'Enter')) {
    event.preventDefault()
    return
  }
  if ($('popup').open) {
    _tabbed = false // after closing it, Space is a jump again
    if (
      !event.repeat &&
      keyBinding(event) === 'j' &&
      $('popup').classList.contains('notebook') &&
      !libraryPage
    )
      popup.close()
    return
  }
  if (event.key === 'Tab') _tabbed = true
  const key = (event.repeat && _held.get(event.code)) || keyBinding(event)
  // Even when Continue has focus, dialogue keys must pass through Expedition's reading delay.
  if (
    ACTIONS.action.includes(key) &&
    event.target.closest?.('button,a,summary') &&
    (!world || movie || state !== 'playing' || (_tabbed && event.target.closest('#tools,#hud')))
  )
    return
  if (
    movie &&
    event.target.matches?.('input[type=range]') &&
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
  )
    return
  if (Object.values(ACTIONS).flat().includes(key)) {
    event.preventDefault()
    _tabbed = false
  }
  const moving = ['left', 'right', 'up', 'down'].some((action) => ACTIONS[action].includes(key))
  if (!event.repeat || (KEY_REPEAT && moving)) {
    _pressed.add(key)
    _stepPressed.add(key)
  }
  _held.set(event.code, key)
})
addEventListener('keyup', (event) => _held.delete(event.code))
addEventListener('pointerdown', () => (_tabbed = false))
addEventListener('blur', () => {
  _held.clear()
  // Another window has the keyboard. Do not let the mission run on without the player.
  if (state === 'playing' && !movie && !popup.open) show('paused')
})

// Short interaction cues. Browsers allow sound after a key press or click.
let _audio = null,
  _muted = saved.get('muted', false) === true
function _unlockSound() {
  try {
    if (_muted) return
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
let helpOrigin, libraryPage, refreshLibrary

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const popup = $('popup')
const data = loadGame(saved.get('journey', null))
let temporary = FIXED_SEED
// Another tab may have saved since this one loaded. Only the chapter open here is ours to overwrite.
const pull = () => {
  if (temporary) return
  const stored = saved.get('journey', null)
  if (stored) mergeSaves(data, loadGame(stored), chapter?.id)
}
const save = () => {
  pull()
  temporary = !saved.set('journey', data)
  const warning = $('save-warning')
  if (temporary && !FIXED_SEED && warning.hidden)
    tell('Storage unavailable. Progress will last only in this tab.')
  warning.hidden = !temporary
  warning.textContent = FIXED_SEED ? 'Practice · Progress won’t save' : 'Progress saves only in this tab'
  $('save-info').textContent = temporary
    ? warning.textContent
    : 'Completed objectives save automatically in this browser.'
}
addEventListener('storage', (event) => {
  if (temporary || event.key !== `omarchy-game:${NAME}:journey` || !event.newValue) return
  const stored = loadGame(saved.get('journey', null))
  // The trailer and the help screen on the title also set a state, but no chapter is being played.
  const at = state === 'help' ? _helpFrom : state
  const busy = !trailer && (at === 'playing' || at === 'paused')
  mergeSaves(data, stored, busy ? chapter?.id : null)
  if (!busy) data.current = stored.current
  if (state === 'title') show('title')
  if (popup.open && libraryPage) libraryPage.dirty = true
  else if (popup.open && popup.classList.contains('selector')) refreshLibrary?.()
})
// A link can suggest a starting chapter without modifying progress on page load.
const linked = new URLSearchParams(location.search).get('mission')
let invitation = lookup(linked)
let badLink = linked !== null && !invitation
const image = (s) => '/scenes/' + s.art + '.webp'
const countDone = (list) => list.filter((s) => data.stars[s.id]).length
const backdrop = $('backdrop')
const seededUI = new URLSearchParams(location.hash.slice(1)).has('palette')
let chapter, run, noticeTimer
let soundWasOn = !_muted
let movie,
  world,
  quest,
  report,
  finale = false,
  confirming = false,
  mount = 0,
  trailer = false
const field = $('field')
const cinemaLayer = $('cinema-layer')
const syncMovie = () => {
  const stopped = state !== 'playing' || popup.open || document.hidden
  movie?.suspend(stopped)
  if (stopped) {
    _stepPressed.clear()
    _held.clear()
    world?.suspend()
  } else world?.resume()
}
function clearMovie() {
  if (movie) {
    _held.clear()
    _stepPressed.clear()
  }
  movie?.destroy()
  movie = null
  trailer = false
  cinemaLayer.hidden = true
  cinemaLayer.className = ''
  cinemaLayer.innerHTML = ''
  field.hidden = false
  $('hud').hidden = false
  $('journal').hidden = state !== 'playing'
}
// Start downloading the game during the opening film, once a chapter is chosen.
let playWorld, view3D, loadingWorld
let overhead = saved.get('overhead', false) === true
async function load3D() {
  if (view3D) return
  try {
    view3D = (await import('./world/view.js')).view
  } catch {
    // The overhead renderer is part of the small, independent gameplay bundle.
  }
}
function loadWorld() {
  return (loadingWorld ??= Promise.all([import('./world/play.js'), overhead ? null : load3D()])
    .then(([game]) => (playWorld = game.playWorld))
    .catch((error) => {
      loadingWorld = null
      throw error
    }))
}
function clearScene() {
  mount++
  world?.destroy()
  world = null
  clearMovie()
  delete field.dataset.verb
  delete field.dataset.distance
}
function syncAutoplayMute() {
  if (!_muted) {
    _muted = true
    refreshSound()
  }
}
let confetti

function stars(n) {
  return (
    '<span class="stars" role="img" aria-label="' +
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
  if (invitation || badLink) {
    invitation = null
    badLink = false
    const url = new URL(location.href)
    url.searchParams.delete('mission')
    history.replaceState(history.state, '', url)
  }
  tell('')
  if (popup.open) popup.close()
  chapter = s
  data.current = s.id
  if (restart) delete data.runs[s.id]
  startRound()
}

function home() {
  clearScene()
  if (popup.open) popup.close()
  tell('')
  show('title')
}

function reset() {
  clearScene()
  chapter ??= lookup(data.current) || main[0]
  run = data.runs[chapter.id] ??= fresh()
  resumeMission(chapter, run)
  quest = quests[chapter.art - 1]
  backdrop.style.backgroundImage = 'url(' + image(chapter) + ')'
  $('chapter-info').innerHTML =
    `<div class="kicker">Class ${chapter.grade} · ${unitLabel(chapter)}</div><h2>${chapter.title}</h2>`
  $('paused').querySelector('.leave').hidden = !(seededUI && history.length > 1)
  save()
  // The first time a legacy chapter starts, introduce the new mission.
  if (run.watched === true) render()
  else {
    loadWorld().catch(() => {})
    story()
  }
}

function story(overlay = false) {
  if (overlay && world) {
    world.suspend()
    clearMovie()
    field.hidden = true
    cinemaLayer.hidden = false
    $('hud').hidden = $('journal').hidden = true
    movie = playFilm(
      cinemaLayer,
      chapter,
      quest,
      _muted,
      () => {
        clearMovie()
      },
      false,
      syncAutoplayMute,
    )
    return
  }
  clearScene()
  $('hud').hidden = $('journal').hidden = true
  movie = playFilm(
    field,
    chapter,
    quest,
    _muted,
    () => {
      run.watched = true
      save()
      render()
    },
    false,
    syncAutoplayMute,
  )
}
function noise(kind) {
  if (_muted || _audio?.state !== 'running') return
  const step = ['step', 'hoof', 'row'].includes(kind)
  const air = ['cast', 'roll', 'swing', 'row'].includes(kind)
  const seconds = air ? 0.27 : step ? 0.088 : 0.17
  const source = _audio.createBufferSource(),
    filter = _audio.createBiquadFilter(),
    gain = _audio.createGain()
  const buf = _audio.createBuffer(1, Math.floor(_audio.sampleRate * seconds), _audio.sampleRate)
  const arr = buf.getChannelData(0)
  for (let i = 0; i < arr.length; i++) arr[i] = random() * 2 - 1
  source.buffer = buf
  const t = _audio.currentTime
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(air ? 2800 : step ? 540 : 1500, t)
  filter.frequency.exponentialRampToValueAtTime(128, t + seconds)
  gain.gain.setValueAtTime(step ? 0.142 : 0.36, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  source.connect(filter).connect(gain).connect(_audio.destination)
  source.start(t)
}
function render() {
  clearScene()
  if (!playWorld) {
    $('journal').hidden = true
    const ticket = mount
    field.className = 'loading'
    field.innerHTML = '<p role="status">Loading the mission…</p>'
    loadWorld().then(
      () => {
        if (ticket !== mount) return
        render()
        syncMovie()
      },
      () => {
        if (ticket === mount)
          field.innerHTML =
            '<div><p role="alert">The mission could not load. Check your connection.</p><button class="plate gold" data-do="reload">Try again</button><button class="quiet" data-do="home">Main menu</button></div>'
      },
    )
    return
  }
  world = playWorld(field, chapter, run, {
    save,
    finish,
    sound,
    noise,
    muted: () => _muted,
    audio: () => _audio,
    reduced: reducedMotion.matches,
    view: overhead ? null : view3D,
  })
  $('journal').hidden = state !== 'playing'
}

function finish() {
  if (run.found !== 3) return
  report = run
  pull()
  const first = !data.stars[chapter.id]
  closeStory(data, chapter)
  clearScene()
  const total = countDone(main)
  const complete = total === main.length
  const won = (finale = complete && first && !chapter.optional)
  const next = following()
  score = 3
  endRound(true, {
    title: won ? 'Journey complete' : quest.name,
    detail: won ? quest.ending + ' All 46 stories are back in Mira’s journal.' : quest.ending,
  })
  // Entering the results clears notices from play. Report a failed save on the new screen.
  save()
  $('stars').innerHTML = stars(stamp(report))
  $('over').scrollTop = 0
  $('over-best').textContent =
    `${total} / ${main.length} chapters · ${report.misses === 0 ? (report.fails ? 'All answers correct' : 'Perfect run') : 'Best ' + data.stars[chapter.id] + ' / 3'}`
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
      : complete
        ? 'Return to menu'
        : 'Find missed chapters'
  $('memory-photo').src = '/stills/' + (won ? 48 : chapter.art) + '.webp'
  $('over').style.background = won
    ? 'linear-gradient(#00151860,#00151899),url(/scenes/48.webp) center/cover'
    : ''
  confetti?.()
  ;[523, 659, 784, 1046].forEach((hz, i) => setTimeout(() => sound(hz, 0.8, 'sine', hz, 0.09), i * 115))
}

// Follow the same unfinished chapter as Continue Journey when playing out of order.
// Replays after the campaign is complete still follow the book.
function following() {
  const target = lookup(data.current)
  if (target) return target.art > chapter.art ? target : null
  return nextChapter(chapter)
}

function dialog(label, html, cls = '') {
  _pressed.clear()
  _stepPressed.clear()
  // Keep the actual picker, including its filter and scroll position, behind a reading.
  if (popup.open && popup.classList.contains('selector')) {
    libraryPage = {
      children: [...popup.childNodes],
      position: popup.querySelector('.list').scrollTop,
      focus: document.activeElement,
    }
  } else libraryPage = null
  const back = libraryPage
    ? `<button class="circle" data-do="back" aria-label="Back to chapters">${icon('last')}</button>`
    : ''
  popup.className = 'panel ' + cls
  popup.innerHTML = `<div class="dialog-heading">${back}<h2 id="popup-title">${label}</h2>
    <button class="circle" aria-label="Close" data-do="close">${icon('close')}</button></div>${html}`
  if (!popup.open) popup.showModal()
  else popup.querySelector('.circle').focus()
  syncMovie()
  popup.scrollTop = 0
}

function backToChapters() {
  if (!libraryPage) return
  const { children, position, focus, dirty } = libraryPage
  libraryPage = null
  popup.className = 'panel selector'
  popup.replaceChildren(...children)
  if (dirty) return refreshLibrary(position, focus)
  popup.querySelector('.list').scrollTop = position
  focus?.focus({ preventScroll: true })
}

function chapters(grade) {
  dialog('Select chapter', collection(), 'selector')
  refreshLibrary = browse(popup, grade, data, stars)
}

function notebook(s, earned, active = false) {
  const notes = s.stops.filter((_, i) => earned(i))
  return `<div class="journal-scene">
      <img src="${image(s)}" alt="">
      <div><p class="kicker">Class ${s.grade} · ${unitLabel(s)}</p><h3>${s.title}</h3></div>
    </div>
    ${active && world ? world.notes() : ''}
    <div class="records">
      <h4>Field notes · ${notes.length} / 3</h4>
      ${notes
        .map(
          (p) => `<details open>
        <summary>${p.item}${p.date ? ' · ' + p.date : ''}</summary><p>${p.story}</p></details>`,
        )
        .join('')}
      ${notes.length < 3 ? '<p>Complete an act to restore a note. Find its spinning compass to reveal the note early and restore health.</p>' : ''}
      <details><summary>Opening story · ${quests[s.art - 1].name}</summary><p>${films[s.art - 1].lines.join(' ')}</p></details>
    </div>
    <p class="reading">${books[s.book]} · ${outside(reading(s), s.optional ? 'CBSE outline' : 'Official PDF')}</p>`
}

function readNotes(s) {
  dialog(
    'Field journal',
    notebook(s, () => true),
    'notebook',
  )
}

function earned(i) {
  return (
    data.stars[chapter.id] ||
    i < Math.max(run.found, run.legacy || 0) ||
    run.relics & (1 << i) ||
    world?.study === i
  )
}

function journal() {
  dialog(
    'Field journal',
    notebook(chapter, earned, true) +
      `<div class="inline"><button class="quiet" data-do="help">${icon('help')} How to play</button><button class="quiet" data-do="close">Back to game ${icon('next')}</button></div>`,
    'notebook',
  )
}

function sources() {
  dialog(
    'Books & sources',
    `
  <div class="records">
  <p>Itihaas follows the history and cultural heritage chapters of NCERT’s English school books in their published order. The stories are condensed in original words. Mira, the compass, conversations and illustrated scenes are fictional. The historical notes in the journal link to the readings. The films use generated artwork and voices. Gameplay uses original 3D teaching models. The routes, ink shades and combat are imaginary. The scenery blends places and periods from a chapter. This independent project has no affiliation with NCERT or CBSE.</p>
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
        .map((s) => outside(reading(s), s.optional ? s.title : s.unit + '. ' + s.title))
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
    movie = playFilm(field, chapter, quests[0], _muted, home, true, syncAutoplayMute)
    show('playing')
  },
  'replay-film'() {
    story(true)
    show('playing')
  },
  begin: () => begin(invitation || lookup(data.current) || main[0]),
  next: () =>
    finale
      ? home()
      : following()
        ? begin(following())
        : countDone(main) === main.length
          ? home()
          : chapters(lookup(data.current)?.grade || 6),
  chapters: () => chapters((state === 'title' ? invitation || lookup(data.current) : chapter)?.grade || 6),
  sources,
  home,
  journal,
  back: backToChapters,
  async view() {
    if (!world || movie) return
    const next = !world.flat
    const current = world
    if (!next && !view3D) {
      $('pause-detail').textContent = 'Loading 3D…'
      await load3D()
      if (current !== world || state !== 'paused' || movie) return
    }
    if (world.setView(next, view3D)) {
      overhead = next
      saved.set('overhead', next)
      show('playing')
    } else $('pause-detail').textContent = '3D is unavailable here. You can keep playing overhead.'
  },
  restart() {
    if (
      state === 'paused' &&
      !confirming &&
      (run.leg > 0 || run.relics || run.legacy || run.fails || run.misses)
    ) {
      confirming = true
      $('restart').textContent = 'Erase and restart'
      $('pause-detail').textContent = 'This erases your checkpoint and field notes in this chapter.'
      return
    }
    begin(chapter, true)
  },
  reload: () => location.reload(),
  pause: () => show('paused'),
  resume: () => show('playing'),
  sound() {
    _muted = !_muted
    if (!_muted) _unlockSound()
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
  close: () => popup.close(),
  help() {
    helpOrigin = { trigger: document.activeElement, journal: popup.open, top: popup.scrollTop }
    if (popup.open) popup.close()
    _helpFrom = state
    show('help')
  },
  'close-help'() {
    const origin = helpOrigin
    helpOrigin = null
    show(_helpFrom)
    if (origin?.journal) {
      popup.showModal()
      popup.scrollTop = origin.top
      syncMovie()
    }
    origin?.trigger?.focus({ preventScroll: true })
  },
}

function build() {
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
  document.querySelectorAll('[data-seal]').forEach((el) => (el.innerHTML = seal()))
  refreshSound()
  document.addEventListener('fullscreenchange', fullIcon)
  popup.addEventListener('cancel', (event) => {
    if (!libraryPage) return
    event.preventDefault()
    backToChapters()
  })
  popup.addEventListener('close', () => {
    if (!popup.open) libraryPage = refreshLibrary = null
    syncMovie()
  })
  document.addEventListener('visibilitychange', syncMovie)
  document.addEventListener('pointerdown', _unlockSound)
  document.addEventListener('click', (e) => {
    const node = e.target.closest('button')
    if (!node) return
    const { do: action, id, notes } = node.dataset
    if (action) actions[action]()
    else if (id) {
      if (world && chapter.id === id) popup.close()
      else begin(lookup(id))
    } else if (notes) readNotes(lookup(notes))
  })
  $('help').addEventListener('click', (e) => {
    if (e.target === $('help') || e.target.closest('#dismiss-help')) actions['close-help']()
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
  if (popup.open || document.hidden) return
  if (movie) {
    if (!_stepPressed.size) return
    if (wasPressed('action')) return movie.toggle()
    return
  }
  if (world) {
    const held = (action) => {
      for (const key of _held.values()) if (ACTIONS[action].includes(key)) return true
      return false
    }
    world.update(STEP, {
      x: Number(held('right')) - Number(held('left')),
      z: Number(held('up')) - Number(held('down')),
      use: wasPressed('use') || _stepPressed.has('Enter'),
      hold: held('use'),
      cast: wasPressed('cast'),
      jump: _stepPressed.has('Space'),
      dodge: wasPressed('dodge'),
    })
  }
}
// Menus on a gamepad. The stick and actions inside a mission are read in world/play.js.
// Returns true when it used the press, so the same press is not also a move.
const padHeld = []
function padMenu() {
  const pad = gamepad()
  if (!pad) {
    if (padHeld.length) padHeld.length = 0
    return
  }
  const fresh = new Set()
  pad.buttons.forEach((b, i) => {
    if (b.pressed && !padHeld[i]) fresh.add(i)
    padHeld[i] = b.pressed
  })
  // The left stick moves like the D-pad.
  const [side = 0, down = 0] = pad.axes
  for (const [i, pushed] of [
    [12, down < -0.6],
    [13, down > 0.6],
    [14, side < -0.6],
    [15, side > 0.6],
  ]) {
    if (pushed && !padHeld['stick' + i]) fresh.add(i)
    padHeld['stick' + i] = pushed
  }
  if (!fresh.size || document.hidden) return
  _unlockSound()
  const START = 9
  if (!popup.open && fresh.has(START)) {
    if (state === 'playing') return (show('paused'), true)
    if (state === 'paused') return (show('playing'), true)
  }
  if (state === 'playing' && world && !movie && !popup.open) return
  if (fresh.has(1)) {
    if (popup.open) return (libraryPage ? backToChapters() : popup.close(), true)
    if (state === 'help') return (actions['close-help'](), true)
    if (state === 'paused') return (show('playing'), true)
  }
  const scope = popup.open ? popup : document.querySelector('.screen.show') || (movie ? $('game') : field) // the field holds Try again
  if (!scope) return
  const buttons = [...scope.querySelectorAll('button,summary')].filter((b) => b.offsetParent)
  const at = buttons.indexOf(document.activeElement)
  const step = fresh.has(13) || fresh.has(15) ? 1 : fresh.has(12) || fresh.has(14) ? -1 : 0
  if (step) buttons[at < 0 ? 0 : (at + step + buttons.length) % buttons.length]?.focus({ focusVisible: true })
  else if (fresh.has(0) || fresh.has(START))
    (buttons[at] || buttons.find((b) => b.matches('.gold')) || buttons[0])?.click()
  return true
}
function screenInput(key) {
  if (popup.open) return true
  if (['Space', 'Enter'].includes(key)) {
    if (state === 'title') actions.begin()
    else if (state === 'paused') actions.resume()
    else actions.next()
    return true
  }
  const nav =
    state === 'paused'
      ? ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft']
      : ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'w', 'a', 's', 'd']
  if (nav.includes(key)) {
    const buttons = [...document.querySelectorAll('.screen.show button')].filter((b) => !b.hidden)
    const prev = buttons.indexOf(document.activeElement)
    const delta = ['ArrowUp', 'ArrowLeft', 'w', 'a'].includes(key) ? -1 : 1
    buttons[prev < 0 ? 0 : (prev + delta + buttons.length) % buttons.length]?.focus()
    return true
  }
  return false
}

function show(next) {
  state = next
  _pressed.clear()
  _stepPressed.clear()
  const playing = next === 'playing'
  $('game').hidden = !playing && next !== 'paused'
  $('game').inert = !playing
  $('pause').hidden = !playing
  $('journal').hidden = !playing || !!movie || !world
  confirming = false
  $('restart').textContent = 'Restart chapter'
  $('restart').hidden = trailer
  $('replay-story').hidden = !!movie || !world
  const view = $('change-view')
  view.hidden = next !== 'paused' || !world || !!movie
  if (!view.hidden) view.innerHTML = icon('layers') + (world.flat ? 'Switch to 3D' : 'Overhead view')
  syncMovie()
  $('full').hidden = playing || !document.fullscreenEnabled
  $('tools').hidden = !playing && next !== 'title'
  document.body.dataset.view = next
  if (next === 'title') {
    backdrop.removeAttribute('style')
    const target = invitation || lookup(data.current)
    $('invitation').hidden = !target && !badLink
    $('premise').hidden = !$('invitation').hidden
    const progress = $('journey-progress')
    const complete = countDone(main)
    progress.hidden = !complete
    progress.innerHTML = icon('star') + complete + ' / ' + main.length
    progress.setAttribute(
      'aria-label',
      complete + ' of ' + main.length + ' chapters completed. Select chapter',
    )
    if (badLink) $('invitation').textContent = 'Mission not found. Please select a chapter.'
    else if (target)
      $('invitation').innerHTML =
        `<span class="kicker">Class ${target.grade} · ${missions[target.art - 1].role}</span>${target.title}`
    $('begin-label').textContent = invitation
      ? data.runs[invitation.id]
        ? 'Resume mission'
        : 'Start mission'
      : data.current
        ? 'Continue Journey'
        : countDone(main)
          ? 'Play Again'
          : 'Begin Journey'
  }
  if (next !== 'playing') tell('')

  if (next === 'paused') $('pause-detail').textContent = trailer ? 'Gameplay trailer' : chapter.title

  for (const id of ['title', 'paused', 'over', 'help'])
    $(id).classList.toggle('show', id === next || (id === 'over' && next === 'won'))

  if (next === 'paused' || next === 'help' || next === 'over' || next === 'won') {
    const activeScreen = $(next === 'won' ? 'over' : next)
    activeScreen.scrollTop = 0
    const primary = activeScreen.querySelector('.plate.gold:not([hidden])')
    const initial =
      next === 'help' && activeScreen.scrollHeight > activeScreen.clientHeight ? $('dismiss-help') : primary
    initial?.focus({ preventScroll: true })
  }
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

  const menuPress = padMenu()
  if (wasPressed('mute')) {
    _muted = !_muted
    if (!_muted) _unlockSound()
    saved.set('muted', _muted)
  }
  if (state === 'help') {
    if (wasPressed('pause') || wasPressed('action') || wasPressed('help')) actions['close-help']()
  } else if (wasPressed('help')) {
    actions.help()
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
    else if (wasPressed('leave') && seededUI && history.length > 1) history.back()
    else [..._pressed].some((key) => screenInput(key))
  } else if (wasPressed('pause')) {
    show('paused')
  } else if (world && !movie && wasPressed('journal')) {
    $('journal').focus({ preventScroll: true }) // closing the journal returns focus here
    journal()
  } else if (!menuPress) {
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
  if (state === 'playing' && !popup.open && !document.hidden && !movie) world?.draw(dt)
  if (soundWasOn === _muted) refreshSound()
  if (state === 'playing' && world && !movie) {
    score = Number(!!earned(0)) + Number(!!earned(1)) + Number(!!earned(2))
    if ($('score').textContent !== String(score)) $('score').textContent = String(score)
    const label = 'Open journal · ' + score + ' of 3 field notes'
    if ($('journal').ariaLabel !== label) $('journal').setAttribute('aria-label', label)
  }
  requestAnimationFrame(frame)
}

build()
if (FIXED_SEED) $('save-info').textContent = 'Practice mode. Progress will last only in this tab.'
show('title')
requestAnimationFrame(frame)
