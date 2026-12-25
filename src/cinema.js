// Keep text on the page so it scales independently of the movie on phones.
// The same transcript doubles as a user-paced storyboard if video can't play.
import { icon } from './symbols.js'
import { missions } from './world/missions.js'
import { films } from './films.js'
import { unitLabel } from './sources.js'

const clock = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

export function playFilm(field, chapter, quest, muted, done, preview = false, onMute = null) {
  const id = chapter.art
  const { lines, cuts } = preview
    ? {
        lines: [
          'Follow a painted deer to an ancient camp and search for traces of life there.',
          'Ride through the northern passes carrying news from Panipat.',
          'Dodge the warning rings and drive the ink out of the journal.',
        ],
        cuts: [0, 11, 22],
      }
    : films[id - 1]
  const duration = preview ? 32 : films[id - 1].duration
  const wide = '/scenes/' + id + '.webp'
  const slides = preview
    ? ['/preview/scout.jpg', '/preview/courier.jpg', '/preview/fight.jpg']
    : id === 1
      ? ['/stills/prologue-0.webp', '/stills/prologue-2.webp', '/stills/prologue-3.webp', wide, wide]
      : [wide, '/stills/' + id + '.webp', wide]
  field.className = preview ? 'cinema preview' : 'cinema'
  const replayLabel = preview ? 'Replay trailer' : 'Replay story'
  const progressLabel = preview ? 'Trailer progress' : 'Story progress'
  field.innerHTML = `
    <div class="shot"><video playsinline disablepictureinpicture preload="auto" poster="${slides[0]}" aria-label="${quest.name}"></video></div>
    <div class="film-name"><div class="kicker">Class ${chapter.grade} · ${unitLabel(chapter)}</div><h2>${quest.name}</h2><p class="film-role">Your role · ${missions[id - 1].role}</p></div>
    <div class="subtitle-track"><span class="kicker">${id === 1 || id === 47 ? 'Mira' : 'From the journal'}</span><div aria-live="polite" aria-atomic="true"></div></div>
    <div class="transport">
      <button class="circle toggle-film"></button>
      <button class="circle again" title="${replayLabel}" aria-label="${replayLabel}">${icon('restart')}</button>
      <button class="quiet play-film" hidden>${icon('play')} Play film</button>
      <div class="timeline">
        <progress aria-label="${progressLabel}" max="${duration}" value="0" hidden></progress>
        <input type="range" min="0" max="${duration}" step="0.1" value="0" aria-label="Seek ${preview ? 'trailer' : 'story'}">
        <span class="timecode" aria-hidden="true"></span>
      </div>
      <button class="quiet skip">${preview ? 'Back to menu' : 'Skip story'} ${icon('next')}</button>
    </div>`
  const get = (s) => field.querySelector(s)
  const video = get('video'),
    play = get('.toggle-film'),
    again = get('.again'),
    skip = get('.skip'),
    resume = get('.play-film'),
    captions = get('.subtitle-track div')
  const progress = get('progress'),
    seek = get('input'),
    timecode = get('.timecode'),
    shot = get('.shot')
  if (preview) {
    get('.film-name').hidden = true
    get('.subtitle-track span').textContent = 'Itihaas · Gameplay'

    video.setAttribute('aria-label', 'Itihaas gameplay trailer')
  }
  let active = true,
    suspended = false,
    paused = false,
    slide = -1,
    manual = false,
    stalled = false,
    timer,
    wait
  function caption(i) {
    if (slide === i || (preview && !manual)) return
    slide = i
    video.style.objectPosition =
      !preview && i >= (id === 1 ? 3 : lines.length - 1) ? films[id - 1].x + '% center' : 'center'
    captions.textContent = lines[i]
  }
  function controls() {
    const label = paused ? 'Play video' : 'Pause video'
    play.innerHTML = icon(paused ? 'play' : 'pause')
    play.setAttribute('aria-label', label)
    play.title = label
  }
  function still(i) {
    caption(i)
    video.poster = slides[i]
    if (stalled) shot.style.background = `url(${slides[i]}) ${video.style.objectPosition || 'center'} / cover`
    seek.hidden = true
    progress.hidden = false
    progress.max = lines.length
    progress.value = i + 1
    timecode.textContent = i + 1 + ' / ' + lines.length
    again.hidden = i === 0
    play.innerHTML =
      (i === lines.length - 1 ? (preview ? 'Main menu' : 'Start playing') : 'Continue') + ' ' + icon('next')
  }
  // A stalled film keeps loading behind the storyboard. A broken one is dropped.
  function fallback(stall = false) {
    if (!active) return
    if (manual) {
      if (stall || !stalled) return
      stalled = false
      resume.hidden = true
      drop()
      return
    }
    manual = true
    stalled = stall
    clearTimeout(wait)
    video.pause()
    if (stall)
      video.style.opacity = 0 // still clickable
    else drop()
    play.className = 'toggle-film text-play'
    play.removeAttribute('aria-label')
    play.removeAttribute('title')
    field.classList.remove('preview')
    field.classList.add('fallback')
    still(Math.max(0, slide))
    if (video.readyState >= 3) ready()
  }
  function drop() {
    video.style.opacity = ''
    shot.style.background = ''
    video.removeAttribute('src')
    video.load()
  }
  function ready() {
    if (active && manual && stalled) resume.hidden = false
  }
  function playFilmAgain() {
    video.currentTime = cuts[Math.max(0, slide)]
    manual = stalled = paused = false
    slide = -1
    resume.hidden = true
    again.hidden = false
    seek.hidden = false
    progress.hidden = true
    video.style.opacity = ''
    shot.style.background = ''
    play.className = 'circle toggle-film'
    field.classList.remove('fallback')
    field.classList.toggle('preview', preview)
    sync()
  }
  function timeout() {
    clearTimeout(wait)
    wait = setTimeout(() => {
      if (!suspended && !paused) fallback(true)
    }, 5000)
  }
  function sync() {
    if (manual || !active) return
    cancelAnimationFrame(timer)
    if (video.ended && !suspended) return end()
    if (paused || suspended) {
      clearTimeout(wait)
      video.pause()
      displayTime()
    } else {
      update()
      timeout()
      video.play().catch((err) => {
        if (!active || suspended || manual || err.name === 'AbortError') return
        if (err.name === 'NotAllowedError' && !video.muted) {
          video.muted = true
          onMute?.()
          sync()
        } else fallback()
      })
    }
    controls()
  }
  function displayTime() {
    if (manual || !active) return
    const time = video.currentTime
    const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : duration
    const label = clock(time) + ' / ' + clock(Math.round(total))
    if (timecode.textContent !== label) {
      timecode.textContent = label
      seek.setAttribute('aria-valuetext', label)
    }
    if (Number(seek.max) !== total) seek.max = total
    if (Math.abs(seek.valueAsNumber - time) >= 0.05) seek.value = time
    caption(cuts.findLastIndex((c) => c <= time))
  }
  function update() {
    if (!active || manual || paused || suspended) return
    displayTime()
    timer = requestAnimationFrame(update)
  }
  function end() {
    if (active && !suspended) done()
  }
  function toggle() {
    if (manual) slide === lines.length - 1 ? end() : still(slide + 1)
    else {
      paused = !paused
      sync()
    }
  }
  again.onclick = () => {
    if (manual) return still(0)
    video.currentTime = 0
    paused = false
    sync()
  }
  seek.oninput = () => {
    if (manual || !active) return
    video.currentTime = seek.valueAsNumber
    displayTime()
  }
  seek.onkeydown = (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    seek.valueAsNumber = video.currentTime + (event.key === 'ArrowLeft' ? -5 : 5)
    seek.oninput()
  }
  play.onclick = toggle
  skip.onclick = end
  video.onclick = toggle
  video.muted = muted
  video.onended = end
  video.onerror = () => fallback()
  video.oncanplay = ready
  resume.onclick = playFilmAgain
  video.onplaying = () => clearTimeout(wait)
  video.onwaiting = timeout
  video.onseeked = displayTime
  video.src = preview ? '/trailer.mp4' : '/film/' + id + '.mp4'
  sync()
  return {
    toggle,
    mute(value) {
      video.muted = value
    },
    suspend(value) {
      if (suspended !== value) {
        suspended = value
        sync()
      }
    },
    destroy() {
      active = false
      clearTimeout(wait)
      cancelAnimationFrame(timer)
      video.onerror =
        video.oncanplay =
        video.onended =
        video.onwaiting =
        video.onplaying =
        video.onseeked =
          null
      video.pause()
      video.removeAttribute('src')
      video.load()
    },
  }
}
