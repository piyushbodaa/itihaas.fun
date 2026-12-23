import { radar } from './radar.js'
import { models } from './evidence.js'
import { Expedition, battle, clamp, distance, talents } from './expedition.js'
import { view } from './view.js'
import { icon, seal } from '../symbols.js'
import { atlas } from './atlas.js'
import './play.css'

function button(id, key, label, path) {
  return `<button data-control="${id}" aria-label="${label}" tabindex="-1"><span><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg><kbd>${key}</kbd></span><b>${label}</b></button>`
}
function controls(root) {
  let stick = null,
    look = null,
    yaw = 0,
    tilt = 0,
    x = 0,
    z = 0,
    action = null
  const presses = new Set(),
    held = new Set()
  const pad = root.querySelector('.stick'),
    knob = pad.firstElementChild
  function move(e) {
    if (e.pointerId === stick) {
      const r = pad.getBoundingClientRect(),
        dx = e.clientX - r.left - r.width / 2,
        dz = r.top + r.height / 2 - e.clientY
      const k = Math.max(r.width * 0.33, Math.hypot(dx, dz))
      x = dx / k
      z = dz / k
      knob.style.transform = 'translate(' + x * r.width * 0.32 + 'px,' + -z * r.height * 0.32 + 'px)'
    } else if (e.pointerId === look?.id) {
      const a = e.clientX - look.x,
        b = e.clientY - look.y
      if (Math.abs(a) + Math.abs(b) > 0.3) look.moved = true
      yaw = clamp(yaw - a * 0.0053, -1.3, 1.3)
      tilt = clamp(tilt + b * 0.002, -0.124, 0.32)
      look.x = e.clientX
      look.y = e.clientY
    }
  }
  function down(e) {
    if (e.target.closest('.conversation')) return
    if (e.pointerType === 'touch') root.classList.add('touch')
    const control = e.target.closest('button')?.dataset.control
    if (control) {
      presses.add(control)
      held.add(control)
      if (control === 'use') action = e.pointerId
    } else if (
      e.target.closest('.stick') ||
      (e.pointerType === 'touch' &&
        e.clientX < root.clientWidth * 0.42 &&
        e.clientY > root.clientHeight * 0.48)
    ) {
      stick = e.pointerId
      move(e)
    } else if (e.button === 2) presses.add('cast')
    else look = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
    e.target.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  function release(e) {
    if (e.pointerId === stick) {
      stick = null
      x = z = 0
      knob.style.transform = ''
    }
    if (e.pointerId === action) {
      action = null
      held.delete('use')
    }
    if (e.pointerId === look?.id) {
      if (!look.moved && e.type === 'pointerup') presses.add('use')
      look = null
    }
  }
  function reset() {
    action = stick = look = null
    held.clear()
    presses.clear()
    x = z = 0
    knob.style.transform = ''
  }
  const abort = new AbortController(),
    options = { signal: abort.signal }
  root.addEventListener('pointerdown', down, options)
  root.addEventListener('pointermove', move, options)
  for (const k of ['pointercancel', 'pointerup']) root.addEventListener(k, release, options)
  root.addEventListener('contextmenu', (e) => e.preventDefault(), options)
  window.addEventListener('blur', reset, options)
  const lastPad = []
  return {
    reset,
    destroy() {
      abort.abort()
    },
    get yaw() {
      return yaw
    },
    get tilt() {
      return tilt
    },
    read(dt, keys) {
      const pad = navigator.getGamepads?.()[0]
      let side = x + keys.x,
        forward = z + keys.z
      if (pad) {
        side += Math.abs(pad.axes[0]) > 0.18 ? pad.axes[0] : 0
        forward -= Math.abs(pad.axes[1]) > 0.18 ? pad.axes[1] : 0
        ;['jump', 'dodge', 'use', 'cast'].forEach((k, i) => {
          const down = pad.buttons[i]?.pressed
          if (down && !lastPad[i]) presses.add(k)
          lastPad[i] = down
        })
      }
      if (!look) {
        yaw *= Math.exp(-dt * 3.75)
        tilt *= Math.exp(-dt * 3.75)
      }
      const a = {
        x: forward * Math.sin(yaw) + side * Math.cos(yaw),
        z: forward * Math.cos(yaw) - side * Math.sin(yaw),
        hold: held.has('use') || keys.hold || lastPad[2],
      }
      for (const k of ['jump', 'dodge', 'cast', 'use']) a[k] = !!(keys[k] || presses.has(k))
      presses.clear()
      return a
    },
  }
}

const tones = {
  point: [650, 1130],
  clear: [467, 944],
  roll: [165, 61],
  swing: [198, 62],
  cast: [301, 1008],
  hit: [137, 48],
  break: [198, 49],
  hurt: [118, 39],
  gong: [480, 732],
  turn: [290, 131],
  wrong: [305, 152],
  pulse: [762, 780],
  warn: [107, 251],
  jump: [151, 280],
  bump: [168, 48],
  slam: [91, 35],
  fail: [208, 44],
}
const music = {}
function soundtrack() {
  for (const key of ['hills', 'shades']) {
    if (!music[key]) {
      const a = (music[key] = new Audio('/score/' + key + '.mp3'))
      a.loop = true
      a.volume = 0
    }
  }
  let last
  return (track, dt) => {
    for (const [key, a] of Object.entries(music)) {
      const active = key === track
      if (active && last !== track) a.play().catch(() => {})
      a.volume += ((active ? 0.31 : 0) - a.volume) * Math.min(dt * 3, 1)
      if (!track || (!active && a.volume < 0.002)) {
        a.pause()
        a.volume = 0
      }
    }
    last = track
  }
}
const mark =
  '<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 1 37 18 20 42 3 18Z" fill="#252021" stroke="#ffcc60" stroke-width="2"/><path d="m20 7 10 11-10 15L10 18Z" fill="#ffe291"/><circle cx="20" cy="18" r="4.1" fill="#885422"/></svg>'
const fmt = (node, text) => {
  if (node.textContent !== text) node.textContent = text
}
export function playWorld(root, chapter, run, opts) {
  root.className = 'world' + (matchMedia('(pointer:coarse)').matches ? ' touch' : '')
  root.innerHTML = `
    <div class="rim"></div>
    <div class="objective">
      <div class="actline"><b></b><i></i><span></span></div>
      <h3></h3><p></p>
      <div class="progress-line"></div>
    </div>
    <canvas class="radar" width="256" height="256" aria-label="Route map"></canvas>
    <div class="brief" aria-live="polite"></div>
    <div class="dest">${mark}<small></small></div>
    <div class="exhibits"><div></div><div></div><div></div></div>
    <div class="fork"  hidden><div></div><div></div></div>
    <div class="vitals"><div class="medal">${seal()}</div><div class="meters"><span></span><div class="health"><i></i></div><div class="charge"><i></i></div></div></div>
    <div class="guide-key"></div>
    <div class="stick"><div></div></div>
    <div class="abilities">
      ${button('jump', 'Space', 'Jump', '<path d="M12 19V4m-7 7 7-7 7 7M6 21h12"/>')}
      ${button('dodge', 'Shift', 'Dodge', '<path d="m4 5 7 7-7 7m8-14 7 7-7 7"/>')}
      ${button('cast', 'F', 'Cast', '<circle cx="12" cy="12" r="9"/><path d="m6 18 4-8 8-4-4 8z"/>')}
      ${button('use', 'E', 'Strike', '<path d="M4 20 19 5m-7 13L6 12m4-2 7-7h4v4l-7 7"/>')}
    </div>
    <div class="conversation" hidden><div class="exchange"><div class="kicker"></div><h3></h3><p></p><button>Continue</button></div></div>`
  const get = (s) => root.querySelector(s)
  const dest = get('.dest'),
    dist = get('.dest small'),
    notice = get('.brief'),
    fork = get('.fork'),
    modal = get('.conversation')
  const use = get('[data-control=use]'),
    cast = get('[data-control=cast]'),
    dodge = get('[data-control=dodge]')
  const hud = get('.guide-key'),
    life = get('.health i'),
    energy = get('.charge i'),
    meter = get('.progress-line')
  const input = controls(root)
  const score = soundtrack()
  let renderer,
    world,
    leg,
    previous,
    pace = 0,
    noticeFor = 0
  function event(k, p) {
    if (k === 'save') opts.save()
    if (k === 'finish') return opts.finish()
    if (k === 'leg') input.reset()
    if (k === 'hurt') {
      root.classList.add('hit')
      noticeFor = 0.3
    }
    const tone = tones[k]
    if (tone)
      opts.sound(
        tone[0],
        ['clear', 'fail', 'gong'].includes(k) ? 0.56 : 0.21,
        ['hurt', 'swing', 'hit', 'roll', 'break', 'warn'].includes(k) ? 'triangle' : 'sine',
        tone[1],
        k === 'pulse' ? 0.029 : 0.103,
      )
    if (['break', 'hit', 'swing', 'cast', 'bump', 'slam', 'roll', 'jump', 'hurt'].includes(k)) opts.noise(k)
    renderer?.event(k, p)
  }
  world = new Expedition(chapter, run, event)
  const w = world
  const minimap = get('.radar'),
    paint = radar(minimap, w)
  renderer = view(root, w, opts.reduced) || atlas(root, w)
  const touch = () => root.classList.contains('touch')
  get('.exchange button').onclick = () => {
    w.proceed()
    input.reset()
    get('.exchange button').blur()
  }
  get('.meters span').textContent = w.mission.role
  function showStep() {
    leg = w.leg
    root.dataset.verb = w.verb
    get('.actline b').textContent = w.act.place
    get('.actline span').textContent = 'Act ' + (leg.act + 1) + ' / 3'
    get('.objective h3').textContent = leg.text
    get('.objective p').textContent = w.hint
    fork.hidden = w.verb !== 'choose'
    if (!fork.hidden) {
      for (let i = 0; i < 2; i++) {
        const el = fork.children[i]
        el.innerHTML = '<small>' + (i ? 'Right' : 'Left') + '</small><span>' + w.points[i].label + '</span>'
      }
    }
    get('[data-control=jump]').hidden = w.verb === 'sail'
    cast.hidden = dodge.hidden = ['sail', 'ride'].includes(w.verb)
    get('[data-control=dodge] b').textContent = ['ride', 'sail'].includes(w.verb) ? 'Boost' : 'Dodge'
  }
  function draw(dt) {
    const v = w.verb,
      p = w.p,
      t = w.target,
      reach = w.inReach
    if (leg !== w.leg || (previous?.type === 'fail' && !w.pause)) showStep()
    if (previous !== w.pause) {
      previous = w.pause
      modal.hidden = !w.pause
      root.classList.toggle('talking', !!w.pause)
      if (w.pause) {
        const { title, body, type } = w.pause
        get('.exchange .kicker').textContent = {
          find: 'Evidence recovered',
          hint: 'Try another route',
          voice: 'From the journal',
          relic: 'Field note  ·  Health restored',
          fail: 'Try again',
        }[type]
        get('.exchange h3').textContent = title
        get('.exchange p').textContent = body
        get('.exchange button').innerHTML =
          (type === 'fail' ? 'Retry from checkpoint' : 'Continue') + ' ' + icon('next')
        input.reset()
      }
    }
    if (renderer.lost?.()) {
      renderer.destroy()
      renderer = atlas(root, w)
      w.message('Switched to the overhead view. Your mission is still active.', 5)
    }
    renderer.draw(dt, input.yaw, input.tilt)
    minimap.hidden = !!w.pause || (v === 'deer' && !w.active) || renderer.flat
    if (!minimap.hidden) paint()
    const status = w.pause || w.clearing
    const exhibits = get('.exhibits')
    exhibits.hidden = v !== 'recover' || !!status || w.claimed
    if (v === 'recover') {
      if (w.claimed) {
        fmt(get('.objective h3'), 'Carry the find to the exit')
        fmt(get('.objective p'), 'Run past the shades or fight them. Deliver the evidence between the flags.')
      } else {
        for (let i = 0; i < 3; i++) {
          const b = w.points[i],
            el = exhibits.children[i],
            q = renderer.project(b, 2.63)
          el.hidden =
            b.rejected || q.behind || distance(b, p) > 15.8 || q.x > root.clientWidth + 36 || q.x < -36
          el.style.left = clamp(q.x, 54, root.clientWidth - 54) + 'px'
          el.style.top = clamp(q.y, root.clientHeight * 0.314, root.clientHeight * 0.72) + 'px'
          fmt(el, models[b.model])
          el.classList.toggle('over', b === t && reach)
        }
      }
    }
    if (noticeFor > 0) {
      noticeFor -= dt
      if (noticeFor <= 0) root.classList.remove('hit')
    }
    score(w.pause || opts.muted() ? null : battle(v) || v === 'sneak' ? 'shades' : 'hills', dt)
    if (w.motion > pace) {
      if (p.y < 0.16) opts.noise(v === 'sail' ? 'row' : v === 'ride' ? 'hoof' : 'step')
      pace = w.motion + (v === 'sail' ? 3.7 : v === 'ride' ? 2.27 : 1.84)
    }
    life.style.width = 100 * clamp(p.hp / w.maxHp, 0, 1) + '%'
    energy.style.width = 100 * clamp(1 - w.recall / 1.65, 0, 1) + '%'
    fmt(get('[data-control=use] b'), w.prompt)
    if (use.ariaLabel !== w.prompt) use.setAttribute('aria-label', w.prompt)
    use.classList.toggle('ready', reach || w.nearbyRelic || battle(v) || w.prompt === 'Cast')
    cast.classList.toggle('spent', w.recall > 0)
    dodge.classList.toggle('spent', w.cool > 0)
    const strong =
      v === 'recover'
        ? w.claimed
          ? 'Evidence secured'
          : ''
        : v === 'flow' && reach
          ? 'Turn ' + t.turns + ' more ' + (t.turns === 1 ? 'time' : 'times')
          : v === 'guard'
            ? 'Ward ' + w.ward.hp + ' / ' + w.ward.max + '   ·   Wave ' + (w.wave + 1) + ' / 2'
            : v === 'dig'
              ? 'Debris ' + Math.max(0, w.stone) + ' / 5'
              : v === 'sneak'
                ? 'Detection ' + Math.ceil(w.fall * 100) + '%'
                : v === 'fight' || v === 'boss'
                  ? w.enemies.filter((e) => e.hp > 0).length + ' remaining'
                  : w.points.length && v !== 'choose'
                    ? Math.min(w.count, w.points.length) + ' / ' + w.points.length
                    : ''
    fmt(meter, strong + (w.timer > 0 ? '    ·    ' + Math.ceil(w.timer) + 's' : ''))
    const hint = w.clearing
      ? 'Objective complete'
      : w.alert
        ? w.notice
        : w.nearbyRelic
          ? 'Field note found  ·  Read to restore health'
          : w.inv > 0.8
            ? 'Dodge the red ring'
            : v === 'choose' && reach
              ? t.label
              : ''
    fmt(notice, hint)
    notice.classList.toggle('present', !!hint)
    const move = touch() ? 'Drag the stick to move' : 'W A S D   /   Arrows   ·   Move'
    const key = touch() ? 'Tap ' : 'E   ·   '
    let guide = touch() ? move : 'WASD   Move     ·     Drag   Look'
    if (battle(v) || (v === 'recover' && !reach))
      guide = touch() ? 'Hold Strike  ·  Dodge on red' : 'Hold E to strike   ·   Shift to dodge'
    else if (v === 'leap')
      guide = touch() ? 'Tap Jump two strides before the log' : 'Space   ·   Jump over the obstacle'
    else if (w.nearbyRelic) guide = key + 'Read trace'
    else if (w.prompt === 'Cast')
      guide =
        distance(p, t) > (v === 'scan' ? w.range : 12) ? move : touch() ? 'Tap Cast' : 'F   ·   Throw compass'
    else if (reach && w.prompt !== 'Strike')
      guide = touch() && w.prompt === 'Touch' ? 'Tap the gold button' : key + w.prompt
    else if (v === 'sneak') guide = touch() ? 'Cast blinds a watcher' : 'F   ·   Blind a watcher'
    else if (v === 'ride' || v === 'sail')
      guide = touch() ? 'Steer with the stick' : 'A / D   ·   Steer     Shift   ·   Boost'
    else if (v === 'deer') guide = move
    const heading =
      t.z < p.z - 1 && !reach
        ? 'Turn back'
        : t.x - p.x > 2.5
          ? 'Move right'
          : p.x - t.x > 2.5
            ? 'Move left'
            : ''
    fmt(
      hud,
      heading && t.z - p.z < 3 && !battle(v) && v !== 'recover' && !reach
        ? heading + '   ·   ' + Math.round(distance(p, t)) + ' m'
        : guide,
    )
    const behind = t.z < p.z - 0.5
    const aim = renderer.project(
      t,
      v === 'deer'
        ? 3.66
        : v === 'talk' || v === 'give'
          ? 2.57
          : v === 'choose'
            ? 2.97
            : battle(v)
              ? t.boss
                ? 4.4
                : 2.95
              : 2.12,
    )
    const width = root.clientWidth,
      height = root.clientHeight
    dest.hidden =
      !!status ||
      (v === 'recover' && !w.claimed && !behind) ||
      (v === 'choose' && !reach && !behind) ||
      (battle(v) && distance(p, t) < 5.5)
    if (!dest.hidden) {
      const cx = clamp(aim.x, 39, width - 39),
        cy = clamp(aim.y, height * 0.23, height * 0.734)
      dest.style.transform = 'translate(-50%, -50%) translate(' + cx + 'px,' + cy + 'px)'
      const arrow = behind ? '↓ ' : aim.x < 30 ? '← ' : aim.x > width - 30 ? '→ ' : ''
      fmt(dist, arrow + Math.round(distance(p, t)) + ' m')
    }
    if (!fork.hidden)
      for (let i = 0; i < 2; i++) {
        const b = w.points[i],
          el = fork.children[i]
        el.classList.toggle('over', b === t && reach)
        el.classList.toggle('rejected', !!b.rejected)
      }
    root.dataset.distance = String(Math.round(distance(p, t)))
  }
  return {
    update(dt, keys) {
      w.update(dt, input.read(dt, keys))
    },
    draw,
    suspend() {
      input.reset()
      score(null, 1)
    },
    get study() {
      return ['choose', 'recover'].includes(w.verb) ? w.leg.act : -1
    },
    notes() {
      return `<h4>${w.mission.role}</h4><p>${talents[w.trait]}</p><div class="note"><b>${w.act.place}</b><p>${w.leg.text}</p>${w.hint}</div>`
    },
    destroy() {
      score(null, 1)
      input.destroy()
      renderer.destroy()
      root.innerHTML = ''
    },
  }
}
