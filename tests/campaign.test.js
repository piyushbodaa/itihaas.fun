import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stories } from '../src/stories.js'
import { books, reading } from '../src/sources.js'
import {
  main,
  nextChapter,
  fresh,
  stamp,
  loadGame,
  choose,
  complete,
  solved,
  valid,
  isFinale,
} from '../src/campaign.js'

test('the path follows the printed books and keeps the syllabus supplement separate', () => {
  assert.deepEqual(
    [6, 7, 8, 9, 10, 11, 12].map((grade) => main.filter((s) => s.grade === grade).length),
    [5, 8, 6, 3, 5, 7, 12],
  )
  assert.equal(stories.length, 47)
  assert.equal(new Set(stories.map((c) => c.id)).size, 47)
  assert.equal(main.filter(isFinale).length, 7)
  assert.equal(main[0].id, 'fees1-4')
  assert.equal(main.at(-1).id, 'lehs3-12')
  assert.equal(nextChapter(main.find((c) => c.id === 'iest2-3')).id, 'jess3-1')
  assert.match(reading(main.find((s) => s.id === 'kehs1-3')), /kehs102.pdf#page=30$/)
  assert.match(reading(main.at(-1)), /lehs304.pdf$/)
})

test('every chapter has three distinct clues, a source and its own illustration', () => {
  for (const s of stories) {
    assert.ok(books[s.book], s.id)
    assert.equal(s.stops.length, 3)
    const items = [...s.stops.map((p) => p.item), ...s.decoys]
    assert.equal(new Set(items).size, items.length)
    assert.equal(new Set(s.stops.map((p) => p.clue)).size, 3)
    assert.ok(s.stops.every((p) => p.item && p.story.length > 80 && p.prompt && p.clue))
    const dates = s.stops.map((p) => p.date)
    assert.ok(dates.every((d) => !d) || dates.every((d, i) => Number(d) > Number(dates[i - 1] || 0)), s.title)
    assert.match(reading(s), /^https:\/\/(ncert\.nic\.in|cbseacademic\.nic\.in)\//)
    assert.equal(readFileSync('public/scenes/' + s.art + '.webp').toString('ascii', 8, 12), 'WEBP')
  }
})

test('all campaigns finish, retain high scores and survive reloads', () => {
  for (const s of stories) {
    let data = loadGame(null)
    for (const misses of [1, 0, 4]) {
      data.current = s.id
      data.runs[s.id] = fresh(s, () => 0.32)
      for (let i = 0; i < misses; i++) assert.equal(choose(data.runs[s.id], 3), false)
      for (const i of [0, 1, 2]) {
        data = loadGame(JSON.parse(JSON.stringify(data)))
        assert.equal(choose(data.runs[s.id], i), true)
      }
      const run = data.runs[s.id]
      assert.equal(stamp(run), Math.max(1, 3 - misses))
      assert.equal(solved(run), false)
      for (const i of run.prompts) assert.equal(choose(run, i), true)
      if (isFinale(s)) {
        assert.equal(solved(run), false)
        run.tiles.sort((a, b) => a - b)
      }
      assert.equal(solved(run), true)
      complete(data, s)
      assert.equal(data.runs[s.id], undefined)
      assert.equal(data.stars[s.id], misses === 1 ? 2 : 3)
    }
  }
})
test('malformed saves cannot inject invalid moves', () => {
  const s = main[0]
  const run = fresh(s, () => 0.42)
  assert.equal(valid(s, run), true)
  run.order[0] = run.order[1]
  const game = loadGame({ current: 'bad', runs: { [s.id]: run }, stars: { [s.id]: 8 } })
  assert.deepEqual(game, { current: null, runs: {}, stars: {} })
})
