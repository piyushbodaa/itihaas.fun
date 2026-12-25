import { stories } from '../src/stories.js'
import { quests } from '../src/quests.js'
import { missions } from '../src/world/missions.js'
import { Expedition, resumeMission, terrain } from '../src/world/expedition.js'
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

test('spinning compasses stay out of rivers and remain reachable during combat', () => {
  for (const s of stories) {
    const map = layout(s.art)
    for (let i = 0; i < 3; i++) {
      const act = map.acts[i]
      const rel = act.relic
      assert.ok(rel, `${s.id} act ${i + 1}`)
      assert.equal(
        map.rivers.some((r) => rel.z >= r.waterStart && rel.z <= r.waterEnd),
        false,
        `${s.id} act ${i + 1} relic in river`,
      )
      const combatSteps = map.steps.filter(
        (st) => st.act === i && ['fight', 'boss', 'guard', 'recover'].includes(st.verb),
      )
      if (combatSteps.length) {
        assert.ok(
          combatSteps.some((st) => st.start - 5 <= rel.z + 2 && rel.z <= st.end + 1.25),
          `${s.id} act ${i + 1} relic unreachable in combat`,
        )
      }
    }
  }
})

test('fighting near a recover stand defends instead of deducting a star, and rejected stands persist', () => {
  const s = stories[0]
  const recLeg = layout(s.art).steps.findIndex((l) => l.verb === 'recover')
  const run = { ...fresh(), leg: recLeg }
  const w = new Expedition(s, run)
  const wrong = w.points.find((p) => p.model !== w.leg.correct)
  Object.assign(w.p, { x: wrong.x, z: wrong.z })
  const foe = w.enemies[0]
  Object.assign(foe, { x: wrong.x + 1.5, z: wrong.z, awake: true })
  assert.equal(w.threat, true)
  assert.equal(w.prompt, 'Strike')
  const hpBefore = foe.hp
  w.update(0.01, { use: true })
  assert.equal(w.pause, null)
  assert.equal(run.misses, 0)
  assert.ok(foe.hp < hpBefore)

  // Once the threat is gone, inspecting the wrong stand persists its rejection across reload/retry.
  foe.hp = 0
  w.atk = 0
  w.hitstop = 0
  w.update(0.01, { use: true })
  assert.equal(w.pause?.type, 'hint')
  assert.equal(run.misses, 1)
  assert.ok(run.rejected > 0)
  const reloaded = new Expedition(s, JSON.parse(JSON.stringify(run)))
  assert.equal(reloaded.points.filter((p) => p.rejected).length, 1)
})

test('prompts, scholar recall, flow cooldown, sail cast block, and leap bump behave cleanly', () => {
  // Sail blocks compass cast and does not label use as Strike.
  const sailStory = stories.find((s) => layout(s.art).steps[0].verb === 'sail')
  const sail = new Expedition(sailStory, { ...fresh(), leg: 0 })
  assert.equal(sail.prompt, '')
  sail.update(0.01, { cast: true })
  assert.equal(sail.disc, null)
  assert.equal(sail.cast, 0)

  // Scholar compass recall matches recallMax.
  const scholarStory = stories.find((s) => missions[s.art - 1].talent === 'scholar')
  const fightLeg = layout(scholarStory.art).steps.findIndex((l) => l.verb !== 'sail' && l.verb !== 'ride')
  const scholar = new Expedition(scholarStory, { ...fresh(), leg: fightLeg })
  assert.equal(scholar.recallMax, 0.95)
  scholar.throwDisc()
  assert.equal(scholar.recall, scholar.recallMax)

  // Flow valve turns are independent from dodge cooldown.
  const flowStory = stories.find((s) => layout(s.art).steps.some((l) => l.verb === 'flow'))
  const flowLeg = layout(flowStory.art).steps.findIndex((l) => l.verb === 'flow')
  const flow = new Expedition(flowStory, { ...fresh(), leg: flowLeg })
  Object.assign(flow.p, { x: flow.target.x, z: flow.target.z })
  flow.cool = 0.9
  const turnsBefore = flow.target.turns
  flow.use()
  assert.equal(flow.target.turns, turnsBefore - 1)

  // Rolling into a leap log clears dash velocity so it does not double-bump.
  const leapStory = stories[0]
  const leapLeg = layout(leapStory.art).steps.findIndex((l) => l.verb === 'leap')
  const leap = new Expedition(leapStory, { ...fresh(), leg: leapLeg })
  leap.dash = 0.35
  leap.p.z = leap.points[0].z - 0.1
  leap.p.y = 0
  leap.travel(0.01)
  assert.equal(leap.dash, 0)
  assert.equal(leap.p.vz, 0)
})

test('river boundaries keep adjacent characters dry and boats afloat', () => {
  for (const s of stories) {
    const map = layout(s.art)
    for (const r of map.rivers) {
      // Boat starts completely afloat (stern -2.5m, bow +2.5m inside [waterStart, waterEnd]).
      const sail = new Expedition(s, { ...fresh(), leg: r.index })
      assert.ok(sail.p.z - 2.5 >= r.waterStart, `${s.id} boat stern outside water`)
      assert.ok(sail.p.z + 2.5 <= r.waterEnd, `${s.id} boat bow outside water`)

      // Previous leg target/NPC stands on dry land above the water surface.
      const prev = map.steps[r.index - 1]
      if (prev) {
        assert.ok(prev.point.z < r.waterStart, `${s.id} prev point in river`)
        assert.ok(
          terrain(map, prev.point.x, prev.point.z) > r.y + 0.048,
          `${s.id} prev point below water surface`,
        )
        for (const pt of prev.points || []) assert.ok(pt.z < r.waterStart, `${s.id} prev target in river`)
      }

      // Next leg starts on dry shore past the river end.
      const next = map.steps[r.index + 1]
      if (next) {
        const after = new Expedition(s, { ...fresh(), leg: next.index })
        assert.ok(after.p.z > r.waterEnd, `${s.id} post-sail start in river`)
      }
    }
  }
})

test('mashing the action button cannot dismiss dialogue before it can be read', () => {
  const w = new Expedition(stories[0], fresh())
  w.dialogue()
  for (let i = 0; i < 60; i++) w.update(1 / 120, { use: true })
  assert.equal(w.pause?.type, 'voice')
  for (let i = 0; i < 20; i++) w.update(1 / 120, { use: true })
  assert.equal(w.pause, null)
})

test('standing still and holding Strike loses a fight, while dodging the rings wins it', () => {
  for (const s of stories)
    layout(s.art).steps.forEach((step, leg) => {
      if (step.verb !== 'fight') return
      const play = (dodges) => {
        const run = { ...fresh(), leg }
        resumeMission(s, run)
        const w = new Expedition(s, run)
        for (let i = 0; i < 120 * 40 && !w.clearing && !w.pause; i++) {
          const ring = w.enemies.some((e) => e.hp > 0 && e.charge > 0 && e.charge < 0.12)
          w.update(1 / 120, { hold: true, use: i === 0, dodge: dodges && ring })
        }
        return w
      }
      const still = play(false)
      assert.equal(still.pause?.type, 'fail', s.id)
      assert.equal(still.run.fails, 1)
      assert.ok(play(true).clearing, s.id)
    })
})

test('the keeper specialty survives one more blow than other roles', () => {
  const blows = (talent) => {
    const s = stories.find((s) => missions[s.art - 1].talent === talent)
    const w = new Expedition(s, fresh())
    let n = 0
    for (; !w.pause; n++) {
      w.inv = 0
      w.hurt(3)
    }
    return n
  }
  assert.equal(blows('scout'), 4)
  assert.equal(blows('keeper'), 5)
})

test('corrupted rejection flags cannot make the right answer unreachable on resume', () => {
  for (const s of stories) {
    for (const leg of layout(s.art).steps.filter((l) => ['choose', 'recover'].includes(l.verb))) {
      const run = { ...fresh(), leg: leg.index, rejected: 7 }
      resumeMission(s, run)
      const w = new Expedition(s, run)
      const correct = w.points.find((p) => p.correct || (leg.verb === 'recover' && p.model === leg.correct))
      assert.deepEqual(
        w.points.filter((p) => !p.rejected),
        [correct],
      )
      assert.equal(w.target, correct)
    }
  }
})
