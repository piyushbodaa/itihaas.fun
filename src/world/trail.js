import { center, seed } from './expedition.js'

// Cache the scenery in strips, so moving the player only repaints the newly
// exposed terrain. Every row has its own seed so the trail matches going back.
export function trail(map) {
  const cache = new Map()
  let lastSize
  function paint(canvas, scale, row, water, town) {
    // These static tiles are frequently copied to the visible canvas.
    const b = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
    const span = canvas.width / scale
    const lane = (z) => center(map.id, z)
    const ground = water ? '#247b88' : town ? '#b8764b' : '#ab7746'
    const foliage = town ? ['#716437', '#968240', '#c0934b'] : ['#195348', '#397050', '#749343']
    function ellipse(x, y, rx, ry, color, angle = 0) {
      b.fillStyle = color
      b.beginPath()
      b.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI)
      b.fill()
    }
    b.scale(scale, scale)
    b.translate(span / 2, row + 16)
    b.fillStyle = town ? '#493832' : '#103b37'
    b.fillRect(-span / 2, -row - 17, span, 18)
    b.beginPath()
    for (const side of [1, -1]) {
      for (let i = 0; i <= 20; i++) {
        const z = side === 1 ? row - 2 + i : row + 18 - i
        b.lineTo(lane(z) + side * 9.3, -z)
      }
    }
    b.closePath()
    b.fillStyle = ground
    b.fill()
    b.lineWidth = 0.55
    b.strokeStyle = water ? '#7ccab0' : '#88703d'
    b.stroke()
    b.save()
    b.clip()
    for (let z = row - 1; z <= row + 17; z++) {
      const r = seed(z * 1579 + map.id)
      const x = lane(z)
      if (town && !water) {
        for (let j = -7; j <= 7; j++) {
          b.fillStyle = r() > 0.5 ? '#ffe18323' : '#74332923'
          b.fillRect(j * 2 + (z % 2), -z, 1.96, 0.96)
        }
      }
      for (let j = 0; j < 36; j++) {
        const dx = r() * 19 - 9.5
        const tint = r() < 0.5 ? '#ffecab50' : '#19282732'
        ellipse(
          x + dx,
          -z + r(),
          0.04 + r() * (water ? 0.74 : 0.18),
          0.02 + r() * 0.047,
          tint,
          r() * 0.4 - 0.2,
        )
      }
      if (!water) {
        for (const side of [-1, 1]) {
          for (let n = 0; n < 6; n++) {
            const dx = x + side * (6.7 + r() * 3)
            ellipse(dx, -z + r(), r() * 0.24, r() * 0.08, '#b4a854', r() * 3)
          }
        }
      }
    }
    b.restore()
    // Layered tree canopies frame the walkable strip.
    for (let z = row + 20; z >= row - 4; z--) {
      const r = seed(2153 * z + map.id * 31)
      for (const side of [-1, 1]) {
        for (let offset = 11; offset < span / 2 + 8; offset += 2.5) {
          const x = lane(z) + (offset + r() * 1.6) * side
          const size = 0.9 + r() * 1.45
          ellipse(x - 0.35, -z + 0.52, size, size, '#0626297a')
          ellipse(x, -z, size, size, foliage[0])
          for (let n = 0; n < 8; n++) {
            const a = r() * 6.28
            const radius = size * (0.23 + r() * 0.28)
            const dx = Math.cos(a) * size * 0.56
            const y = Math.sin(a) * size * 0.56
            ellipse(x + dx, -z + y, radius, radius, foliage[y > 0 ? 0 : 1])
            ellipse(x + dx + 0.12, -z + y - 0.17, radius * 0.77, radius * 0.68, foliage[y > 0 ? 1 : 2])
          }
        }
      }
    }
    b.fillStyle = '#00151d45'
    b.fillRect(-span / 2, -row - 17, span, 18)
    const sun = b.createLinearGradient(-12, 0, 12, 0)
    sun.addColorStop(0, '#01161c25')
    sun.addColorStop(0.52, water ? '#94efe61c' : '#ffc5654c')
    sun.addColorStop(1, '#10172100')
    b.fillStyle = sun
    b.fillRect(-span / 2, -row - 17, span, 18)
  }
  return function draw(ctx, w, width, height, unit, px, playerY) {
    const tile = Math.max(1, Math.round(unit * 16))
    const size = [width, tile, w.act.scene, w.verb === 'sail'].join('-')
    if (size !== lastSize) {
      cache.clear()
      lastSize = size
    }
    const start = Math.floor((w.p.z - (height - playerY) / unit) / 16) * 16
    const end = w.p.z + playerY / unit
    for (let z = start; z <= end; z += 16) {
      if (!cache.has(z)) {
        const strip = document.createElement('canvas')
        strip.width = Math.ceil(width + unit * 12)
        strip.height = tile
        paint(
          strip,
          tile / 16,
          z,
          w.verb === 'sail',
          ['city', 'town', 'palace', 'brick', 'fort'].includes(w.act.scene),
        )
        cache.set(z, strip)
      }
      const strip = cache.get(z)
      const top = Math.round(playerY - (z + 16 - w.p.z) * unit)
      const bottom = Math.round(playerY - (z - w.p.z) * unit)
      ctx.drawImage(strip, (width - strip.width) / 2 - px * unit, top, strip.width, bottom - top)
    }
    for (const key of cache.keys()) if (key < start - 16 || key > end + 16) cache.delete(key)
  }
}
