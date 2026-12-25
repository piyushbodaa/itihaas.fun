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
  mergeSaves,
  closeStory,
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

test('stars persist across replays and the next chapter follows the printed book', () => {
  for (const s of stories) {
    let data = loadGame(null)
    for (const misses of [1, 0, 4]) {
      data.current = s.id
      data.runs[s.id] = { ...fresh(), misses }
      closeStory(data, s)
      assert.equal(data.current, s.id)
      data = loadGame(JSON.parse(JSON.stringify(data)))
      data.runs[s.id].found = 3
      assert.equal(stamp(data.runs[s.id]), Math.max(1, 3 - misses))
      closeStory(data, s)
      assert.equal(data.runs[s.id], undefined)
      assert.equal(data.stars[s.id], misses === 1 ? 2 : 3)
      if (nextChapter(s)) assert.equal(data.current, nextChapter(s).id)
    }
  }
})

test('malformed saves cannot inject invalid moves', () => {
  const s = main[0]
  const run = fresh()
  assert.equal(valid(s, run), true)
  run.leg = -14
  const game = loadGame({ current: 'bad', runs: { [s.id]: run }, stars: { [s.id]: 8 } })
  assert.deepEqual(game, { current: null, runs: {}, stars: {} })
})

import { quests } from '../src/quests.js'
import { films } from '../src/films.js'

test('each stop has an original film, captions, interactive story and ending', () => {
  assert.equal(films.length, stories.length)
  assert.equal(quests.length, stories.length)
  assert.equal(new Set(quests.map((q) => q.name)).size, stories.length)
  assert.equal(new Set(films.map((f) => f.lines[0])).size, stories.length)
  for (const { art, title } of stories) {
    const q = quests[art - 1],
      f = films[art - 1]
    assert.ok(Object.values(q).every(Boolean), title)
    assert.notEqual(q.answer, q.other)
    assert.equal(f.cuts.length, f.lines.length)
    assert.ok(f.lines.every(Boolean) && f.target && f.x > 0 && f.x < 100 && f.y > 0 && f.y < 100)
    assert.ok(f.cuts.every((cut, i) => cut < f.duration && (!i || cut > f.cuts[i - 1])))
    assert.equal(readFileSync('public/stills/' + art + '.webp').toString('ascii', 8, 12), 'WEBP')
    const film = readFileSync('public/film/' + art + '.mp4')
    assert.equal(film.toString('ascii', 4, 8), 'ftyp')
    assert.ok(
      film.indexOf('moov') < film.indexOf('mdat') && film.includes('avc1') && film.includes('mp4a'),
      title,
    )
  }
})

test('continuing skips finished chapters and two tabs keep each other’s progress', () => {
  const [a, b, c] = main
  const game = loadGame({ current: a.id, runs: { [a.id]: { ...fresh(), found: 3 } }, stars: { [b.id]: 3 } })
  closeStory(game, a)
  assert.equal(game.current, c.id)

  const mine = loadGame({ current: a.id, runs: { [a.id]: { ...fresh(), leg: 2 } }, stars: { [c.id]: 1 } })
  const theirs = loadGame({
    current: b.id,
    runs: { [a.id]: fresh(), [b.id]: { ...fresh(), leg: 4 } },
    stars: { [c.id]: 3 },
  })
  mergeSaves(mine, theirs, a.id)
  assert.equal(mine.current, a.id)
  assert.equal(mine.runs[a.id].leg, 2)
  assert.equal(mine.runs[b.id].leg, 4)
  assert.equal(mine.stars[c.id], 3)
})

import { matches } from '../src/library.js'

test('search matches roles, places, apostrophes and exact class and chapter numbers', () => {
  assert.deepEqual(matches('hill fort courier'), [stories[14]])
  assert.equal(matches('Dholavira').includes(stories[2]), true)
  assert.equal(matches("India's Cultural Roots").includes(stories[3]), true)
  assert.deepEqual(
    matches('Class 6'),
    stories.filter((s) => s.grade === 6),
  )
  assert.deepEqual(matches('Class 12 theme 11'), [stories[45]])
  assert.deepEqual(matches('Class 6 Chapter 4'), [stories[0]])
  assert.deepEqual(matches('???'), [])
})
