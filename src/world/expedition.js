import { models } from './evidence.js'
import { missions } from './missions.js'

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function seed(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const talents = {
  scout: 'Longer rolls and wider search range',
  maker: 'Double impact against debris and stronger compass strikes',
  voyager: 'Swift boats and extra time on routes',
  keeper: 'Stronger wards and three extra health points',
  rider: 'Faster gallop and shorter dodge recovery',
  scholar: 'Faster compass recall and wider search range',
}
// Shades punish a player who stands still and holds Strike. Dodge the ring, then attack.
const SHADE = { hp: 9, rest: 0.8, hit: 3, guarded: 0.25 }
// A ward already punishes standing still, so its two waves are gentler.
const WARD_SHADE = { hp: 7, rest: 1.13, hit: 2, guarded: 1 }
// rest: seconds between an attack and the next warning ring.
// guarded: share of a staff blow that lands while the ring is up. Slams and the compass ignore it.
const HURT_STUN = 0.4
const lengths = {
  recover: 39,
  deer: 8,
  talk: 13,
  take: 12,
  give: 16,
  choose: 16,
  trail: 40,
  dig: 14,
  fight: 17,
  boss: 20,
  guard: 16,
  signal: 22,
  leap: 36,
  sail: 58,
  escort: 35,
  light: 31,
  ride: 64,
  race: 42,
  flow: 29,
  scan: 26,
  sneak: 36,
}
export const battle = (verb) => ['fight', 'boss', 'guard'].includes(verb)
export const timed = (verb) => ['light', 'race', 'ride', 'sail', 'trail'].includes(verb)
const longRoute = (verb) => ['race', 'ride', 'sail'].includes(verb)
export const center = (id, z) => 1.95 * (Math.sin(z * 0.063 + id) - Math.sin(id)) + 0.8 * Math.sin(z * 0.14)
export function terrain(map, x, z) {
  const land = map.acts.find((a) => z < a.end) || map.acts[2]
  const t = clamp((z - land.start) / (land.end - land.start), 0, 1)
  const water = map.rivers.find((s) => z >= s.waterStart && z <= s.waterEnd)
  const path = x - center(map.id, z)
  const flat = (s) => 0.57 * Math.sin(s * 0.087 + map.id) + 0.24 * Math.sin(s * 0.167)
  if (water && Math.abs(path) < 9.7) return water.y
  let y = land.base + land.rise * t * t * (3 - 2 * t) + flat(z) + 0.08 * Math.sin(x * 0.68 + z * 0.18)
  for (const r of map.rivers) {
    const edge = Math.max(0, r.waterStart - z, z - r.waterEnd)
    if (edge < 5 && Math.abs(path) < 10) y = r.y + (y - r.y) * clamp(edge / 5, 0, 1)
  }
  return y
}
export function layout(id) {
  const mission = missions[id - 1],
    rand = seed(313 * id)
  const map = { id, acts: [], steps: [], rivers: [], props: [] }
  let z = 0,
    base = 0
  mission.acts.forEach((part, i) => {
    const rise =
      part.scene === 'fort' ? 12 : part.scene === 'ruins' && id === 18 ? -9 : part.scene === 'wild' ? 2 : 0
    const act = { ...part, base, rise, start: z, first: map.steps.length }
    map.acts.push(act)
    part.moves.forEach(({ verb, ...move }, j) => {
      const start = z,
        length = lengths[verb]
      z += length
      const pos = (offset, p = 1) => ({ x: center(id, start + length * p) + offset, z: start + length * p })
      const side = rand() < 0.5 ? 1 : -1
      const point = pos(verb === 'deer' ? 0 : side * (0.7 + rand() * 2.6))
      const leg = {
        ...move,
        verb,
        start,
        end: z,
        act: i,
        index: map.steps.length,
        first: j === 0,
        last: j === part.moves.length - 1,
        point,
        side,
      }
      const group = (count, width, kind) =>
        Array.from({ length: count }, (_, k) => ({
          ...pos((k % 2 ? -1 : 1) * side * width * (0.68 + 0.32 * rand()), (k + 1) / count),
          kind,
        }))
      if (verb === 'recover') {
        const order = Math.floor(rand() * 3)
        leg.points = [-5.65, 0, 5.65].map((x, i) => ({
          ...pos(x, i === 1 ? 0.652 : 0.449),
          kind: 'display',
          model: move.choices[(i + order) % 3],
        }))
        leg.point = pos(0)
        leg.blocks = [pos(-3, 0.295), pos(3, 0.295), pos(-3.4, 0.705), pos(3.4, 0.705)]
      } else if (verb === 'choose') {
        leg.points = [
          { ...pos(-4), kind: 'banner', correct: side === 1 },
          { ...pos(4), kind: 'banner', correct: side !== 1 },
        ]
        leg.points.forEach((p) => (p.label = p.correct ? leg.right : leg.wrong))
      } else if (longRoute(verb)) {
        leg.points = group(verb === 'race' ? 4 : 5, 4.3, 'gate')
        leg.rocks = leg.points.map((p) => ({ ...p, x: 2 * center(id, p.z) - p.x, z: p.z - 2 }))
      } else if (verb === 'signal') leg.points = group(3, 5, 'gong')
      else if (verb === 'scan') leg.points = group(3, 5.6, 'cache')
      else if (verb === 'escort')
        leg.points = [...group(3, 5.3, 'walker').slice(0, 2), { ...pos(0), kind: 'gate' }]
      else if (verb === 'light') leg.points = group(3, 5, 'brazier')
      else if (verb === 'flow') leg.points = group(3, 5, 'valve')
      else if (verb === 'sneak') leg.points = group(4, 0, 'watch').slice(0, 3)
      else if (verb === 'leap') leg.points = group(4, 0, 'log').slice(0, 3)
      else if (verb === 'trail') leg.points = group(6, 4, 'track')
      if (verb === 'sail') {
        leg.waterStart = start === 0 ? -4 : start + 2
        leg.waterEnd = z
        map.rivers.push(leg)
      }
      map.steps.push(leg)
    })
    act.end = z
    const actSteps = map.steps.slice(act.first)
    const anchor =
      actSteps.find((s) => battle(s.verb) || s.verb === 'recover') ||
      actSteps.find((s) => s.verb !== 'sail') ||
      actSteps[0]
    const relicZ = anchor.start + Math.min(4.5, (anchor.end - anchor.start) * 0.45)
    act.relic = { x: center(id, relicZ) + (rand() > 0.5 ? 6.2 : -6.2), z: relicZ }
    base += rise
  })
  map.length = z
  const rivers = map.rivers
  map.rivers = []
  for (const r of rivers) {
    const y0 = terrain(map, center(id, r.start), r.start)
    const y1 = terrain(map, center(id, r.end), r.end)
    r.y = Math.min(y0, y1) - 0.35
  }
  map.rivers = rivers
  return map
}

export function resumeMission(chapter, run) {
  const n = missions[chapter.art - 1].acts.flatMap((a) => a.moves).length
  // Old board saves retain earned notes and stars, but have no matching physical checkpoints.
  if (!(Number.isInteger(run.leg) && run.leg >= 0 && run.leg < n)) {
    run.legacy = run.found
    run.leg = 0
    run.watched = false
    run.found = 0
    run.speech = false
    run.misses = 0
    run.rejected = 0
    run.fails = 0
  }
  run.fails = Math.max(0, run.fails | 0)
  const leg = layout(chapter.art).steps[run.leg]
  run.found = leg.act
  run.legacy = clamp(run.legacy | 0, 0, 3)
  run.relics = (run.relics | 0) & 7
  // A stale or damaged save must never disable the only correct answer.
  const correct =
    leg.verb === 'choose'
      ? leg.points.findIndex((p) => p.correct)
      : leg.verb === 'recover'
        ? leg.points.findIndex((p) => p.model === leg.correct)
        : -1
  run.rejected = correct < 0 ? 0 : run.rejected & ((1 << leg.points.length) - 1) & ~(1 << correct)
}

const combatTips = {
  fight: 'Dodge the red rings, then strike. Slams and the compass ignore a shade’s guard.',
  guard: 'Intercept the shades before they reach the blue ward.',
  boss: 'Dodge the red rings. Strike between attacks to break the guardian’s armour.',
}
const hints = {
  recover: 'Search the stands. Evade or fight the shades. Inspect a find up close.',
  trail: 'Stay close to the deer. Run through its golden tracks.',
  ride: 'Steer through each pair of flags. Jump the boulders or ride around.',
  sail: 'Steer between the flags. Fight the current and avoid the rocks.',
  race: 'Sprint between each pair of flags before time runs out.',
  scan: 'Follow the pulse. Send the compass near buried traces, then collect them.',
  leap: 'Jump just before each obstacle. A roll cannot clear it.',
  flow: 'Turn the marked wheel until the channel points downstream.',
  light: 'Light all three fires before the first one dies out.',
  escort: 'Reach each traveller. Slow down if they fall behind.',
  signal: 'Get within range, then throw your compass at each gong.',
  sneak: 'Avoid the red sight cones. A compass throw briefly blinds a watcher.',
  dig: 'Strike the obstruction repeatedly. Jump and strike for a heavy blow.',
  deer: 'Move forward to the deer. The gold marker shows how far to go.',
  choose: 'Walk to a banner and confirm. Your journal has a clue.',
}
export class Expedition {
  constructor(chapter, run, events = () => {}) {
    this.chapter = chapter
    this.map = layout(chapter.art)
    this.mission = missions[chapter.art - 1]
    this.trait = this.mission.talent
    this.maxHp = this.trait === 'keeper' ? 13 : 10
    this.recallMax = this.trait === 'scholar' ? 0.95 : 1.65
    this.range = ['scholar', 'scout'].includes(this.trait) ? 8 : 6
    this.events = events
    this.run = run
    this.time = 0
    this.pause = null
    this.shown = null // the dialogue on screen, and for how long
    this.shownFor = 0
    this.motion = 0
    this.elapsed = 0
    this.p = { x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, facing: 0, hp: this.maxHp }
    this.load(true)
    if (run.speech && this.leg.index > 0 && this.map.steps[this.leg.index - 1].first) this.dialogue()
  }
  get shade() {
    return this.verb === 'guard' ? WARD_SHADE : SHADE
  }
  get act() {
    return this.map.acts[this.leg.act]
  }
  get verb() {
    return this.leg.verb
  }
  get relic() {
    return !(this.run.relics & (1 << this.leg.act)) ? this.act.relic : null
  }
  get nearbyRelic() {
    return this.relic && distance(this.relic, this.p) < 2.25
  }
  get target() {
    if (this.verb === 'recover' && this.claimed) return this.leg.point
    if (this.verb === 'choose' || this.verb === 'recover')
      return this.points.reduce((a, b) => {
        if (a.rejected) return b
        if (b.rejected) return a
        return distance(this.p, a) < distance(this.p, b) ? a : b
      })
    if (battle(this.verb)) return this.closest() || this.leg.point
    if (this.verb === 'sneak' || this.verb === 'leap') return this.leg.point
    return this.points[this.count] || this.leg.point
  }
  get inReach() {
    return distance(this.p, this.target) < (this.verb === 'deer' ? 2.9 : 2.5)
  }
  get threat() {
    return (
      this.verb === 'recover' &&
      !this.claimed &&
      this.enemies.some((e) => e.hp > 0 && e.awake && distance(e, this.p) < 3.5)
    )
  }
  get prompt() {
    if (this.pause) return this.pause.type === 'fail' ? 'Retry' : 'Continue'
    if (this.nearbyRelic) return 'Read trace'
    if (battle(this.verb) || this.verb === 'dig') return 'Strike'
    if (this.verb === 'recover') {
      if (this.threat) return 'Strike'
      if (this.inReach) return this.claimed ? 'Deliver' : 'Inspect'
      return 'Strike'
    }
    if (this.verb === 'ride' || this.verb === 'sail') return ''
    if (this.verb === 'flow') return 'Turn'
    if (this.verb === 'choose') return 'Confirm'
    if (['scan', 'signal'].includes(this.verb) && !this.target.revealed) return 'Cast'
    if (this.verb === 'light') return 'Ignite'
    if (this.verb === 'talk') return 'Speak'
    if (this.verb === 'give') return 'Deliver'
    if (this.verb === 'deer') return 'Touch'
    if (this.verb === 'take' || this.verb === 'scan') return 'Collect'
    return ''
  }
  get hint() {
    return (
      combatTips[this.verb] ||
      hints[this.verb] ||
      'Follow the gold marker. Use the action when you are close.'
    )
  }
  load(reset) {
    const leg = (this.leg = this.map.steps[this.run.leg]),
      p = this.p
    if (reset)
      Object.assign(p, { x: center(this.map.id, leg.start), z: leg.start, hp: this.maxHp, facing: 0 })
    Object.assign(p, { vx: 0, vz: 0, y: 0, vy: 0 })
    this.elapsed =
      this.count =
      this.dash =
      this.cool =
      this.turnCool =
      this.atk =
      this.hitstop =
      this.inv =
      this.stun =
      this.recall =
      this.cast =
      this.fall =
      this.combo =
      this.pulse =
      this.auto =
      this.slow =
      this.timer =
      this.wave =
        0
    const rejectedMask = ['recover', 'choose'].includes(leg.verb) ? this.run.rejected | 0 : 0
    this.points =
      leg.points?.map((t, i) => ({
        ...t,
        turns: ((this.chapter.art + i * 2 + leg.index) % 3) + 1,
        rejected: Boolean(rejectedMask & (1 << i)),
      })) || []
    this.claimed = false
    this.stone = 5
    this.ward = { ...leg.point, z: leg.start + 6, hp: this.trait === 'keeper' ? 10 : 7 }
    this.pack = this.run.cargo === true || leg.verb === 'give'
    this.enemies = []
    this.followers = []
    this.deer = { x: center(this.chapter.art, leg.start + 3), z: leg.start + 3 }
    this.disc = null

    this.notice = ''
    this.alert = 0
    this.active = false
    this.pause = null
    this.clearing = 0
    this.ward.max = this.ward.hp
    if (battle(leg.verb) || leg.verb === 'recover') this.spawn()
    if (leg.verb === 'recover')
      this.enemies.forEach((e, i) => {
        e.home = leg.start + 13 + i * 8
        e.z = e.home
        e.x = center(this.map.id, e.z) + (i % 2 ? 3 : -3)
        e.wait = 0.1
      })
    if (['ride', 'sail'].includes(leg.verb)) {
      p.z = leg.verb === 'sail' && leg.start > 0 ? leg.start + 5 : leg.start
      p.x = center(this.chapter.art, p.z)
      p.facing = 0
    } else if (leg.index > 0 && this.map.steps[leg.index - 1].verb === 'sail' && p.z < leg.start + 1) {
      p.z = leg.start + 1
      if (reset) p.x = center(this.chapter.art, p.z)
    }
    if (leg.verb === 'sneak') this.patrol(0)
    this.events('leg', leg)
  }
  spawn() {
    const boss = this.verb === 'boss'
    const n = boss ? 1 : this.verb === 'guard' || this.chapter.grade < 8 ? 2 : 3
    for (let i = 0; i < n; i++) {
      const hp = boss ? 34 + this.chapter.grade : this.shade.hp + Math.floor((this.chapter.grade - 6) / 2)
      this.enemies.push({
        x: this.leg.point.x + (i - (n - 1) / 2) * 4,
        z: this.leg.start + 10 + 3 * i,
        hp,
        max: hp,
        boss,
        charge: 0,
        wait: 0.45 + i * 0.45,
        stun: 0,
        hit: 0,
        facing: Math.PI,
        speed: boss ? 2.55 : 2.2 + 0.18 * i + 0.12 * (this.chapter.grade - 6),
        serial: this.wave * 4 + i,
        phase: 0,
      })
    }
  }
  closest() {
    let best = null,
      d = Infinity
    for (const e of this.enemies)
      if (e.hp > 0 && distance(e, this.p) < d) {
        best = e
        d = distance(e, this.p)
      }
    return best
  }
  message(text, seconds = 2.6) {
    this.notice = text
    this.alert = seconds
  }
  dialogue() {
    this.pause = { type: 'voice', title: this.act.place, body: this.act.voice }
  }
  fail(text) {
    if (this.pause) return
    this.pause = { type: 'fail', title: 'Back to the checkpoint', body: text }
    this.run.fails = (this.run.fails | 0) + 1
    this.events('fail')
    this.events('save')
  }
  proceed() {
    if (!this.pause) return
    if (this.pause.type === 'fail') this.load(true)
    else {
      this.run.speech = false
      this.pause = null
      this.events('save')
    }
  }
  clear() {
    if (this.clearing || this.pause) return
    this.clearing = 0.66
    this.events('clear', this.target)
  }
  advance() {
    const { run, leg } = this
    run.leg++
    run.rejected = 0
    if (leg.verb === 'take') run.cargo = true
    if (leg.verb === 'give' || leg.last) run.cargo = false
    if (leg.last) {
      run.found = leg.act + 1
      this.p.hp = this.maxHp
    }
    run.speech = leg.first
    if (run.leg === this.map.steps.length) {
      this.finished = true
      this.events('finish')
      return
    }
    this.load(false)
    if (leg.first) this.dialogue()
    else if (leg.last) this.message('Journal restored  ·  ' + this.chapter.stops[leg.act].item, 3)
    this.events('save')
  }
  hurt(amount, source) {
    if (this.inv > 0 || this.clearing || this.pause) return
    const p = this.p
    this.inv = 1.05
    this.stun = HURT_STUN
    this.auto = 0 // a blow breaks the strike chain
    p.hp -= amount
    this.events('hurt', p)
    if (source) {
      const d = distance(p, source) || 1
      p.vx = ((p.x - source.x) / d) * 7
      p.vz = ((p.z - source.z) / d) * 7
    }
    if (p.hp <= 0)
      this.fail(
        'Your light faded. Roll as the warning ring fills, then strike while the shade recovers. Your last objective is safe.',
      )
  }
  hit(e, power) {
    if (e.hp <= 0) return
    e.hp -= power
    e.hit = 0.18
    if (!e.boss && !e.charge) e.stun = 0.29
    const d = distance(e, this.p) || 1
    if (!e.boss) {
      e.x += ((e.x - this.p.x) / d) * 0.53
      e.z += ((e.z - this.p.z) / d) * 0.53
    }
    this.hitstop = 0.046
    this.events(e.hp <= 0 ? 'break' : 'hit', e)
    if (e.boss && e.hp <= e.max / 2 && !e.phase) {
      e.phase = 1
      e.speed += 1.1
      this.message('The mask cracked. Double shockwaves incoming!', 3.4)
    }
  }
  strike() {
    if (this.atk > 0 || this.dash > 0 || this.stun > 0 || this.cast > 0) return
    const p = this.p
    this.combo = this.auto > 0 ? (this.combo % 3) + 1 : 1
    this.auto = 1.05
    const heavy = p.y > 0.32
    if (heavy) {
      p.vy = -10
      this.combo = 3
    }
    this.atk = this.combo === 3 ? 0.53 : 0.33
    this.events('swing', p)
    if (this.verb === 'dig' && this.inReach) {
      this.stone -= (this.trait === 'maker' ? 2 : 1) * (heavy ? 3 : this.combo === 3 ? 2 : 1)
      this.events(this.stone <= 0 ? 'break' : 'hit', this.target)
      if (this.stone <= 0) this.clear()
    }
    const e = this.closest()
    if (e && distance(e, p) < 5.5) {
      p.facing = Math.atan2(e.x - p.x, e.z - p.z)
      if (distance(e, p) > 2) {
        p.x += 0.62 * Math.sin(p.facing)
        p.z += 0.62 * Math.cos(p.facing)
      }
      for (const foe of this.enemies) {
        if (distance(p, foe) < (this.combo === 3 ? 4.2 : 3.15))
          this.hit(
            foe,
            (heavy ? 5 : this.combo === 3 ? 4 : 2) *
              (foe.charge > 0 && !foe.boss && !heavy ? this.shade.guarded : 1),
          )
      }
    }
  }
  throwDisc() {
    if (
      this.recall > 0 ||
      this.cast > 0 ||
      this.dash > 0 ||
      this.stun > 0 ||
      this.disc ||
      ['ride', 'sail'].includes(this.verb)
    )
      return
    const p = this.p,
      v = this.verb
    let t = this.target
    if (v === 'recover') t = this.closest()
    if (v === 'sneak')
      t = this.points
        .filter((pt) => !pt.blind && pt.z >= p.z - 1.5)
        .sort((a, b) => distance(a, p) - distance(b, p))[0]
    const max = v === 'scan' ? this.range : 12
    if (
      !t ||
      distance(t, p) > max ||
      !['recover', 'fight', 'guard', 'boss', 'sneak', 'scan', 'signal'].includes(v)
    ) {
      t = { x: p.x + Math.sin(p.facing) * 8, z: p.z + Math.cos(p.facing) * 8 }
      if (['signal', 'scan', 'sneak'].includes(v))
        this.message('Move within ' + max + ' m and cast again.', 1.8)
    } else p.facing = Math.atan2(t.x - p.x, t.z - p.z)
    this.cast = 0.3
    this.recall = this.recallMax
    this.disc = { x: p.x, z: p.z, t, a: 0, from: { x: p.x, z: p.z } }
    this.events('cast', p)
  }
  flight(dt) {
    const d = this.disc
    if (!d) return
    const { t, from } = d
    d.a += dt * 1.56
    if (d.a >= 1) {
      this.disc = null
      return
    }
    if (d.a >= 0.5 && !d.hit) {
      d.hit = true
      if (t.hp > 0) this.hit(t, this.trait === 'maker' ? 5 : 4)
      if (t.kind === 'gong') {
        this.events('gong', t)
        this.nextPoint()
      }
      if (t.kind === 'cache') {
        this.events('gong', t)
        t.revealed = true
        this.message('Trace revealed. Move closer to collect it.')
      }
      if (t.kind === 'watch') {
        t.blind = 3.1
        this.events('hit', t)
      }
    }
    const a = Math.abs(d.a * 2 - 1),
      point = d.hit ? this.p : from
    d.x = point.x * a + t.x * (1 - a) + Math.sin(d.a * 2 * Math.PI) * 0.85
    d.z = point.z * a + t.z * (1 - a)
  }
  nextPoint() {
    if (this.count >= this.points.length) return
    this.events('point', this.points[this.count])
    if (++this.count === this.points.length) this.clear()
  }
  use() {
    if (this.nearbyRelic) {
      this.run.relics |= 1 << this.leg.act
      this.p.hp = this.maxHp
      const note = this.chapter.stops[this.leg.act]
      this.pause = { type: 'relic', title: note.item, body: note.story }
      this.events('save')
      this.events('point', this.p)
      return
    }
    const v = this.verb,
      t = this.target
    if (v === 'recover') {
      if (this.threat || !this.inReach) return this.strike()
      if (this.claimed) {
        this.clear()
        return
      }
      if (t.model === this.leg.correct) {
        this.claimed = true
        this.pause = { type: 'find', title: models[t.model], body: this.leg.why }
        this.events('point', this.p)
      } else {
        const idx = this.points.indexOf(t)
        if (!t.rejected) this.run.misses++
        t.rejected = true
        if (idx >= 0) this.run.rejected = this.run.rejected | 0 | (1 << idx)
        this.events('save')
        this.pause = {
          type: 'hint',
          title: models[t.model],
          body: 'This find does not answer the question. Search the other stands. ' + this.leg.text,
        }
        this.events('wrong')
      }
      return
    }
    if (v === 'signal' || (v === 'scan' && !t.revealed)) return this.throwDisc()
    if (['fight', 'boss', 'guard', 'dig'].includes(v)) return this.strike()
    if (!['deer', 'talk', 'give', 'take', 'choose', 'scan', 'light', 'flow'].includes(v)) return this.strike()
    if (!this.inReach) {
      this.message('Get closer to the gold marker.', 1.6)
      return
    }
    if (v === 'choose' && !t.correct) {
      const idx = this.points.indexOf(t)
      t.rejected = true
      if (idx >= 0) this.run.rejected = this.run.rejected | 0 | (1 << idx)
      this.run.misses++
      this.pause = { type: 'hint', title: 'Follow the evidence', body: this.leg.hint }
      this.events('save')
      this.events('wrong')
      return
    }
    if (v === 'flow') {
      if (this.turnCool > 0) return
      this.turnCool = 0.21
      this.events('turn', t)
      if (--t.turns > 0) return
    }
    if (v === 'light' && this.count === 0) this.timer = this.trait === 'voyager' ? 12 : 10
    if (v === 'scan' || v === 'flow' || v === 'light') this.nextPoint()
    else this.clear()
  }
  battle(dt) {
    const p = this.p
    let alive = 0
    for (const e of this.enemies) {
      if (e.hp <= 0) continue
      alive++
      e.hit = Math.max(0, e.hit - dt)
      e.stun -= dt
      if (e.stun > 0 || !this.active) continue
      if (this.verb === 'recover' && !e.awake) {
        if (distance(e, p) < 4.25 || e.hit > 0 || e.hp < e.max) e.awake = true
        else {
          e.x = center(this.map.id, e.home) + 5.3 * Math.sin(this.elapsed * 1.22 + e.serial * 2.4)
          e.facing = Math.cos(this.elapsed * 1.22 + e.serial * 2.4) > 0 ? 1.57 : -1.57
          continue
        }
      }
      const target = this.verb === 'guard' && distance(p, e) > 3.8 ? this.ward : p
      const d = distance(e, target)
      if (e.charge > 0) {
        e.charge -= dt
        if (e.charge <= 0) {
          const impact = e.aim
          this.events('slam', impact)
          const near = distance(p, impact)
          if (near < e.radius) {
            if (this.dash > 0) {
              this.message('Perfect dodge  ·  Compass ready', 1.6)
              this.recall = 0
              this.slow = 0.3
              this.events('gong', p)
              e.stun = 0.86
            } else if (p.y < 0.87 || e.boss) this.hurt(e.boss ? 3 : this.shade.hit, e)
          }
          if (this.verb === 'guard' && distance(impact, this.ward) < e.radius) {
            this.ward.hp--
            if (this.ward.hp <= 0)
              return this.fail(
                'The ink reached the ward. Stay close to the blue circle and use your spinning strike on the group.',
              )
          }
          e.wait = e.phase ? 0.54 : e.boss ? 1.13 : this.shade.rest
          if (e.phase && !e.double) {
            e.double = true
            e.wait = 0.15
          } else e.double = false
        }
      } else {
        e.wait -= dt
        e.facing = Math.atan2(target.x - e.x, target.z - e.z)
        if (d > 1.65) {
          e.x += Math.sin(e.facing) * dt * e.speed
          e.z += Math.cos(e.facing) * dt * e.speed
        }
        if (d < (e.boss ? 7 : 3.7) && e.wait < 0) {
          e.aim = { x: target.x, z: target.z }
          e.radius = e.boss ? 3.4 : 2.55
          e.length = e.charge = e.phase ? 0.72 : e.boss ? 1.12 : 1.04
          this.events('warn', e)
        }
      }
    }
    if (!alive && this.verb !== 'recover') {
      if (this.verb === 'guard' && this.wave === 0) {
        this.wave++
        this.spawn()
        this.message('Second wave  ·  Hold the ward')
      } else this.clear()
    }
  }
  patrol(dt) {
    for (let i = 0; i < this.points.length; i++) {
      const t = this.points[i]
      t.blind = Math.max(0, (t.blind || 0) - dt)
      const angle = this.elapsed * 0.87 + i * 2.3
      t.x = center(this.map.id, t.z) + Math.sin(angle) * 4.7
      t.facing = Math.PI + Math.cos(angle) * 0.92
      const a = Math.atan2(this.p.x - t.x, this.p.z - t.z)
      const d = distance(t, this.p)
      if (!t.blind && (d < 1.15 || (d < 7.6 && Math.cos(a - t.facing) > 0.76)) && this.dash <= 0)
        this.fall += dt * 1.92
    }
    this.fall = clamp(this.fall - 0.61 * dt, 0, 1)
    if (this.fall >= 1)
      this.fail(
        'A watcher saw you. Move around the red cones, roll through the edge or cast your compass to blind a nearby watcher.',
      )
    if (this.inReach) this.clear()
  }
  travel(dt) {
    const { verb: v, leg, p } = this
    if (v === 'recover') {
      for (const o of leg.blocks) {
        const d = distance(o, p)
        if (d < 1.54 && d > 0) {
          p.x += ((p.x - o.x) * (1.54 - d)) / d
          p.z += ((p.z - o.z) * (1.54 - d)) / d
        }
      }
      return this.battle(dt)
    }
    if (battle(v)) return this.battle(dt)
    if (v === 'sneak') return this.patrol(dt)
    if (v === 'leap') {
      const next = this.points[this.count]
      if (next && p.z >= next.z - 0.37) {
        if (p.y < 0.52) {
          p.z = next.z - 1.35
          p.vx = 0
          p.vz = 0
          this.dash = 0
          this.stun = 0.18
          this.message('Jump about two strides before the obstacle.')
          this.events('bump', p)
        } else if (p.z >= next.z + 0.15) {
          this.count++
          this.events('point', p)
        }
      }
      if (!next && this.inReach) this.clear()
    }
    if (v === 'escort') {
      const t = this.target
      if (distance(p, t) < 2.65) {
        if (t.kind === 'walker') {
          this.followers.push({ ...t, speed: 0 })
          this.nextPoint()
        } else if (this.followers.every((f) => distance(f, p) < 4)) this.nextPoint()
        else this.message('Wait here for your companions.', 1)
      }
      for (let i = 0; i < this.followers.length; i++) {
        const f = this.followers[i],
          dx = p.x + (i ? 1 : -1) - f.x,
          dz = p.z - 1.4 - f.z,
          d = Math.hypot(dx, dz)
        f.speed = d > 0.25 ? Math.min(5.35, d * 3) : 0
        f.facing = Math.atan2(dx, dz)
        f.x += Math.sin(f.facing) * dt * f.speed
        f.z += Math.cos(f.facing) * dt * f.speed
      }
    }
    if (!this.active) return
    if (timed(v) && this.timer > 0) {
      this.timer -= dt
      if (this.timer <= 0)
        return this.fail(
          v === 'light'
            ? 'The first flame died out. Plan a line between the braziers, then roll to close the gaps.'
            : v === 'trail'
              ? 'The trail went cold. Reach each set of golden tracks in order.'
              : 'Time ran out. Aim between the flags. Rolls give you a burst of speed on foot.',
        )
    }
    if (v === 'trail') {
      const d = this.deer,
        t = this.points[Math.min(this.count + 1, 5)]
      d.facing = Math.atan2(t.x - d.x, t.z - d.z)
      if (distance(t, d) > 0.25) {
        d.x += dt * 5.2 * Math.sin(d.facing)
        d.z += dt * 5.2 * Math.cos(d.facing)
      }
      if (distance(this.target, p) < 2.8) this.nextPoint()
    } else if (longRoute(v)) {
      if (v === 'sail') p.x += dt * Math.sin(this.elapsed * 1.45 + p.z * 0.19) * 2.05
      for (const rock of leg.rocks) {
        if (p.y < 0.6 && distance(rock, p) < 1.53 && this.stun <= 0) {
          p.z -= 1.55
          p.x += Math.sign(p.x - rock.x || 1) * 0.65
          this.stun = 0.3
          this.events('bump', p)
        }
      }
      if (Math.abs(p.x - this.target.x) < 2.55 && Math.abs(p.z - this.target.z) < 1.52) this.nextPoint()
    }
  }
  update(dt, input = {}) {
    if (this.finished) return
    if (this.pause) {
      // A press meant for the last action must not dismiss text nobody has read.
      if (this.shown !== this.pause) {
        this.shown = this.pause
        this.shownFor = 0
      }
      this.shownFor += dt
      if ((input.use || input.jump) && this.shownFor > 0.6) this.proceed()
      return
    }
    if (this.hitstop > 0) {
      this.hitstop -= dt
      return
    }
    if (this.slow > 0) {
      this.slow -= dt
      dt *= 0.45
    }
    this.time += dt
    if (this.clearing) {
      this.clearing -= dt
      if (this.clearing <= 0) this.advance()
      return
    }
    for (const k of [
      'cool',
      'turnCool',
      'stun',
      'dash',
      'recall',
      'inv',
      'cast',
      'atk',
      'alert',
      'auto',
      'pulse',
    ])
      this[k] = Math.max(0, this[k] - dt)
    const p = this.p,
      v = this.verb
    let dx = input.x || 0,
      dz = input.z || 0
    const d = Math.hypot(dx, dz)
    if (d > 1) {
      dx /= d
      dz /= d
    }
    if (!this.active && (d > 0.1 || input.use || input.cast || input.dodge || input.jump)) {
      this.active = true
      if (timed(v) && v !== 'light')
        this.timer = { ride: 15, sail: 17, race: 14, trail: 16 }[v] + (this.trait === 'voyager' ? 3 : 0)
    }
    if (this.active) this.elapsed += dt
    if (input.cast) this.throwDisc()
    const vehicle = v === 'ride' || v === 'sail'
    const boost = vehicle && input.use && !this.nearbyRelic
    if (
      (input.use && !boost) ||
      (input.hold && (battle(v) || v === 'dig' || (v === 'recover' && (!this.inReach || this.threat))))
    )
      this.use()
    if (this.pause || this.clearing) return
    this.flight(dt)
    if ((boost || input.dodge) && this.cool <= 0 && this.stun <= 0 && p.y < 0.1) {
      this.dash = 0.4
      this.cool = this.trait === 'rider' ? 0.73 : 1.02
      this.inv = Math.max(0.45, this.inv)
      const angle = d > 0.1 ? Math.atan2(dx, dz) : battle(v) ? p.facing + Math.PI : p.facing
      this.rollX = Math.sin(angle)
      this.rollZ = Math.cos(angle)
      this.events('roll', p)
    }
    if (input.jump && p.y <= 0 && this.dash <= 0 && this.stun <= 0 && v !== 'sail') {
      p.vy = 7.75
      this.events('jump', p)
    }
    p.vy -= dt * 21
    p.y = Math.max(0, p.y + p.vy * dt)
    if (!p.y) p.vy = 0
    const speed =
      v === 'ride'
        ? this.trait === 'rider'
          ? 11.2
          : 9.45
        : v === 'sail'
          ? this.trait === 'voyager'
            ? 9.4
            : 8.3
          : v === 'sneak'
            ? 5
            : 6.45
    if (this.stun <= 0) {
      let k = 1 - Math.exp(-dt * (v === 'sail' ? 7 : 16))
      if (this.dash > 0) {
        const roll = this.trait === 'scout' ? 14.3 : 12.4
        p.vx = this.rollX * roll
        p.vz = this.rollZ * roll
      } else {
        p.vx += (dx * speed - p.vx) * k
        p.vz += (dz * speed - p.vz) * k
      }
      if (d > 0.12 && this.atk <= 0.1 && this.cast < 0.1) {
        const a = Math.atan2(dx, dz) - p.facing
        p.facing += Math.atan2(Math.sin(a), Math.cos(a)) * k
      }
    }
    p.x += p.vx * dt
    p.z += p.vz * dt
    this.motion += dt * Math.hypot(p.vx, p.vz)
    let minZ =
      v === 'sail'
        ? this.leg.waterStart + 2.5
        : this.leg.index > 0 && this.map.steps[this.leg.index - 1].verb === 'sail'
          ? this.leg.start + 0.5
          : this.leg.start - 5
    if (
      this.relic &&
      !timed(v) &&
      v !== 'sail' &&
      this.relic.z < minZ + 1 &&
      !this.map.rivers.some((r) => r.start < this.leg.start && r.end > this.relic.z)
    )
      minZ = Math.min(minZ, this.relic.z - 1)
    p.z = clamp(p.z, minZ, v === 'deer' ? this.leg.end - 1.54 : this.leg.end + 1.25)
    if (['ride', 'sail', 'race'].includes(v)) p.z = Math.min(p.z, this.target.z + 2)
    if (['trail', 'signal', 'flow', 'light', 'scan', 'escort'].includes(v))
      p.z = Math.min(p.z, this.target.z + 1.5)
    const road = center(this.map.id, p.z)
    p.x = clamp(p.x, road - 8.45, road + 8.45)
    if (v === 'scan' && this.pulse <= 0) {
      const d = distance(this.target, p)
      this.pulse = clamp(d * 0.075, 0.2, 1.1)
      if (d < this.range + 1) this.events('pulse', p)
    }
    this.travel(dt)
  }
}
