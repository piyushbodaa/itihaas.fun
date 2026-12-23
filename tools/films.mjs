// Offline renderer. Node, FFmpeg with libx264 and the original WAV sessions are required.
// node tools/films.mjs path/to/sessions [first] [last]
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { join } from 'node:path'
import { mkdirSync } from 'node:fs'
import { films } from '../src/films.js'

const [, , dir, start = 1, end = films.length] = process.argv
if (!dir) throw new Error('Expected the folder containing the audio sessions')
mkdirSync('public/film', { recursive: true })
const W = 1024,
  H = 576,
  fps = 24,
  TAU = Math.PI * 2
const screen = createCanvas(W, H)
const ctx = screen.getContext('2d')
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const wave = Math.sin
const random = (i) => ((Math.sin(127.3 * i + 99.17) * 51768) % 1) * 0.5 + 0.5
const still = (n) => loadImage('public/stills/' + n + '.webp')
const [mira, book, compass, valley] = await Promise.all([0, 1, 2, 3].map((n) => still('prologue-' + n)))
const halo = createCanvas(128, 128)
const hc = halo.getContext('2d')
const glow = hc.createRadialGradient(64, 64, 0, 64, 64, 64)
for (const [t, c] of [
  [0, '#fffff6'],
  [0.08, '#fff7ad'],
  [0.24, '#ffc546ae'],
  [0.55, '#ff992936'],
  [1, '#fa6a0000'],
])
  glow.addColorStop(t, c)
hc.fillStyle = glow
hc.fillRect(0, 0, 128, 128)
function light(x, y, s) {
  ctx.drawImage(halo, x - s, y - s, s * 2, s * 2)
}
const edge = ctx.createRadialGradient(W / 2, H / 2, 145, W / 2, H / 2, 610)
edge.addColorStop(0, '#02101900')
edge.addColorStop(1, '#010b14c0')

function plate(img, zoom, x = 0.5, y = 0.5, offset = 0.5) {
  const k = Math.max(W / img.width, H / img.height) * zoom
  const w = img.width * k,
    h = img.height * k
  const ox = clamp(W * offset - x * w, W - w, 0),
    oy = clamp(H * 0.46 - y * h, H - h, 0)
  ctx.drawImage(img, ox, oy, w, h)
  return [ox + w * x, oy + h * y]
}

// Perspective brass astrolabe. Radial spokes and the counter-rotating needle
// turn on separate axes as the view passes through the opening.
function gate(t, x, y, size) {
  ctx.save()
  const pitch = 0.83 * wave(1.62 * t),
    yaw = 0.7 * Math.cos(1.7 * t)
  const project = (a, r, z = 0) => {
    const X = Math.cos(a) * r,
      Y = wave(a) * r
    const u = X * Math.cos(yaw) + z * wave(yaw),
      v = z * Math.cos(yaw) - X * wave(yaw)
    const k = (size * 3) / (3 - v * Math.cos(pitch) - Y * wave(pitch))
    return [x + k * u, y + k * (Y * Math.cos(pitch) - v * wave(pitch))]
  }
  for (const r of [1, 0.97, 0.79, 0.77]) {
    ctx.lineWidth = r === 1 ? 3 : 1.2
    ctx.strokeStyle = '#ffdd8d'
    ctx.beginPath()
    for (let j = 0; j <= 96; j++) ctx.lineTo(...project((TAU * j) / 96, r))
    ctx.stroke()
  }
  for (let j = 0; j < 96; j++) {
    const a = (j * TAU) / 96 + t * 0.84
    ctx.beginPath()
    ctx.moveTo(...project(a, 0.955))
    ctx.lineTo(...project(a, j % 4 ? 0.9 : 0.815))
    ctx.stroke()
    if (j % 12 === 0) light(...project(a, 0.875), 15)
  }
  for (let j = 0; j < 8; j++) {
    const a = (j * TAU) / 8 - t * 1.4
    ctx.fillStyle = j % 2 ? '#e4943dba' : '#ffe7a0e0'
    ctx.beginPath()
    ctx.moveTo(...project(a, j % 2 ? 0.42 : 0.75, 0.07))
    ctx.lineTo(...project(a + 1.25, 0.095, 0.07))
    ctx.lineTo(...project(a, 0.03, 0.17))
    ctx.lineTo(...project(a - 1.25, 0.095, 0.07))
    ctx.fill()
  }
  light(x, y, 80)
  ctx.restore()
}
function atmosphere(t, id, storm, flock) {
  ctx.save()
  if (flock) {
    ctx.fillStyle = '#1b1821b0'
    for (let i = 0; i < 9; i++) {
      const s = 6 + random(i) * 8
      const x = 120 + 126 * t + random(i + 2) * 150,
        y = 96 + random(i) * 48 + wave(i + t * 1.6) * 8
      const dy = s * wave(i + 9 * t)
      ctx.beginPath()
      ctx.moveTo(x - s, y + dy)
      ctx.quadraticCurveTo(x - s * 0.45, y - 3, x, y)
      ctx.quadraticCurveTo(x + s * 0.45, y - 3, x + s, y + dy)
      ctx.quadraticCurveTo(x + s * 0.4, y - 1, x, y + 3)
      ctx.quadraticCurveTo(x - s * 0.4, y - 1, x - s, y + dy)
      ctx.fill()
    }
  }
  ctx.globalCompositeOperation = 'screen'
  if (storm) {
    ctx.fillStyle = '#17263542'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#dcf6ff57'
    ctx.beginPath()
    for (let j = 1; j <= 150; j++) {
      const z = random(j)
      const x = ((random(j + id) * W * 1.2 + 4000 - t * 112 * (1 + z)) % 1300) - 80
      const y = ((random(j * 8) * H + t * 520 * (1 + z)) % (H + 80)) - 55
      ctx.moveTo(x, y)
      ctx.lineTo(x - 4 * z, y + 27 * z)
    }
    ctx.stroke()
  } else {
    for (let i = 0; i < 85; i++) {
      const z = 0.15 + ((random(i + id) + t * 0.036) % 1),
        s = 1 / z
      const x = W / 2 + ((random(i * 3) - 0.5) * W + 32 * wave(i + t * 0.68)) * s
      const y = H / 2 + (((random(i * 7) * H + H * 4 - t * 17) % H) - H * 0.5) * s
      ctx.globalAlpha = 0.1 + 0.5 * (1 + wave(i * 7 + t * 2)) * 0.5
      light(x, y, s * (i % 5 ? 2.5 : 6))
    }
  }
  ctx.restore()
}
function beacon(t, x, y) {
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = ease(t / 0.6)
  for (let i = 1; i <= 41; i++) {
    const a = i * 0.038 - t * 2.6
    const r = 48 + 4 * wave(t * 4) + 0.4 * i
    light(x + Math.cos(a) * r, y + wave(a) * r * 0.85, 1 + i / 3)
  }
  light(x, y, 54 + wave(t * 3) * 15)
  ctx.restore()
}

function frame(id, t, wide, detail) {
  const f = films[id - 1],
    x = f.x / 100,
    y = f.y / 100
  const first = id === 1
  const cuts = first ? [0, 1.65, 5.35, 8.85, 13.85] : [0, 5.22, 10.43]
  const j = cuts.findLastIndex((c) => t >= c)
  const local = t - cuts[j]
  const p = local / ((cuts[j + 1] ?? f.duration) - cuts[j])
  let spot
  if (first) {
    if (j === 0) plate(mira, 1.02 + 0.055 * p, 0.5, 0.43)
    if (j === 1) plate(book, 1.05 + 0.13 * p, 0.51, 0.5)
    if (j === 2) plate(compass, 1 + 0.13 * ease(p), 0.5, 0.56)
    if (j === 3) plate(valley, 1.16 - 0.16 * ease(p), 0.47, 0.59)
    if (j === 4) spot = plate(wide, 1.72 - 0.58 * ease(p), x, y, 0.33)
  } else {
    if (j === 0) plate(wide, 1.12 - 0.11 * ease(p), 0.45 + 0.11 * p, 0.48)
    if (j === 1) plate(detail, 1.01 + 0.085 * p, 0.49 + 0.033 * wave(id) * p, 0.47)
    if (j === 2) spot = plate(wide, 1.37 - 0.285 * ease(p), x, y, 0.45)
  }
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, W, H)
  const rainy = [3, 8, 14, 16, 22].includes(id)
  const birds = [
    2, 6, 8, 10, 11, 12, 13, 15, 17, 18, 21, 23, 26, 29, 30, 31, 32, 34, 35, 39, 40, 42, 43, 46,
  ].includes(id)
  atmosphere(t, id, rainy, (j === 0 && birds) || (first && j === 3))
  if (first && j === 2) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.7
    gate(local, 509, 265, 175 + ease((p - 0.65) / 0.35) * 780)
    ctx.restore()
  } else if (!first && j === 2 && local < 2) {
    ctx.save()
    ctx.globalAlpha = 0.82 * (1 - ease(local / 2))
    gate(local, W / 2, H / 2, 84 + local * local * 285)
    ctx.restore()
  }
  if (spot) beacon(local - 1.3, ...spot)
  const flash = Math.max(...cuts.slice(1).map((c) => 1 - ease(Math.abs(t - c) / 0.35)))
  ctx.fillStyle = 'rgba(255,218,157,' + flash * (first && t > 8 && t < 10 ? 0.87 : 0.28) + ')'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = 'rgba(1,11,16,' + 0.92 * (1 - ease(t / 0.32)) + ')'
  ctx.fillRect(0, 0, W, H)
}

async function make(id) {
  const f = films[id - 1],
    seconds = f.duration
  const [wide, detail] = await Promise.all([loadImage('public/scenes/' + id + '.webp'), still(id)])
  const a = id === 47 ? 47 : id === 1 ? 1 : 2 + 8 * Math.floor((id - 2) / 8)
  const mood =
    id === 1
      ? 0
      : [4, 7, 10, 12, 13, 17, 19, 25, 26, 34, 38, 39, 41, 44, 45, 46, 47].includes(id)
        ? 54
        : [3, 6, 9, 11, 14, 15, 16, 20, 22, 24, 27, 28, 29, 36, 37, 42, 43].includes(id)
          ? 38
          : 22
  const ff = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pixel_format',
      'rgba',
      '-video_size',
      W + 'x' + H,
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-ss',
      String((id - a) * 16),
      '-t',
      String(seconds),
      '-i',
      join(dir, id === 47 ? 'finale.wav' : id === 1 ? 'opening.wav' : 'guide' + a + '.wav'),
      '-ss',
      String(mood),
      '-t',
      String(seconds),
      '-i',
      join(dir, 'score.wav'),
      '-filter_complex',
      '[1:a]' +
        (id === 47 ? 'volume=0:enable=lt(t\\,1.95),' : '') +
        'loudnorm=I=-17:LRA=8:TP=-2,aresample=44100,afade=t=in:d=0.06,afade=t=out:st=' +
        (seconds - 0.12) +
        ':d=0.12[voice];[2:a]loudnorm=I=-30:LRA=8:TP=-5,aresample=44100,afade=t=in:d=0.15,afade=t=out:st=' +
        (seconds - 0.72) +
        ':d=0.72,volume=1[music];[voice][music]amix=inputs=2:normalize=0,alimiter=limit=0.9:latency=1[a]',
      '-map',
      '0:v',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-threads',
      '4',
      '-crf',
      '24',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      '80k',
      '-ac',
      '1',
      '-ar',
      '44100',
      'public/film/' + id + '.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ff, 'close')
  for (let n = 0; n < seconds * fps; n++) {
    frame(id, n / fps, wide, detail)
    if (!ff.stdin.write(screen.data())) await once(ff.stdin, 'drain')
  }
  ff.stdin.end()
  const [code] = await done
  if (code) throw new Error('Film ' + id + ' failed to render')
  console.log('Rendered', id)
}
for (let id = +start; id <= end; id++) await make(id)
