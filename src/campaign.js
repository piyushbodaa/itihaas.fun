import { stories } from './stories.js'

export const main = stories.filter((s) => !s.optional)
export const lookup = (id) => stories.find((s) => s.id === id)
export const nextChapter = (s) => main.find((c) => c.art > s.art)
export const isFinale = (s) => !s.optional && s.grade !== nextChapter(s)?.grade
export const stamp = (s) => Math.max(1, 3 - s.misses)

export function shuffle(length, rng) {
  const order = Array.from({ length }, (_, i) => i)
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (order.every((n, i) => n === i)) order.push(order.shift())
  return order
}

export function fresh(chapter, rng) {
  return {
    found: 0,
    misses: 0,
    order: shuffle(3 + chapter.decoys.length, rng),
    prompts: chapter.stops[0].date ? [0, 1, 2] : shuffle(3, rng),
    options: shuffle(3, rng),
    matched: 0,
    tiles: isFinale(chapter) ? shuffle(chapter.grade >= 9 ? 8 : 6, rng) : [],
  }
}
export function valid(s, r) {
  const permutation = (a, n) =>
    Array.isArray(a) &&
    a.length === n &&
    new Set(a).size === n &&
    a.every((i) => Number.isInteger(i) && i >= 0 && i < n)
  return (
    r &&
    [r.found, r.matched, r.misses].every((n) => Number.isInteger(n) && n >= 0) &&
    r.found <= 3 &&
    r.matched <= 3 &&
    (!r.matched || r.found === 3) &&
    permutation(r.order, 3 + s.decoys.length) &&
    permutation(r.prompts, 3) &&
    permutation(r.options, 3) &&
    permutation(r.tiles, isFinale(s) ? (s.grade >= 9 ? 8 : 6) : 0)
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
export function solved(r) {
  return r.matched === 3 && r.tiles.every((a, i) => a === i)
}
export function choose(r, i) {
  if (r.matched === 3) return
  const exploring = r.found < 3
  const answer = exploring ? r.found : r.prompts[r.matched]
  if (answer !== i) {
    r.misses++
    return false
  }
  if (exploring) r.found++
  else r.matched++
  return true
}

export function complete(game, s) {
  const run = game.runs[s.id]
  if (!run || !solved(run)) return
  closeStory(game, s)
}

export function closeStory(game, s) {
  const run = game.runs[s.id]
  if (!run || run.found !== 3) return
  game.stars[s.id] = Math.max(game.stars[s.id] || 0, stamp(run))
  delete game.runs[s.id]
  game.current = nextChapter(s)?.id || main.find((c) => !game.stars[c.id])?.id || null
}
