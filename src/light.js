// A small 2D overlay keeps the menu independent of the 3D engine and its GPU context.
export function buildLights(random) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  const glow = document.createElement('canvas')
  glow.width = glow.height = 24
  const brush = glow.getContext('2d')
  const halo = brush.createRadialGradient(12, 12, 0, 12, 12, 12)
  halo.addColorStop(0, '#fffbd8')
  halo.addColorStop(0.23, '#ffd783b0')
  halo.addColorStop(1, '#ffc56100')
  brush.fillStyle = halo
  brush.fillRect(0, 0, 24, 24)
  const sparks = Array.from({ length: 75 }, () => ({
    x: random(),
    y: random(),
    size: 3 + 6 * random(),
    speed: 4 + 12 * random(),
  }))
  const popup = document.getElementById('popup')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let burst = [],
    started = -Infinity,
    last = 0,
    frame
  function fit() {
    canvas.width = innerWidth
    canvas.height = innerHeight
  }
  function tick(now) {
    frame = 0
    const title = document.body.dataset.view === 'title'
    const t = (now - started) / 1000
    if (
      motion.matches ||
      document.hidden ||
      popup.open ||
      !(title || (document.body.dataset.view === 'won' && t < 2.8))
    ) {
      canvas.hidden = true
      return
    }
    frame = requestAnimationFrame(tick)
    if (now - last < 1000 / 30) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    canvas.hidden = false
    const { width, height } = canvas
    if (!width || !height) return
    ctx.clearRect(0, 0, width, height)
    if (title) {
      for (const s of sparks) {
        s.y = (s.y + 1 - (dt * s.speed) / height) % 1
        const phase = now / 1200 + s.x * 197
        ctx.globalAlpha = 0.5 + 0.35 * Math.sin(phase)
        ctx.drawImage(glow, width * s.x + Math.cos(phase) * 10, height * s.y, s.size, s.size)
      }
    } else {
      ctx.globalAlpha = Math.min(1, (2.8 - t) / 0.6)
      for (const { x, y, spin } of burst) {
        ctx.save()
        ctx.translate(width / 2 + t * x, height * 0.62 - y * t + 520 * t * t)
        ctx.rotate(t * spin)
        ctx.fillStyle = spin > 5 ? '#f6b94d' : '#ffebac'
        ctx.fillRect(-4, -6, 8 * Math.cos(t * spin), 12)
        ctx.restore()
      }
    }
  }
  function sync() {
    cancelAnimationFrame(frame)
    tick(performance.now())
  }
  fit()
  addEventListener('resize', fit)
  motion.addEventListener('change', sync)
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['data-view'] })
  new MutationObserver(sync).observe(popup, { attributes: true, attributeFilter: ['open'] })
  document.addEventListener('visibilitychange', sync)
  sync()
  return () => {
    burst = Array.from({ length: 85 }, () => ({
      x: (random() - 0.5) * 1000,
      y: 340 + 790 * random(),
      spin: 1 + random() * 8,
    }))
    started = performance.now()
    sync()
  }
}
