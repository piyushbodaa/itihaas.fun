const paths = {
  film: '<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" stroke="none" d="M9.5 7.5v9l7-4.5z"/>',
  search: '<circle cx="10" cy="10" r="6.75"/><path d="m15 15 6 6"/>',
  shield: '<path d="M12 2 3.5 5v5c0 6 4 10 8.5 12 4.5-2 8.5-6 8.5-12V5Z"/><path d="M12 6v11m-4-7 4-4 4 4"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  sound: '<path d="m3 9 4 0 5-4v14l-5-4H3z"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="m3 9 4 0 5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  map: '<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zm7-2v15m6 3V6"/>',
  play: '<path fill="currentColor" stroke-width="2.2" d="m6 4 13 8-13 8z"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.6 2.6c-1 .6-1.6 1-1.6 2.4m0 3h.01"/>',
  last: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  restart: '<path d="M3 4v6h6m-6 0a9 9 0 1 1 1 7"/>',
  check: '<path d="m4 12 5 5L20 6" stroke-width="2.5"/>',
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16 7-2.25 6.7L7 17l3.3-6.8z"/>',
  star: '<path d="m12 2 2.94 6.25L22 9.2l-5.15 4.94L18.2 21 12 17.6 5.8 21l1.35-6.86L2 9.2l7.06-.95Z"/>',
  link: '<path d="M14 4h6v6m0-6L10 14M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  github:
    '<path stroke="none" fill="currentColor" d="M12 .9a11.3 11.3 0 0 0-3.5 22c.6.1.8-.2.8-.5v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.8.1-.8.1-.8 1.1.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.3 1 .1-.7.4-1.2.7-1.5-2.6-.3-5.2-1.3-5.2-5.6 0-1.3.4-2.3 1.2-3.1-.1-.3-.6-1.5.1-3.1 0 0 .9-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.3-2.7 5.3-5.2 5.6.4.4.8 1.1.8 2.1v3.1c0 .3.2.6.8.5A11.3 11.3 0 0 0 12 .9Z"/>',
}
export function icon(name) {
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${paths[name]}</svg>`
}

// The brass seal is shared by the title and the chapter awards.
export function seal() {
  const repeat = (n, shape) =>
    Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 * i) / n})">${shape}</g>`).join('')
  return `<svg class="seal" viewBox="-64 -64 128 128" fill="none" stroke="currentColor" aria-hidden="true">
    ${repeat(16, '<path d="M0-60Q3-49 8-43L0-35-8-43Q-3-49 0-60Z" stroke-width="1.5"/><path d="M0-53 3-44 0-42-3-44Z" fill="currentColor"/>')}
    <circle r="41" stroke-width="2"/><circle r="36"/><circle r="38.5" stroke-dasharray="1 3"/>
    ${repeat(8, '<path d="M0-34Q16-21 0-6Q-16-21 0-34Z" stroke-width="1.8"/><path d="M0-28Q7-19 0-12Q-7-19 0-28" fill="currentColor"/><circle cx="11.5" cy="-28" r="1.6" fill="currentColor"/>')}
    <circle r="7" stroke-width="2"/><circle r="3" fill="currentColor"/>
    </svg>`
}
