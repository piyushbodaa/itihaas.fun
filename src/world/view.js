import { life } from './life.js'
import * as T from 'three'
import { group, part, release, TAU } from './sculpt.js'
import { traveller, compass } from './cast.js'
import { halo, objects } from './items.js'
import { environment } from './land.js'
import { clamp, terrain, battle, seed } from './expedition.js'

let engine
function renderer() {
  if (engine && !engine.getContext().isContextLost()) return engine
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) return
  engine = new T.WebGLRenderer({ canvas, context })
  const ext = context.getExtension('WEBGL_debug_renderer_info')
  engine.basic =
    ext && /swiftshader|llvmpipe|software/i.test(context.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  engine.shadowMap.enabled = !engine.basic
  engine.shadowMap.type = T.PCFShadowMap
  engine.outputColorSpace = T.SRGBColorSpace
  return engine
}
function fuzzy(color) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const b = c.getContext('2d'),
    g = b.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, color + 'ff')
  g.addColorStop(0.22, color + 'bd')
  g.addColorStop(1, color + '00')
  b.fillStyle = g
  b.fillRect(0, 0, 128, 128)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export function view(field, w, reduced) {
  let gfx
  try {
    gfx = renderer()
  } catch {
    return
  }
  if (!gfx) return
  const canvas = gfx.domElement
  canvas.className = 'vista'
  canvas.setAttribute('aria-hidden', 'true')
  field.prepend(canvas)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.075, 172)
  const env = environment(scene, w.map, gfx.basic)
  const { mats } = env,
    hero = traveller(scene, mats.cloth, w.mission.talent, (w.chapter.art - 1) % 4)
  const ground = (t) => terrain(w.map, t.x, t.z)
  const place = (n, p, y = 0) => n.position.set(p.x, ground(p) + y, -p.z)
  const blobMat = new T.MeshBasicMaterial({
    map: fuzzy('#200e1b'),
    depthWrite: false,
    transparent: true,
    opacity: 0.74,
  })
  const sharedMats = new Set([...Object.values(mats), blobMat])
  function blob(parent, size) {
    const o = new T.Mesh(new T.PlaneGeometry(size * 2.4, size * 1.62), blobMat)
    parent.add(o)
    o.rotation.x = -Math.PI / 2
    return o
  }
  const shadow = blob(scene, 0.94)
  const wander = life(scene, w, mats, blob, gfx.basic)
  const marker = group(scene)
  const beam = new T.Sprite(
    new T.SpriteMaterial({
      map: fuzzy('#ffb711'),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  beam.scale.set(1.7, 3.15, 1)
  marker.add(beam)
  const ring = halo(scene, '#ffde76', 1.62, 0.953)
  const relic = part(scene, mats.glow, (s) => compass(s, 0.303))
  const disc = part(scene, mats.glow, (s) => compass(s, 0.328))
  const flash = halo(scene, '#fff4b8', 1, 0.83)
  const strike = halo(scene, '#ffe784', 2.07, 0.88, 3.86)
  const cargo = part(hero.base, mats.cloth, (s) => {
    s.rod([-0.292, 1.004, 0.228], [0.146, 1.004, 0.228], 0.069, '#ffe1ac')
    s.rod([-0.12, 1.004, 0.228], [-0.071, 1.004, 0.228], 0.081, '#b54a24')
  })
  const rand = seed(w.chapter.art)
  const n = 96,
    particle = new T.InstancedMesh(new T.OctahedronGeometry(0.063), new T.MeshBasicMaterial(), n)
  particle.frustumCulled = false
  const dust = new T.InstancedMesh(new T.OctahedronGeometry(0.025), new T.MeshBasicMaterial(), 108)
  dust.frustumCulled = false
  // Instances carry their own tint.

  const stars = Array.from({ length: 108 }, (_, i) => {
    dust.setColorAt(i, new T.Color(i % 3 ? '#fff4bb' : '#ffb535'))
    return [rand() * 26 - 13, rand() * 9, rand() * 29]
  })
  const bits = Array.from({ length: n }, () => ({ life: 0 }))
  const dummy = new T.Object3D()
  scene.add(particle, dust)
  let at = 0,
    impact = 0,
    shake = 0,
    angle = 0,
    lean = 0,
    camD = 5,
    leg,
    body,
    drawItems,
    lastTime = w.time
  function burst(p, color, count, height) {
    for (let i = 0; i < count; i++) {
      const b = bits[at++ % n]
      Object.assign(b, {
        x: p.x,
        y: ground(p) + height,
        z: -p.z,
        vx: rand() * 7 - 3.5,
        vy: rand() * 6,
        vz: rand() * 7 - 3.5,
        life: 0.34 + rand() * 0.42,
      })
      b.color = new T.Color(color).multiplyScalar(rand() + 0.55)
    }
  }
  function event(k, p) {
    if (
      ['clear', 'point', 'break', 'hit', 'hurt', 'gong', 'slam', 'roll', 'bump', 'jump', 'turn'].includes(k)
    ) {
      const big = ['clear', 'break', 'hurt', 'slam'].includes(k)
      if (!reduced) shake = big ? 0.132 : k === 'hit' ? 0.047 : 0
      burst(
        p,
        ['hurt', 'slam'].includes(k) ? '#fe4520' : k === 'break' ? '#635082' : '#ffcd49',
        big ? 34 : 11,
        ['roll', 'jump', 'slam'].includes(k) ? 0.2 : 1.11,
      )
      if (big) {
        impact = 0.51
        place(flash, p, 0.13)
      }
    }
  }
  let width = 0,
    height = 0,
    quality = gfx.basic ? 0.65 : 1,
    frames = 0,
    smooth = 0,
    lag = 0
  function fit() {
    const a = field.clientWidth,
      b = field.clientHeight
    if (!a || !b) return
    if (a === width && b === height) return
    width = a
    height = b
    const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(1960000 / (width * height))) * quality
    gfx.setPixelRatio(scale)
    gfx.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = width < height ? 65 : 53
    camera.updateProjectionMatrix()
  }
  const projected = new T.Vector3()
  function project(o, h) {
    projected.set(o.x, ground(o) + h, -o.z).project(camera)
    return {
      x: (0.5 + projected.x * 0.5) * width,
      y: (0.5 - projected.y * 0.5) * height,
      behind: projected.z > 1,
    }
  }
  const focus = new T.Vector3()
  const goal = new T.Vector3()
  let snap = true
  function draw(dt, yaw, tilt) {
    fit()
    if (leg !== w.leg || body !== w.points) {
      if (leg) release(legRoot, true, sharedMats)
      leg = w.leg
      body = w.points
      legRoot = group(scene)
      drawItems = objects(legRoot, w, mats, blob)
    }
    const p = w.p,
      v = w.verb,
      t = w.time,
      delta = Math.min(0.1, Math.max(0, t - lastTime))
    lastTime = t
    const mounted = v === 'ride',
      boat = v === 'sail',
      fight = battle(v)
    const high = fight || v === 'sneak' || v === 'recover',
      walking = Math.hypot(p.vx, p.vz)
    const bob = mounted ? 0.121 * Math.abs(Math.sin(w.motion * 1.31)) : 0
    const look = high ? 1.44 : boat || mounted ? 0.74 : 0
    const pan = 1 - Math.exp(-dt * 11)
    camD +=
      ((high ? 7 : mounted || boat || v === 'leap' ? 6.6 : 4.92) + (width < height ? 0.88 : 0) - camD) * pan
    angle = tilt
    lean += (look - lean) * pan
    goal.set(p.x, ground(p) + p.y * 0.31 + (mounted ? 0.49 : 0), -p.z)
    if (snap) {
      focus.copy(goal)
      snap = false
    }
    focus.lerp(goal, 1 - Math.exp(-dt * 18))
    shake = Math.max(0, shake - dt * 0.64)
    camera.position.set(
      focus.x - Math.sin(yaw) * camD + shake * Math.sin(t * 79),
      focus.y + 2.83 + lean + Math.sin(angle) * camD + shake * Math.sin(t * 61),
      focus.z + Math.cos(yaw) * camD,
    )
    camera.rotation.order = 'YXZ'
    camera.rotation.set(-0.184 - lean * 0.143 - angle - (width < height ? 0.055 : 0), -yaw, 0)
    camera.updateMatrixWorld()
    env.update(p, t, camera)
    place(hero.base, p, p.y + (mounted ? 0.613 + bob : boat ? 0.157 : 0))
    hero.pose(t, p.facing, w.motion * 1.813, walking, w)
    cargo.visible = w.pack || w.claimed
    place(shadow, p, 0.072)
    shadow.visible = !boat && !mounted
    shadow.scale.setScalar(1 - p.y * 0.158)
    drawItems(t)
    wander(t, p)
    if (w.relic) {
      relic.visible = true
      place(relic, w.relic, 1.389 + 0.17 * Math.sin(t * 3))
      relic.rotation.y = Math.sin(t * 2) * 0.73
      relic.rotation.z = t * 0.82
    } else relic.visible = false
    disc.visible = !!w.disc
    if (w.disc) {
      place(disc, w.disc, 1.54)
      disc.rotation.set(1.16, 0, t * 21)
    }
    const aim = w.target
    ring.visible = marker.visible =
      !!aim &&
      (v !== 'recover' || w.claimed) &&
      !fight &&
      !['choose', 'leap', 'sneak'].includes(v) &&
      !w.clearing
    if (marker.visible) {
      place(marker, aim, v === 'deer' ? 1.8 : 1.14 + Math.sin(t * 3) * 0.164)
      if (v === 'deer') marker.position.z += 0.48
      place(ring, aim, 0.106)
      ring.scale.setScalar(1 + 0.094 * Math.sin(t * 4))
      beam.material.opacity = v === 'deer' ? 0.31 + 0.13 * Math.sin(t * 4) : 0.55
    }
    strike.visible = w.atk > 0 && v !== 'sail' && !mounted
    if (strike.visible) {
      const u = w.atk / (w.combo === 3 ? 0.53 : 0.33)
      place(strike, p, 0.986 + p.y)
      strike.material.opacity = Math.sin(Math.PI * u)
      strike.rotation.order = 'YXZ'
      strike.rotation.set(1.54 + 0.37 * Math.sin(t * 13), -p.facing + u * 4 - 2, 0)
      strike.scale.setScalar(w.combo === 3 ? 1.45 : 1)
    }
    impact = Math.max(0, impact - delta)
    flash.visible = impact > 0
    flash.scale.setScalar((0.52 - impact) * 8)
    flash.material.opacity = impact * 1.5
    let used = 0
    for (const b of bits)
      if (b.life > 0) {
        b.vy -= delta * 10
        b.y += b.vy * delta
        b.x += b.vx * delta
        b.z += b.vz * delta
        dummy.position.set(b.x, b.y, b.z)
        dummy.rotation.set(t * 4, b.life * 6, t * 2)
        dummy.scale.set(b.life * 1.54, b.life * 2.33, b.life)
        dummy.updateMatrix()
        particle.setColorAt(used, b.color)
        particle.setMatrixAt(used++, dummy.matrix)
        b.life -= delta
      }
    particle.count = used
    particle.instanceMatrix.needsUpdate = true
    if (particle.instanceColor) particle.instanceColor.needsUpdate = true
    for (let i = 0; i < stars.length; i++) {
      const [x, y, z] = stars[i]
      dummy.position.set(
        x + Math.sin(t * 0.73 + i),
        goal.y + y + 0.46 * Math.sin(t + i * 2),
        -(((z - p.z + 580) % 29) + p.z) + 3,
      )
      dummy.scale.setScalar(0.87 + 0.76 * Math.sin(t * 2 + i))
      dummy.updateMatrix()
      dust.setMatrixAt(i, dummy.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
    gfx.render(scene, camera)
    if (!gfx.basic && frames++ > 20) {
      lag += dt
      if (frames >= 95) {
        // Recover detail after an expensive scene or a brief stall. Several
        // smooth windows are needed before raising the resolution again.
        smooth = lag < 1.55 ? smooth + 1 : 0
        if ((lag > 2.68 && quality > 0.65) || (quality < 1 && smooth >= 3)) {
          quality = clamp(quality + (lag > 2.68 ? -0.16 : 0.08), 0.64, 1)
          smooth = 0
          width = 0
        }
        lag = 0
        frames = 0
      }
    }
  }
  let legRoot
  return {
    draw,
    event,
    project,
    lost: () => gfx.getContext().isContextLost(),
    destroy() {
      scene.traverse((node) => node.shadow?.dispose())
      release(scene, true)
      Object.values(mats).forEach((m) => m.dispose())
      particle.dispose()
      dust.dispose()
      canvas.remove()
      gfx.renderLists.dispose()
    },
  }
}
