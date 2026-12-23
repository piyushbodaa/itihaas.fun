import { battle, distance, Expedition, resumeMission } from '../src/world/expedition.js'
import { fresh } from '../src/campaign.js'
// Drives the same inputs as the browser. No teleports or obstacle bypasses.
export function pilot(w) {
  if (w.pause) return { use: true }
  const p = w.p,
    v = w.verb
  let t = w.target
  const a = {}
  if (battle(v)) {
    if (!t.hp) return { use: true }
    a.cast = true
    a.hold = true
    if (w.enemies.some((e) => e.charge > 0 && e.charge < 0.24 && distance(e.aim, p) < 3)) a.dodge = true
  }
  if (v === 'sneak') {
    a.cast = true
    if (w.fall > 0.16) a.dodge = true
  }
  if (v === 'leap' && w.points[w.count] && w.points[w.count].z - p.z < 2.8) a.jump = true
  if (v === 'recover') {
    t = w.claimed ? w.leg.point : w.points.find((p) => p.model === w.leg.correct)
    const waypoint = { x: w.leg.point.x, z: w.leg.start + 30 }
    if (w.claimed && p.z < waypoint.z - 1) {
      const mid = w.points[1]
      if (p.z < mid.z - 2) t = { x: mid.x, z: mid.z - 2 }
      else t = waypoint
    }
    if (!w.claimed && p.z < w.leg.start + 11) t = { x: w.points[1].x, z: w.leg.start + 13 }
    if (w.inReach && w.target.model === w.leg.correct) a.use = true
    a.cast = true
  }
  if (v === 'choose') t = w.points.find((p) => p.correct)
  if ((v === 'scan' && !t.revealed) || v === 'signal') a.cast = true
  if (v === 'dig') a.hold = true
  const d = distance(t, p)
  if (
    d < 2.1 &&
    (v !== 'recover' || t === w.target) &&
    !['leap', 'ride', 'sail', 'race', 'trail', 'escort', 'sneak'].includes(v)
  ) {
    if (!battle(v)) a.use = true
  } else {
    a.x = (t.x - p.x) / d
    a.z = (t.z - p.z) / d
  }
  return a
}

// Record a keyboard playthrough to check both renderers against the simulation.
// Each frame represents 100 ms with the keyboard held (12 physics steps).
export function record(s, leg = 0) {
  const r = { ...fresh(), leg }
  resumeMission(s, r)
  const w = new Expedition(s, r)
  const frames = []
  let tries = 0,
    prev = w.leg,
    time = 0
  for (let i = 0; i < 2100 && !w.finished; i++) {
    const a = pilot(w)
    if (w.leg !== prev) {
      time = 0
      prev = w.leg
    }
    if (w.pause?.type === 'fail') tries++
    if (++time > 380 || tries > 6)
      throw Error([s.art, w.verb, w.count, w.leg.index, w.pause?.body, w.p.x, w.p.z, w.target?.z].join(' / '))
    const x = Math.abs(a.x || 0) > 0.38 ? Math.sign(a.x) : 0
    const z = Math.abs(a.z || 0) > 0.38 ? Math.sign(a.z) : 0
    const keys = [
      x < 0 ? 'KeyA' : x ? 'KeyD' : '',
      z > 0 ? 'KeyW' : z ? 'KeyS' : '',
      a.use || a.hold ? 'KeyE' : '',
      a.cast ? 'KeyF' : '',
      a.jump ? 'Space' : '',
      a.dodge ? 'ShiftLeft' : '',
    ].filter(Boolean)
    frames.push(keys)
    for (let j = 0; j < 12; j++)
      w.update(1 / 120, {
        x,
        z,
        hold: a.use || a.hold,
        use: j === 0 && (a.use || a.hold),
        cast: j === 0 && a.cast,
        jump: j === 0 && a.jump,
        dodge: j === 0 && a.dodge,
      })
  }
  if (!w.finished) throw Error(s.title)
  return frames
}
