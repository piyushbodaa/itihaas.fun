import { stories } from '../src/stories.js'
import { quests } from '../src/quests.js'
import { missions } from '../src/world/missions.js'
import { Expedition, resumeMission } from '../src/world/expedition.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { pilot } from './player.js'
test('walk every route through to the end using real movement, combat and choices', () => {
  assert.equal(missions.length, 47)
  const fails = []
  for (const s of stories) {
    const run = { found: 0 }
    resumeMission(s, run)
    const w = new Expedition(s, run)
    assert.equal(w.mission.acts.length, 3)
    assert.equal(w.map.steps.at(-1).right, quests[s.art - 1].answer)
    let seen = 0
    for (let i = 0; i < 120 * 180 && !w.finished; i++) {
      if (w.pause?.type === 'fail' || seen++ > 120 * 31) {
        fails.push([s.art, w.verb, w.count, w.leg.index, w.pause?.body, w.p.x, w.p.z, w.target?.z])
        break
      }
      const current = w.leg
      w.update(1 / 120, pilot(w))
      if (current !== w.leg) seen = 0
    }
    if (w.finished) {
      assert.equal(run.found, 3)
      assert.equal(run.misses, 0)
    } else if (!fails.some((f) => f[0] === s.art)) fails.push([s.art, w.verb])
  }
  assert.deepEqual(fails, [])
})

import { evidence, models } from '../src/world/evidence.js'
import { talents, layout } from '../src/world/expedition.js'
import { fresh } from '../src/campaign.js'
test('chapter-specific investigations, sources, scenes and roles align with each mission', () => {
  assert.equal(evidence.length, stories.length)
  assert.equal(new Set(missions.map((m) => m.role)).size, 47)
  for (const s of stories) {
    const w = layout(s.art),
      m = missions[s.art - 1]
    assert.ok(talents[m.talent])
    assert.equal(w.steps.filter((l) => l.verb === 'recover').length, 1)
    assert.ok(w.acts.every((a) => a.voice.length > 50 && a.moves.length >= 2))
    for (const leg of w.steps) {
      assert.ok(leg.end > leg.start && leg.text, leg.verb)
      if (leg.verb === 'choose') {
        assert.ok(leg.points.every((p) => p.label))
        assert.ok(leg.hint)
        assert.notEqual(leg.right, leg.wrong)
      }
      if (leg.verb === 'recover') {
        assert.ok(leg.choices.every((x) => models[x]))
        assert.equal(new Set(leg.choices).size, 3)
        assert.equal(leg.points.filter((p) => p.model === leg.correct).length, 1)
      }
    }
  }
})

test('a missed turn has an explanation, and a retry does not lose the chapter', () => {
  const s = stories[0],
    run = { ...fresh(), leg: 2 }
  const w = new Expedition(s, run)
  const wrong = w.points.find((p) => !p.correct)
  Object.assign(w.p, { x: wrong.x, z: wrong.z })
  w.update(0.01, { use: true })
  assert.equal(w.pause.type, 'hint')
  assert.equal(run.misses, 1)
  assert.match(w.pause.body, /no year zero/)
  w.proceed()
  assert.equal(w.target.correct, true)
  const right = w.points.find((p) => p.correct)
  Object.assign(w.p, { x: right.x, z: right.z })
  w.update(0.01, { use: true })
  for (let i = 0; i < 90; i++) w.update(1 / 120)
  assert.equal(run.found, 1)
  assert.equal(run.leg, 3)
  const save = JSON.parse(JSON.stringify(run))
  resumeMission(s, save)
  assert.equal(new Expedition(s, save).verb, 'talk')
})

test('a rejected find no longer receives the interact prompt', () => {
  const s = stories[0]
  const w = new Expedition(s, { ...fresh(), leg: layout(s.art).steps.findIndex((l) => l.verb === 'recover') })
  for (const point of w.points.filter((p) => p.model !== w.leg.correct)) {
    Object.assign(w.p, { x: point.x, z: point.z })
    w.update(0.01, { use: true })
    assert.equal(w.pause.type, 'hint')
    w.proceed()
    assert.equal(w.inReach, false)
    assert.notEqual(w.target, point)
  }
  assert.equal(w.target.model, w.leg.correct)
})

test('standing in the guardian’s warning circles costs health and retry restores the checkpoint', () => {
  const s = stories.at(-1)
  const run = { ...fresh(), leg: layout(s.art).steps.findIndex((l) => l.verb === 'boss') }
  resumeMission(s, run)
  const w = new Expedition(s, run)
  w.update(0.01, { cast: true })
  for (let i = 0; i < 2400; i++) w.update(1 / 120)
  assert.equal(w.pause.type, 'fail')
  assert.ok(w.p.hp <= 0)
  w.proceed()
  assert.equal(w.verb, 'boss')
  assert.equal(w.p.hp, w.maxHp)
  assert.equal(run.found, 2)
})
