import { stories } from './stories.js'
import { main } from './campaign.js'
import { grades, unitLabel } from './sources.js'
import { quests } from './quests.js'
import { missions } from './world/missions.js'
import { icon } from './symbols.js'

const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

// Include the names on the film and in the journal as well as the textbook heading.
const index = stories.map((s) => {
  const mission = missions[s.art - 1]
  return normalize(
    [
      s.title,
      s.id,
      'Class ' + s.grade,
      unitLabel(s),
      quests[s.art - 1].name,
      mission.role,
      ...mission.acts.map((a) => a.place),
      ...s.stops.map((p) => p.item),
    ].join(' '),
  )
})

export function matches(query) {
  const text = normalize(query)
  if (!text) return []
  const grade = text.match(/\bclass\s*(\d+)\b/)
  const unit = text.match(/\b(?:chapter|theme)\s*(\d+)\b/)
  const words = text
    .replace(/\b(?:class|chapter|theme)\s*\d+\b/g, '')
    .split(' ')
    .filter(Boolean)
  return stories.filter(
    (s, i) =>
      (!grade || s.grade === Number(grade[1])) &&
      (!unit || s.unit === Number(unit[1])) &&
      words.every((word) => index[i].includes(word)),
  )
}

export function collection() {
  return `
    <label class="search">${icon('search')}
      <input type="search" placeholder="Search all chapters" aria-label="Search all chapters and roles" maxlength="100" autocomplete="off">
    </label>
    <div class="classes" role="group" aria-label="Filter by class">${grades
      .map(
        (_, i) =>
          `<button data-grade="${i + 6}" aria-label="Class ${i + 6}"><span>Class </span>${i + 6}</button>`,
      )
      .join('')}</div>
    <div class="bar" role="status"><h3></h3><span></span></div>
    <div class="list" role="region" aria-label="Chapters"></div>
    <div class="bar totals"><span></span><button class="quiet" data-do="sources">${icon('book')} Sources</button></div>`
}

export function browse(popup, initialGrade, data, stars) {
  const get = (selector) => popup.querySelector(selector)
  const list = get('.list')
  const search = get('.search input')
  const tabs = Array.from(popup.querySelectorAll('[data-grade]'))
  const count = (items) => items.filter((s) => data.stars[s.id]).length
  let grade = initialGrade

  function cover(s, searching) {
    const rating = data.stars[s.id]
    const progress = data.runs[s.id]
    const role = missions[s.art - 1].role
    return `<div class="chapter">
      <button data-id="${s.id}">
        <img alt="" src="/thumbs/${s.art}.webp" width="336" height="166" loading="lazy" decoding="async">
        <span class="row-title">
          <small>${searching ? 'Class ' + s.grade + ' · ' : ''}${unitLabel(s)}</small>
          <span>${s.title}</span>
          <span class="role">${role}</span>
        </span>
        ${progress ? '<span class="resume">Resume</span>' : ''}
        ${rating ? stars(rating) : icon('next')}
      </button>
      ${rating ? `<button class="read-notes" data-notes="${s.id}" title="Read field notes" aria-label="Read field notes for ${s.title}">${icon('book')}</button>` : ''}
    </div>`
  }
  function render() {
    const query = search.value.trim()
    const items = query ? matches(query) : stories.filter((s) => s.grade === grade)
    const required = items.filter((s) => !s.optional)
    for (const tab of tabs) tab.setAttribute('aria-pressed', !query && Number(tab.dataset.grade) === grade)
    get('.bar h3').textContent = query ? 'All classes' : grades[grade - 6]
    get('.bar span').textContent = query
      ? items.length + (items.length === 1 ? ' result' : ' results')
      : count(required) + ' / ' + required.length + ' complete'
    get('.totals span').textContent = count(main) + ' of ' + main.length + ' chapters completed'
    list.innerHTML = items.length
      ? items.map((s) => cover(s, !!query)).join('')
      : '<div class="empty"><p>No matching chapters. Try a topic or role.</p><button class="quiet">Clear search</button></div>'
    list.scrollTop = 0
  }
  function select(tab) {
    grade = Number(tab.dataset.grade)
    search.value = ''
    render()
    tab.focus()
  }
  for (const tab of tabs) {
    tab.onclick = () => select(tab)
    tab.onkeydown = (event) => {
      const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
      if (!delta) return
      event.preventDefault()
      select(tabs[(tabs.indexOf(tab) + delta + tabs.length) % tabs.length])
    }
  }
  search.oninput = render
  search.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing) list.querySelector('[data-id]')?.focus()
  }
  list.onclick = (event) => {
    if (event.target.closest('.empty button')) {
      search.value = ''
      render()
      search.focus()
    }
  }
  render()
  // A save in another tab can change ratings and buttons, but should not move the reader.
  return function refresh(position = list.scrollTop, focus = document.activeElement) {
    const restore = list.contains(focus)
    render()
    list.scrollTop = position
    if (restore) {
      const { notes, id } = focus.dataset
      const selector = notes ? `[data-notes="${notes}"]` : id ? `[data-id="${id}"]` : '.empty button'
      focus = list.querySelector(selector)
    }
    if (focus !== document.activeElement) focus?.focus({ preventScroll: true })
  }
}
