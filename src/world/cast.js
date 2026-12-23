import { group, part, TAU, tint } from './sculpt.js'

const gold = '#ffbd4b',
  dark = '#241822',
  leather = '#703427',
  brass = '#c77a2a',
  flax = '#ffe1ac',
  ink = '#161529'
const dress = {
  scout: ['#126167', '#ed4021'],
  keeper: ['#204767', '#f89616'],
  maker: ['#234550', '#e43824'],
  scholar: ['#643558', '#15b5b5'],
  rider: ['#7a201c', '#ffa72b'],
  voyager: ['#11435e', '#f05720'],
}
const folk = ['#b3692d', '#4b847e', '#a53831', '#405072', '#d2ac77']
export function traveller(scene, m, role, style = 0) {
  const hero = !!role
  const [coat, sash] = hero ? dress[role] : [folk[style % 5], style % 2 ? '#edd9ae' : '#8e5133']
  const skin = ['#ad6040', '#86452d', '#b26a42', '#c88c63'][style % 4]
  const base = group(scene),
    pivot = group(base, 0, 0.96),
    torso = group(pivot, 0, 0.05)
  const head = group(torso, 0, 0.589)
  const trousers = hero ? '#252439' : tint(coat, 0.5)
  part(torso, m, (s) => {
    s.profile(
      0,
      0,
      0,
      [
        [-0.33, 0.329, 0.229, 0, 0.03, tint(coat, 0.64)],
        [-0.29, 0.315, 0.223, 0, 0.02, gold],
        [-0.26, 0.309, 0.215, 0, 0.02, coat],
        [0, 0.207, 0.145],
        [0.19, 0.202, 0.143],
        [0.36, 0.255, 0.17],
        [0.465, 0.24, 0.14],
        [0.51, 0.13, 0.1],
      ],
      coat,
      14,
    )
    s.rod([0, 0.4, 0], [0, 0.65, 0], 0.095, skin, 0.082)
    s.profile(
      0,
      0,
      0,
      [
        [-0.05, 0.241, 0.17],
        [0.014, 0.247, 0.174],
        [0.057, 0.22, 0.158],
      ],
      leather,
      14,
    )
    s.profile(
      0,
      0,
      0,
      [
        [0.051, 0.23, 0.164],
        [0.113, 0.22, 0.156],
      ],
      sash,
      14,
    )
    s.box(0, 0.007, -0.175, 0.118, 0.1, 0.038, gold)
    for (const k of [-1, 1]) {
      s.rod([0.195, 0.46, k * 0.098], [-0.183, 0.033, k * 0.119], 0.046, leather, 0.046)
      s.rod([0.198, 0.474, k * 0.121], [-0.188, 0.038, k * 0.142], 0.011, brass, 0.011)
      s.orb(k * 0.246, 0.005, 0, 0.067, 0.105, 0.094, leather)
      s.box(k * 0.294, 0.037, 0, 0.049, 0.073, 0.154, '#964e29')
      s.orb(k * 0.321, 0.03, 0, 0.013, 0.016, 0.017, gold)
      // Embroidered split tails.
      s.quad(
        [k * 0.01, 0.04, 0.18],
        [k * 0.169, 0.061, 0.132],
        [k * 0.25, -0.405, 0.205],
        [k * 0.057, -0.5, 0.229],
        tint(sash, 0.74),
        sash,
        sash,
        coat,
      )
      s.rod([k * 0.169, 0.061, 0.14], [k * 0.249, -0.405, 0.208], 0.012, gold, 0.009)
      s.rod([k * 0.249, -0.405, 0.208], [k * 0.057, -0.5, 0.236], 0.009, gold, 0.009)
    }
    for (let i = 0; i < 3; i++)
      s.orb(
        0,
        0.482 + i * 0.035,
        0,
        0.317 - i * 0.047,
        0.095,
        0.233 - i * 0.018,
        i === 0 ? tint(sash, 0.65) : sash,
        12,
      )
    if (hero) {
      for (let i = 0; i < 11; i++) {
        const a = (i / 10) * 2.7 + 0.2
        s.orb(
          Math.cos(a) * 0.283,
          0.423 - 0.048 * Math.sin(a),
          -Math.sin(a) * 0.212,
          0.019,
          0.028,
          0.018,
          gold,
          5,
        )
      }
      s.box(-0.29, -0.015, 0.062, 0.16, 0.21, 0.158, leather)
      s.box(-0.29, 0.048, 0.069, 0.169, 0.099, 0.168, '#ad6134')
      s.box(-0.286, 0.023, 0.157, 0.042, 0.041, 0.015, gold)
      if (role === 'scholar' || role === 'maker') {
        s.rod([-0.28, 0.04, 0.17], [0.35, 0.59, 0.14], 0.04, role === 'scholar' ? flax : leather)
        for (let i = 0; i < 3; i++) s.rod([0.32, 0.57, 0.14], [0.32, 0.57, 0.14 + i * 0.04], 0.052, gold)
      }
    }
  })
  part(head, m, (s) => {
    s.profile(
      0,
      0,
      0,
      [
        [-0.035, 0.071, 0.084, 0, -0.044],
        [0.013, 0.116, 0.112, 0, -0.035],
        [0.102, 0.15, 0.136, 0, -0.011],
        [0.21, 0.153, 0.147],
        [0.3, 0.112, 0.12],
        [0.33, 0],
      ],
      skin,
      14,
    )
    s.orb(0, 0.212, 0.051, 0.184, 0.204, 0.181, dark, 14)
    for (const k of [-1, 1]) {
      s.orb(0.145 * k, 0.093, 0.005, 0.033, 0.048, 0.025, skin)
      s.orb(0.153 * k, 0.045, 0.003, 0.018, 0.031, 0.018, gold)
      s.orb(0.061 * k, 0.103, -0.141, 0.031, 0.012, 0.01, dark)
      s.rod([0.034 * k, 0.131, -0.146], [0.09 * k, 0.143, -0.127], 0.009, dark, 0.006)
      s.orb(0.137 * k, 0.179, 0.002, 0.038, 0.118, 0.101, dark)
      s.rod([0, 0.26, -0.139], [0.118 * k, 0.174, -0.114], 0.028, dark, 0.02)
    }
    s.orb(0, 0.078, -0.15, 0.016, 0.026, 0.024, skin)
    s.orb(0, 0.154, -0.153, 0.01, 0.014, 0.008, sash)
    s.rod([-0.031, 0.029, -0.142], [0.031, 0.029, -0.142], 0.006, leather)
    if (hero || style % 2) {
      s.orb(0, 0.357, 0.111, 0.108, 0.1, 0.107, dark)
      s.orb(0, 0.328, 0.11, 0.11, 0.03, 0.113, brass)
      for (let i = -4; i <= 4; i++) {
        const u = i / 4
        s.pipe(
          [
            [0.15 * u, 0.199, 0.194 - 0.09 * u * u],
            [0.126 * u, 0.27, 0.207 - 0.07 * u * u],
            [0.05 * u, 0.341, 0.176],
          ],
          0.008,
          '#492b31',
        )
      }
      s.orb(0, 0.136, 0.205, 0.068, 0.04, 0.054, gold)
      if (role === 'rider') s.orb(0, 0.245, 0.009, 0.193, 0.112, 0.201, sash, 14)
    } else {
      s.orb(0, 0.246, 0.005, 0.211, 0.129, 0.202, sash)
      s.orb(0, 0.325, 0.042, 0.147, 0.089, 0.159, sash)
      s.orb(0, 0.208, 0, 0.216, 0.043, 0.207, flax)
    }
  })
  const legs = [],
    arms = [],
    braid = []
  for (const k of [-1, 1]) {
    const hip = group(pivot, k * 0.121, -0.017, 0),
      knee = group(hip, 0, -0.434, 0)
    const shoulder = group(torso, 0.261 * k, 0.415, 0),
      elbow = group(shoulder, 0, -0.317, 0)
    part(hip, m, (s) => {
      s.profile(
        0,
        0,
        0,
        [
          [-0.49, 0.07, 0.07],
          [-0.39, 0.104, 0.116],
          [-0.206, 0.134, 0.145],
          [0.05, 0.108, 0.128],
        ],
        trousers,
      )
    })
    part(knee, m, (s) => {
      s.rod([0, 0, 0], [0, -0.397, 0], 0.086, trousers, 0.062)
      s.orb(0, -0.022, 0, 0.097, 0.104, 0.099, trousers)
      s.profile(
        0,
        0,
        0,
        [
          [-0.46, 0.086, 0.109],
          [-0.325, 0.076, 0.091],
          [-0.14, 0.106, 0.108],
          [-0.095, 0.108, 0.109, 0, 0, brass],
        ],
        leather,
      )
      for (let j = 0; j < 3; j++)
        s.rod(
          [0, -0.13 - j * 0.066, 0],
          [0, -0.148 - j * 0.066, 0],
          0.102 - 0.006 * j,
          j === 0 ? gold : '#ae6241',
        )
      s.orb(0, -0.415, -0.053, 0.093, 0.072, 0.161, leather)
      s.box(0, -0.468, -0.058, 0.177, 0.036, 0.268, '#412126')
    })
    part(shoulder, m, (s) => {
      s.rod([0, 0, 0], [0, -0.347, 0], 0.072, skin, 0.064)
      s.orb(0, -0.05, 0, 0.118, 0.15, 0.124, coat)
      s.rod([0, -0.139, 0], [0, -0.177, 0], 0.103, gold, 0.096)
      if (hero) {
        s.orb(0, 0.01, 0.005, 0.138, 0.084, 0.152, leather)
        s.orb(0, 0.036, 0.005, 0.135, 0.061, 0.155, brass)
        s.orb(0, 0.066, 0.005, 0.113, 0.039, 0.126, gold)
      }
    })
    part(elbow, m, (s) => {
      s.rod([0, 0.018, 0], [0, -0.312, 0], 0.077, skin, 0.052)
      s.rod([0, -0.066, 0], [0, -0.251, 0], 0.083, leather, 0.061)
      for (let i = 0; i < 3; i++)
        s.rod([0, -0.083 - i * 0.08, 0], [0, -0.104 - i * 0.08, 0], 0.088 - 0.009 * i, gold)
      s.orb(0, -0.349, 0, 0.067, 0.088, 0.069, skin)
      s.orb(-k * 0.043, -0.318, -0.044, 0.032, 0.047, 0.029, skin)
    })
    legs.push([hip, knee])
    arms.push([shoulder, elbow])
  }
  let prev = head
  if (hero)
    for (let j = 0; j < 6; j++) {
      const node = group(prev, 0, j === 0 ? 0.139 : -0.085, j === 0 ? 0.238 : 0)
      part(node, m, (s) => {
        const w = 0.056 - j * 0.004
        for (const k of [-1, 1]) s.orb(k * 0.018, -0.055, 0, w, 0.066, w, k > 0 ? dark : '#362131')
        if (j === 4) s.rod([0, -0.04, 0], [0, -0.07, 0], 0.062, gold)
      })
      braid.push(node)
      prev = node
    }
  const ribbons = []
  if (hero)
    for (let i = 0; i < 2; i++) {
      const nodes = []
      let prev = torso
      for (let j = 0; j < 6; j++) {
        const a = group(prev, j === 0 ? -0.14 : 0, j === 0 ? 0.482 : -0.162, j === 0 ? 0.164 : 0)
        part(a, m, (s) => {
          const w = (i ? 0.049 : 0.074) * (1 - j * 0.033)
          s.quad(
            [-w, 0, 0],
            [w, 0, 0],
            [w, -0.17, 0.009],
            [-w, -0.17, 0.009],
            tint(sash, 0.78),
            sash,
            sash,
            sash,
          )
          s.rod([-w, 0, 0], [-w, -0.17, 0.009], 0.006, gold, 0.005, 4)
          if (j === 5) s.tri([-w, -0.16, 0], [w, -0.16, 0], [w * 0.6, -0.253, 0], gold)
        })
        nodes.push(a)
        prev = a
      }
      ribbons.push(nodes)
    }
  const shield = hero && part(torso, m, (s) => compass(s, 0.208), 0.039, 0.249, 0.204)
  const staff =
    hero &&
    part(arms[1][1], m, (s) => {
      s.rod([0, -0.332, 0.34], [0, -0.332, -1.17], 0.029, leather, 0.033)
      for (const z of [-1.11, -1.01, -0.62, 0.25, 0.32])
        s.rod([0, -0.332, z], [0, -0.332, z - 0.045], 0.044, gold)
      s.orb(0, -0.332, -1.184, 0.069, 0.072, 0.123, '#53e5ce')
      for (const k of [-1, 1])
        s.pipe(
          [
            [0, -0.332, -1.06],
            [0, -0.332 + k * 0.109, -1.191],
            [0, -0.332 + k * 0.028, -1.315],
          ],
          0.018,
          gold,
        )
    })
  return {
    base,
    pose(t, f, stride = 0, speed = 0, w = {}) {
      base.rotation.y = -f
      const run = Math.min(speed / 5.8, 1),
        ride = ['ride', 'sail'].includes(w.verb)
      const jump = w.p?.y > 0
      const walk = ride ? 0 : Math.sin(stride) * run
      const breath = 0.014 * Math.sin(t * 3)
      pivot.position.y = 0.96 + breath + Math.abs(walk) * 0.076 - (jump ? 0.1 : 0)
      pivot.rotation.x = w.dash && !ride ? -TAU * (1 - w.dash / 0.4) : 0
      const swing = w.atk ? Math.sin(Math.PI * (1 - w.atk / (w.combo === 3 ? 0.53 : 0.33))) : 0
      torso.rotation.x = -0.065 - run * 0.16 - swing * 0.27 + breath
      torso.rotation.y =
        walk * 0.24 + (w.combo === 3 && w.atk ? TAU * (w.atk / 0.53) : swing * (w.combo === 2 ? -1.17 : 1.05))
      head.rotation.x = 0.09 + run * 0.081
      head.rotation.y = -walk * 0.16 + Math.sin(t * 1.25) * 0.074
      if (shield) shield.visible = !w.disc
      if (staff) staff.rotation.x = 0.4 + Math.sin(t * 2) * 0.07 - 0.9 * swing
      for (let i = 0; i < 2; i++) {
        const k = i === 0 ? -1 : 1
        const [hip, knee] = legs[i],
          [shoulder, elbow] = arms[i]
        hip.rotation.x = ride ? 1 : jump ? (i ? 0.88 : 0.34) : 0.12 + walk * 0.87 * k
        hip.rotation.z = k * (ride ? 0.64 : 0.058)
        knee.rotation.x = ride
          ? -1.1
          : jump
            ? -1.3
            : -0.15 - run * 0.8 * Math.max(0, Math.cos(stride) * k) - run * 0.21
        shoulder.rotation.z = k * (0.12 + run * 0.065 + (jump ? 0.65 : 0))
        shoulder.rotation.x = ride ? 0.77 : -walk * k * 0.72 - 0.08
        elbow.rotation.x = ride ? 0.58 : 0.33 + 0.63 * run
        if (i && hero && !ride) {
          shoulder.rotation.x += swing * 1.25 + (w.cast ? 0.96 : 0)
          shoulder.rotation.z += swing * 0.98
          elbow.rotation.x -= swing * 0.25
        }
      }
      braid.forEach((b, i) => {
        b.rotation.x = i === 0 ? -0.93 - 0.44 * run : 0.17 + 0.06 * Math.sin(t * 6 - i)
        b.rotation.z = Math.sin(t * (run * 5 + 2) - i * 0.65) * 0.09
      })
      ribbons.forEach((list, i) =>
        list.forEach((b, j) => {
          b.rotation.x = j === 0 ? -0.88 - 0.56 * run + i * 0.14 : 0.105 + 0.135 * Math.sin(t * 5 - j + i)
          b.rotation.z = j === 0 ? -0.56 + i * 0.62 : Math.sin(t * 4 - j + i) * 0.14
        }),
      )
    },
  }
}

export function compass(s, r) {
  s.rod([0, 0, 0], [0, 0, 0.052], r, brass, r, 24)
  s.rod([0, 0, 0.051], [0, 0, 0.057], r * 0.91, ink, r * 0.91, 24)
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    const p = (a, f) => [r * Math.cos(a) * f, r * Math.sin(a) * f, 0.062]
    s.tri(p(a - 0.54, 0.26), p(a, 0.84), p(a + 0.54, 0.26), i % 2 ? brass : gold)
    s.rod(p(a, 0.92), p(a + 0.52, 0.92), 0.008, gold, 0.008, 4)
  }
  s.orb(0, 0, 0.07, r * 0.245, r * 0.245, 0.035, '#60ffd3')
}

export function beast(scene, m, horse) {
  const base = group(scene),
    body = group(base, 0, 1.07),
    legs = []
  const c = horse ? '#7e3920' : '#d88735'
  part(body, m, (s) => {
    s.orb(0, 0, 0, 0.335, 0.366, 0.817, c, 10)
    s.rod([0, 0.066, -0.46], [0, 0.69, -0.86], 0.254, c, 0.142)
    s.orb(0, 0.67, -0.94, 0.16, 0.196, 0.32, c)
    s.orb(0, 0.609, -1.15, 0.145, 0.118, 0.194, horse ? leather : flax)
    s.orb(0, 0.58, -1.292, 0.109, 0.073, 0.087, dark)
    for (const k of [-1, 1]) {
      s.orb(k * 0.144, 0.713, -1, 0.027, 0.037, 0.035, dark)
      s.rod([0.086 * k, 0.761, -0.871], [k * 0.22, 0.993, -0.779], 0.077, c, 0.006)
      if (!horse) {
        s.pipe(
          [
            [0.064 * k, 0.822, -0.864],
            [0.266 * k, 1.203, -0.62],
            [0.271 * k, 1.36, -0.754],
          ],
          0.024,
          flax,
        )
        s.rod([0.24 * k, 1.17, -0.654], [0.51 * k, 1.34, -0.641], 0.026, flax, 0.007)
        s.rod([0.147 * k, 0.99, -0.748], [0.087 * k, 1.36, -0.83], 0.028, flax, 0.008)
        for (let j = 0; j < 5; j++) s.orb(0.306 * k, 0.13, Math.sin(j) * 0.294, 0.024, 0.043, 0.047, flax, 5)
      }
      if (horse)
        s.pipe(
          [
            [k * 0.135, 0.57, -1.115],
            [k * 0.17, 0.8, -0.92],
            [0.24 * k, 0.62, -0.377],
          ],
          0.02,
          brass,
        )
    }
    if (horse) {
      s.rod([0, 0.08, -0.32], [0, 0.79, -0.754], 0.119, dark, 0.083)
      s.orb(0, 0.196, 0, 0.387, 0.207, 0.405, leather)
      s.orb(0, 0.107, 0, 0.382, 0.19, 0.454, '#c03f24')
    }
    s.rod([0, 0.177, 0.61], [0, horse ? -0.515 : 0.39, 0.99], 0.094, horse ? dark : flax, 0.04)
  })
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      const leg = group(body, k * 0.191, 0, j * 0.463)
      part(leg, m, (s) => {
        s.rod([0, 0, 0], [0, -0.535, j * 0.108], 0.137, c, 0.058)
        s.rod([0, -0.514, j * 0.108], [0, -0.99, 0], 0.066, c, 0.042)
        s.orb(0, -0.997, -0.019, 0.073, 0.078, 0.106, dark)
      })
      legs.push(leg)
    }
  return {
    base,
    pose(f, t, move) {
      base.rotation.y = -f
      body.position.y = 1.07 + move * Math.abs(Math.sin(t)) * 0.118
      legs.forEach((l, i) => (l.rotation.x = move * Math.sin(t + [0, 3, 3, 0][i]) * 0.72))
    },
  }
}

export function shade(scene, m, boss = false) {
  const base = group(scene),
    float = group(base),
    arms = []
  if (boss) base.scale.setScalar(1.53)
  part(float, m, (s) => {
    s.profile(
      0,
      0,
      0,
      [
        [0.08, 0, 0],
        [0.49, 0.22, 0.237],
        [1.11, 0.29, 0.24],
        [1.52, 0.509, 0.303],
        [1.77, 0.268, 0.26],
        [1.96, 0.192, 0.195],
        [2.06, 0],
      ],
      ink,
    )
    for (let i = 0; i < 13; i++) {
      const a = (i * TAU) / 13,
        dir = (d, y, t = 0) => [Math.cos(a + t) * d, y, Math.sin(a + t) * d]
      s.tri(
        dir(0.355, 1.29, -0.47),
        dir(0.491, 1.25),
        dir(0.65, 0.04 + (i % 3) * 0.176, 0.65),
        i % 2 ? '#473362' : '#2e2342',
        ink,
        '#722b4e',
      )
    }
    s.orb(0, 1.817, -0.184, 0.236, 0.276, 0.2, '#401c35')
    for (const k of [-1, 1]) {
      s.tri([0, 1.554, -0.35], [0, 1.996, -0.357], [k * 0.26, 1.955, -0.31], flax)
      s.rod([0.04 * k, 1.794, -0.375], [0.16 * k, 1.86, -0.364], 0.034, '#ff4321', 0.017)
      s.rod([k * 0.146, 1.921, -0.22], [k * 0.35, 2.31, -0.098], 0.08, brass, 0.002)
      if (boss)
        for (let j = 0; j < 3; j++)
          s.rod([k * 0.36, 1.507, 0], [k * (0.65 + j * 0.18), 2.391 - j * 0.19, 0.12], 0.083, gold, 0.003)
      const arm = group(float, k * 0.405, 1.456, 0)
      part(arm, m, (s) => {
        s.rod([0, 0, 0], [k * 0.19, -0.47, -0.079], 0.16, '#372246', 0.086)
        s.rod([k * 0.19, -0.47, -0.079], [k * 0.163, -0.711, -0.356], 0.111, ink, 0.102)
        for (let j = -1; j <= 1; j++)
          s.rod(
            [k * 0.163 + j * 0.05, -0.72, -0.346],
            [k * 0.163 + j * 0.101, -0.86, -0.561],
            0.034,
            '#f86332',
            0.006,
          )
        s.orb(0, 0.042, 0, 0.191, 0.128, 0.235, '#863449')
      })
      arms.push(arm)
    }
    s.orb(0, 1.26, -0.28, 0.107, 0.155, 0.062, '#ff5029')
  })
  return {
    base,
    pose(t, e) {
      base.rotation.y = -e.facing
      float.position.y = 0.092 * Math.sin(t * 4 + e.x)
      float.rotation.x = e.hit ? 0.45 : e.blind ? 0.89 : 0
      arms.forEach((arm, i) => (arm.rotation.x = e.charge ? 2.29 : 0.26 + 0.272 * Math.sin(t * 5 + i * 3)))
    },
  }
}
