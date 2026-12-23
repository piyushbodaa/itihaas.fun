import { stories } from './stories.js'

export const main = stories.filter((s) => !s.optional)
export const lookup = (id) => stories.find((s) => s.id === id)
export const nextChapter = (s) => main.find((c) => c.art > s.art)
export const isFinale = (s) => !s.optional && s.grade !== nextChapter(s)?.grade
export const stamp = (s) => Math.max(1, 3 - s.misses)

export function fresh() {
  return { found: 0, leg: 0, misses: 0, relics: 0, rejected: 0, fails: 0, watched: false }
}

export function valid(s, r) {
  // The previous board game recorded a shuffled order in place of a checkpoint.
  if (!r || ![r.found, r.misses].every((x) => Number.isSafeInteger(x) && x >= 0) || r.found > 3) return false
  if (Number.isSafeInteger(r.leg)) return r.leg >= 0
  const n = 3 + s.decoys.length
  return (
    Array.isArray(r.order) &&
    r.order.length === n &&
    new Set(r.order).size === n &&
    r.order.every((i) => Number.isInteger(i) && i >= 0 && i < n)
  )
}

export function loadGame(data) {
  const game = { current: null, runs: {}, stars: {} }
  for (const s of stories) {
    if (valid(s, data?.runs?.[s.id])) game.runs[s.id] = data.runs[s.id]
    if ([1, 2, 3].includes(data?.stars?.[s.id])) game.stars[s.id] = data.stars[s.id]
    if (s.id === data?.current) game.current = s.id
  }
  return game
}
// Take progress from the stored save, except the run of the chapter being played in this tab.
export function mergeSaves(game, stored, own) {
  const mine = game.runs[own]
  game.runs = { ...stored.runs }
  delete game.runs[own]
  if (mine) game.runs[own] = mine
  for (const [id, n] of Object.entries(stored.stars)) game.stars[id] = Math.max(game.stars[id] || 0, n)
  return game
}
export function closeStory(game, s) {
  const run = game.runs[s.id]
  if (!run || run.found !== 3) return
  game.stars[s.id] = Math.max(game.stars[s.id] || 0, stamp(run))
  delete game.runs[s.id]
  const open = (c) => !game.stars[c.id]
  game.current = main.find((c) => c.art > s.art && open(c))?.id || main.find(open)?.id || null
}
