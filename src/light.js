import * as THREE from 'three'

// A separate optional layer keeps every control usable without a GPU.
export function buildLights(rng) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 50)
  camera.position.z = 6
  const dust = new THREE.BufferGeometry()
  const coords = new Float32Array(180 * 3)
  const drifting = []
  for (let i = 0; i < coords.length; i += 3) {
    coords[i] = rng() * 19 - 9.5
    coords[i + 1] = rng() * 11 - 5.5
    coords[i + 2] = rng() * 7 - 4
    drifting.push(0.04 + rng() * 0.15)
  }
  dust.setAttribute('position', new THREE.BufferAttribute(coords, 3))
  const brush = document.createElement('canvas')
  brush.width = brush.height = 32
  const ctx = brush.getContext('2d')
  const halo = ctx.createRadialGradient(16, 16, 1, 16, 16, 16)
  halo.addColorStop(0, '#fffbd8')
  halo.addColorStop(0.25, '#ffc968bb')
  halo.addColorStop(1, '#eb8d1100')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, 32, 32)
  const texture = new THREE.CanvasTexture(brush)
  texture.colorSpace = THREE.SRGBColorSpace
  const sparks = new THREE.Points(
    dust,
    new THREE.PointsMaterial({
      map: texture,
      transparent: true,
      opacity: 0.83,
      size: 0.055,
      depthWrite: false,
    }),
  )
  scene.add(sparks)
  const pieces = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.084, 0.13, 0.008),
    new THREE.MeshStandardMaterial({ color: 0xffc563, metalness: 0.45, roughness: 0.38 }),
    90,
  )
  pieces.frustumCulled = false
  pieces.visible = false
  const sun = new THREE.DirectionalLight(0xffe1ae, 3.2)
  sun.position.set(4, 7, 3)
  scene.add(pieces, sun, new THREE.HemisphereLight(0xfff2c4, 0xcc6732, 2))
  const resize = () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4))
    renderer.setSize(innerWidth, innerHeight)
  }
  resize()
  addEventListener('resize', resize)
  const dummy = new THREE.Object3D()
  let launch = -10000,
    velocities = [],
    last = 0
  renderer.setAnimationLoop((now) => {
    if (now - last < 1000 / 30) return
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    const t = (now - launch) / 1000
    pieces.visible = t < 2.8
    if (pieces.visible) {
      velocities.forEach(([x, y, z], i) => {
        dummy.position.set(x * t, y * t - 5 * t * t - 0.6, z * t)
        dummy.rotation.set(t * (i % 9), i + 3 * t, x * t)
        dummy.updateMatrix()
        pieces.setMatrixAt(i, dummy.matrix)
      })
      pieces.instanceMatrix.needsUpdate = true
    }
    if (!pieces.visible && document.body.dataset.view !== 'title') {
      if (!canvas.hidden) canvas.hidden = true
      return
    }
    canvas.hidden = false
    for (let i = 0; i < drifting.length; i++) {
      const p = i * 3
      coords[p] += Math.sin(now * 0.0009 + i) * dt * 0.06
      coords[p + 1] += drifting[i] * dt
      if (coords[p + 1] > 5.5) coords[p + 1] = -5.5
    }
    dust.attributes.position.needsUpdate = true
    renderer.render(scene, camera)
  })
  return () => {
    velocities = Array.from({ length: pieces.count }, () => [(rng() - 0.5) * 13, 2 + rng() * 7, rng() * 2 - 1])
    launch = performance.now()
  }
}
