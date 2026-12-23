import * as T from 'three'
import { part, group, TAU } from './sculpt.js'
import { beast, traveller } from './cast.js'
import { center, terrain, seed, battle } from './expedition.js'

const bronze = '#be7135',
  gold = '#edac3a',
  bark = '#533126',
  fibre = '#c19861'
function pot(s, x, z, f) {
  s.profile(
    x,
    0,
    z,
    [
      [0, 0.2 * f],
      [0.21 * f, 0.41 * f],
      [0.58 * f, 0.446 * f],
      [0.79 * f, 0.23 * f],
      [0.93 * f, 0.253 * f],
      [0.967 * f, 0.274 * f],
    ],
    bronze,
  )
  s.rod([x, 0.518 * f, z], [x, 0.57 * f, z], 0.46 * f, gold)
}
function wagon(s, side) {
  s.box(0, 0.86, 0, 1.8, 0.186, 2.64, bark)
  for (let j of [-1, 1]) {
    for (let k = -1; k <= 1; k++) {
      s.box(j * 0.819, 1.17, k, 0.14, 0.948, 0.135, bark)
      s.box(j * 0.883, 1.28 + k * 0.239, 0, 0.102, 0.19, 2.642, '#975536')
    }
    const x = j * 1.081
    for (let a = 0; a < 14; a++) {
      const point = (t) => [x, 0.729 + Math.sin(t) * 0.69, Math.cos(t) * 0.69]
      s.rod(point((a * TAU) / 14), point(((a + 1) * TAU) / 14), 0.069, bark)
      if (a % 2 === 0) s.rod([x, 0.729, 0], point((a * TAU) / 14), 0.034, bronze)
    }
    s.rod([0, 0.729, 0], [1.21 * j, 0.729, 0], 0.16, bark)
    for (let k = -1; k <= 1; k++) s.orb(0.384 * j, 1.37, 0.763 * k, 0.41, 0.563, 0.381, fibre)
  }
}
function shore(s, side) {
  s.box(0, 0.258, 0, 1.87, 0.316, 6.19, bark)
  for (let j = -4; j < 5; j++) s.box(0, 0.475, j * 0.67, 2.026, 0.124, 0.609, '#bd8550')
  for (let j of [-1, 1]) {
    s.rod([side * 0.808, -0.46, j * 2.41], [side * 0.808, 1.89, j * 2.41], 0.121, bark)
    pot(s, 0, 1.57 * j, 0.83)
  }
}
function camp(s, r) {
  for (let i = 0; i < 4; i++) {
    const z = i * 1.247
    s.rod([-1, 0, z], [0, 2.351, z], 0.091, bark)
    s.rod([1, 0, z], [0, 2.351, z], 0.091, bark)
  }
  for (let k of [-1, 1])
    s.quad([k * 1.2, 0, 0.38], [k * 1.2, 0, 3.93], [0, 2.279, 3.93], [0, 2.279, 0.38], fibre)
  for (let j = 0; j < 9; j++)
    s.rock((r() - 0.5) * 1.931, 0.044, -0.34 - r(), 0.36, 0.213, 0.273, '#765642', r, 5)
}
function relief(s) {
  s.profile(
    0,
    0,
    0,
    [
      [0, 0.767],
      [0.18, 0.794],
      [0.32, 0.534],
      [0.52, 0.507],
      [0.62, 0.314],
      [4, 0.279],
      [4.06, 0.486],
      [4.269, 0.52],
      [4.49, 0.341],
      [4.7, 0],
    ],
    '#e2a461',
    12,
  )
  for (let i = 0; i < 16; i++)
    s.rod([0, 1.41 + i * 0.095, 0], [0, 1.45 + i * 0.095, 0], 0.31, '#885230', 0.31, 12)
  for (const k of [-1, 1]) {
    s.orb(0.156 * k, 4.786, 0, 0.259, 0.443, 0.28, bronze)
    s.orb(0.242 * k, 5.091, 0, 0.235, 0.267, 0.241, gold)
    s.orb(0.422 * k, 5.045, 0, 0.132, 0.128, 0.117, bronze)
  }
}

// A small reusable cast wanders alongside the player, away from objective lanes.
export function life(scene, w, materials, blob, simple) {
  const map = w.map,
    r = seed(201 * map.id),
    id = map.id
  const on = (x, z) => group(scene, x, terrain(map, x, z), -z)
  const animals = ['wild', 'steppe', 'forest']
  const habitat = (z) => (map.acts.find((a) => z < a.end) || map.acts.at(-1)).scene
  const count = simple ? 2 : 5
  const people = Array.from({ length: count }, (_, i) => ({
    person: traveller(scene, materials.cloth, null, (id + i) % 5),
    shadow: blob(scene, 0.55),
  }))
  const animal = beast(scene, materials.cloth, id !== 1 && id !== 20 && id !== 10 && id !== 34)
  const birds = Array.from({ length: 6 }, (_, i) => {
    const b = group(scene)
    const wings = [-1, 1].map((k) =>
      part(b, materials.cloth, (s) =>
        s.tri([0, 0.07, 0.114], [0, 0, -0.16], [k * 0.55, 0.104, 0], '#4c3c38'),
      ),
    )
    return { b, wings }
  })
  for (const act of map.acts) {
    const type = act.scene
    const special = [7, 9, 11, 37].includes(id)
    for (let i = act.start + 9; i < act.end; i += 13) {
      let side = r() > 0.5 ? 1 : -1
      const water = map.rivers.some((a) => i >= a.waterStart && i <= a.waterEnd)
      const offset = water ? 9.3 : 8.95 + r() * 0.65
      let x = center(id, i) + side * offset
      if (act.relic && Math.hypot(x - act.relic.x, i - act.relic.z) < 4) {
        side = -side
        x = center(id, i) + side * offset
      }
      const prop = on(x, i)
      if (water) part(prop, materials.lit, (s) => shore(s, side))
      else if (type === 'wild') part(prop, materials.lit, (s) => camp(s, r))
      else if ((special && i === act.start + 9) || ['ruins', 'temple', 'cloister'].includes(type))
        part(prop, materials.lit, relief)
      else if (['town', 'field', 'city', 'fort', 'west', 'steppe'].includes(type) && r() > 0.44)
        part(prop, materials.lit, (s) => wagon(s, side))
      else if (!['forest', 'steppe', 'hall', 'west', 'city'].includes(type))
        part(prop, materials.lit, (s) => {
          for (let j = 0; j < 6; j++) pot(s, j % 2, (j - 3) * 0.94, 0.73 + r() * 0.65)
        })
    }
  }
  const rain = [3, 8, 14, 29, 42].includes(id)
  let showers
  if (rain) {
    const points = []
    for (let i = 0; i < 352; i++) {
      const x = r() * 30 - 15,
        y = r() * 19,
        z = r() * 34 - 24
      points.push(x, y, z, x - 0.078, y + 0.64, z + 0.057)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    showers = new T.LineSegments(
      geo,
      new T.LineBasicMaterial({ color: '#cdeeff', transparent: true, opacity: 0.43, depthWrite: false }),
    )
    scene.add(showers)
  }
  return (t, p) => {
    for (let i = 0; i < people.length; i++) {
      const { person, shadow } = people[i]
      const cycle = 11.43 * i + 4.5,
        side = i % 2 ? 1 : -1
      const z = Math.floor((p.z + 7 - cycle) / 52) * 52 + cycle + 45 + Math.sin(t * 0.321 + i) * 4
      const x = center(id, z) + side * (6.84 + Math.sin(t * 0.412 + i) * 0.73)
      const moving = Math.cos(t * 0.321 + i)
      person.base.visible = shadow.visible =
        z >= 0 &&
        z < map.length &&
        !animals.includes(habitat(z)) &&
        !map.rivers.some((a) => z > a.waterStart - 1 && z < a.waterEnd + 1) &&
        !(battle(w.verb) && Math.abs(z - p.z) < 12)
      if (!person.base.visible) continue
      person.base.position.set(x, terrain(map, x, z), -z)
      person.base.scale.setScalar(0.865 + i * 0.034)
      person.pose(t, moving > 0 ? 0.19 : 3.24, Math.sin(t * 0.321 + i) * 13, Math.abs(moving) * 3)
      shadow.position.copy(person.base.position)
      shadow.position.y += 0.063
    }
    const z = Math.floor((p.z + 4) / 37) * 37 + 25,
      x = center(id, z) + Math.sin(t * 0.275) * 6.74
    animal.base.visible =
      animals.includes(habitat(z)) &&
      w.verb !== 'trail' &&
      w.verb !== 'deer' &&
      z > p.z + 7 &&
      !map.rivers.some((a) => z > a.waterStart - 1 && z < a.waterEnd + 1)
    if (animal.base.visible) {
      animal.base.position.set(x, terrain(map, x, z), -z)
      animal.pose(Math.cos(t * 0.275) > 0 ? 1.54 : -1.54, t * 3, 0.38)
    }
    birds.forEach(({ b, wings }, i) => {
      b.position.set(
        34 * Math.sin(t * 0.117 + 0.05 * i),
        terrain(map, p.x, p.z) + 10 + Math.sin(i) * 1.94,
        -p.z - 31 - i * 2,
      )
      wings.forEach((wing, j) => (wing.rotation.z = (1 - 2 * j) * Math.sin(t * 5 + i) * 0.468))
    })
    if (showers) {
      const positions = showers.geometry.attributes.position
      for (let i = 0; i < positions.count; i += 2) {
        const y = (i * 76.374 - t * 17 + 1900000) % 19
        positions.setY(i, y)
        positions.setY(i + 1, y + 0.71)
      }
      positions.needsUpdate = true
      showers.position.set(p.x, terrain(map, p.x, p.z) - 2, -p.z)
    }
  }
}
