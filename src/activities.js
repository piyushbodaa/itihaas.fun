// One self-contained interaction per beat. No timers can take a discovery
// away. "Help me" always performs a legal move using the same controls.
import { icon } from './symbols.js'
import { shuffle } from './campaign.js'

const art = (n) => '/stills/' + n + '.webp'
const labels = ['star', 'compass', 'map', 'book']
const svg = (w, h, content) => `<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${content}</svg>`
const count = (n, render) => Array.from({ length: n }, (_, i) => render(i)).join('')
function plant(i) {
  return svg(
    104,
    150,
    `<ellipse cx="52" cy="135" rx="48" ry="11" fill="#211009" opacity=".65"/>
    <path d="M4 135 Q19 113 38 120 Q60 104 82 123 L101 137Z" fill="#955131" stroke="#d89451" stroke-width="2"/>
    <path d="M16 132L30 126L35 128M49 120L65 118L78 127" fill="none" stroke="#f4b864" stroke-width="3"/>
    <g class="seed"><ellipse cx="52" cy="83" rx="11" ry="20" fill="#ffde79" stroke="#fff4c8" stroke-width="2" transform="rotate(36 52 83)"/><path d="M52 42v14m-6-6 6 6 6-6" fill="none" stroke="#fffac9" stroke-width="3"/></g>
    <g class="sprout" transform="rotate(${i * 8 - 8} 52 129)"><path d="M53 132Q44 83 53 17" fill="none" stroke="#c5d04f" stroke-width="5"/>
    <path d="M50 98Q13 88 8 47Q47 49 50 98M50 82Q53 44 94 42Q82 80 50 82" fill="#92b846" stroke="#d5ea74" stroke-width="2"/>${count(5, (n) => `<ellipse cx="${n % 2 ? 47 : 58}" cy="${9 + n * 6}" rx="5" ry="9" fill="#ffd054" transform="rotate(${n % 2 ? -40 : 40} ${n % 2 ? 47 : 58} ${9 + n * 6})"/>`)}</g>`,
  )
}

export function playActivity({ root, kind, id, random, done, tone, reduced, isActive }) {
  const board = root.querySelector('.board')
  const prompt = root.querySelector('.instruction')
  const message = root.querySelector('.assist')
  let hint,
    completed = false,
    dead = false
  const tasks = []
  function after(milliseconds, fn) {
    const units = milliseconds / 1000
    tasks.push({ left: units, fn })
  }
  const note = (text) => {
    message.textContent = text
  }
  const set = (text) => {
    prompt.textContent = text
  }
  const buttons = () => [...board.querySelectorAll('button')]
  const make = (i, label, inside) =>
    `<button type="button" data-part="${i}" aria-label="${label}">${inside}</button>`
  function win(wait = 420) {
    if (completed || dead) return
    completed = true
    board.classList.add('solved')
    board.inert = true
    note('✓ Page restored')
    after(reduced ? 75 : wait, done)
  }
  function bind(fn) {
    board.onclick = (e) => {
      const el = e.target.closest('[data-part]')
      if (el && !completed && !el.disabled) fn(+el.dataset.part, el)
    }
  }

  board.classList.add(kind)
  board.style.setProperty('--painting', 'url(' + art(id) + ')')
  if (kind === 'brush') {
    set('Rub the dust away with your finger or mouse.')
    board.innerHTML =
      '<button class="dust" aria-label="Brush away dust"><canvas width="640" height="300"></canvas></button>'
    const dust = board.querySelector('canvas')
    const c = dust.getContext('2d', { willReadFrequently: true })
    c.fillStyle = '#925732'
    c.fillRect(0, 0, 640, 300)
    for (let n = 0; n < 10500; n++) {
      c.fillStyle = n % 3 === 0 ? '#f9cb7738' : '#4d180d30'
      c.beginPath()
      c.arc(random() * 640, random() * 300, random() * 2.7 + 0.6, 0, Math.PI * 2)
      c.fill()
    }
    c.globalCompositeOperation = 'destination-out'
    const swept = new Set()
    c.beginPath()
    c.arc(310, 126, 29, 0, Math.PI * 2)
    c.fillStyle = '#000'
    c.fill()
    let last
    const sweep = (x, y) => {
      if (completed) return
      c.lineWidth = 116
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(...(last || [x, y]))
      c.lineTo(x, y)
      c.stroke()
      last = [x, y]
      // Sample actual cleared pixels, so a single fast swipe counts.
      const pixels = c.getImageData(0, 0, 640, 300).data
      for (let j = 0; j < 15; j++)
        for (let i = 0; i < 32; i++) {
          if (pixels[((j * 20 + 10) * 640 + i * 20 + 10) * 4 + 3] < 60) swept.add(j * 32 + i)
        }
      const percent = Math.min(100, Math.round(swept.size / 2.1))
      note(percent + '% uncovered')
      if (percent >= 100) win(1250)
    }
    function move(e) {
      if (!dust.hasPointerCapture(e.pointerId)) return
      const r = dust.getBoundingClientRect()
      sweep(((e.clientX - r.left) * 640) / r.width, ((e.clientY - r.top) * 300) / r.height)
    }
    dust.onpointerdown = (e) => {
      last = null
      dust.setPointerCapture(e.pointerId)
      move(e)
      tone(230)
    }
    dust.onpointermove = move
    hint = () => {
      const covered = (n) =>
        Array.from({ length: 32 }, (_, i) => swept.has(n * 32 + i)).filter(Boolean).length
      const j = [7, 3, 11, 1, 13, 0, 2, 4, 5, 6, 8, 9, 10, 12, 14].sort((a, b) => covered(a) - covered(b))[0]
      last = [42, j * 20]
      sweep(600, j * 20)
      tone(330)
    }
    board.querySelector('button').onclick = (e) => {
      if (!e.detail) hint()
    }
    note(
      matchMedia('(pointer:coarse)').matches
        ? 'Swipe across the picture to uncover it.'
        : 'Drag across the picture or press Space to brush.',
    )
  }
  if (kind === 'sow') {
    set('Tap each seed to plant it.')
    board.innerHTML = count(3, (i) => make(i, 'Plant seed ' + (i + 1), plant(i)))
    let n = 0
    note('0 of 3 planted')
    bind((i, b) => {
      b.classList.add('grown')
      b.disabled = true
      tone(340 + 110 * n)
      note(++n + ' of 3 planted')
      if (n === 3) win(950)
    })
    hint = () =>
      buttons()
        .find((b) => !b.disabled)
        ?.click()
  }
  if (kind === 'press') {
    const verb =
      {
        3: 'Drill the bead',
        6: 'Strike the coin',
        12: 'Light the lamp',
        16: 'Stamp the page',
        23: 'Drill the bead',
        24: 'Print the page',
        27: 'Stamp the record',
        28: 'Print the page',
        29: 'Press the clay',
        35: 'Print the page',
        37: 'Make a rubbing',
        43: 'Seal the receipt',
        47: 'Print the draft',
      }[id] || 'Press'
    const countNeeded = id < 10 ? 2 : 3
    set(
      reduced
        ? 'Press the gold button to make each mark.'
        : 'Press when the pointer is inside the gold band.',
    )
    board.innerHTML = `<div class="gauge"><span></span><i></i></div>${make(0, verb, icon('compass') + verb)}`
    const pointer = board.querySelector('i'),
      band = board.querySelector('span')
    let n = 0,
      target,
      speed = 1,
      pos = 0,
      t = 0
    function shift() {
      target = [52, 29, 68][n]
      band.style.left = target + '%'
      note(n + ' of ' + countNeeded + ' marks')
    }
    shift()
    updateStep = (dt) => {
      t += dt * speed * 2.15
      pos = reduced ? target : 50 - 47 * Math.cos(t)
      pointer.style.left = pos + '%'
      board.classList.toggle('ready', Math.abs(target - pos) <= 16)
    }
    function stamp(assist) {
      if (!assist && !reduced && Math.abs(target - pos) > 16) {
        speed = Math.max(0.32, speed * 0.7)
        note('Just missed. I slowed it down. Try again!')
        tone(185)
        return
      }
      tone(420 + n * 115)
      if (++n === countNeeded) win(650)
      else shift()
    }
    bind(() => stamp(false))
    hint = () => stamp(true)
  }
  if (kind === 'restore') {
    set('Swap two strips at a time to fix the picture.')
    const n = id > 26 ? 5 : 4
    const order = shuffle(n, random)
    let focus
    board.innerHTML =
      count(n, (i) => make(i, 'Strip ' + (i + 1), '')) + '<img alt="Picture to match" src="' + art(id) + '"/>'
    function mark() {
      const right = order.filter((v, i) => v === i).length
      buttons().forEach((b, i) => {
        b.style.backgroundSize = n * 100 + '% 100%'
        b.style.backgroundPosition = (order[i] * 100) / (n - 1) + '% 0'
        b.setAttribute('aria-pressed', String(focus === i))
        b.disabled = order[i] === i
        b.setAttribute('aria-label', `Strip ${i + 1}, belongs in position ${order[i] + 1}`)
      })
      note(
        focus === undefined
          ? right + ' of ' + n + ' in place. Green strips are locked.'
          : 'Now tap a second strip to swap them.',
      )
      if (right === n) win(900)
    }
    mark()
    function swap(i) {
      if (focus === undefined) focus = i
      else {
        ;[order[i], order[focus]] = [order[focus], order[i]]
        focus = undefined
      }
      tone(360 + i * 35)
      mark()
    }
    bind(swap)
    hint = () => {
      focus = order.findIndex((v, i) => i !== v)
      swap(order[focus])
    }
  }
  if (kind === 'pairs' || kind === 'weave') {
    const weave = kind === 'weave'
    set(weave ? 'Join matching symbols across the loom.' : 'Turn over two cards. Find all three pairs.')
    const order = weave ? [0, 1, 2, ...shuffle(3, random)] : shuffle(6, random).map((i) => i % 3)
    let focus,
      matched = 0,
      locked = false
    board.innerHTML =
      count(6, (i) => make(i, 'Card ' + (i + 1), icon(labels[order[i]]))) + (weave ? svg(300, 180, '') : '')
    const all = buttons()
    function paint() {
      all.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === focus || b.disabled))
        b.setAttribute(
          'aria-label',
          (weave ? (i < 3 ? 'Left ' : 'Right ') : 'Card ') +
            (i + 1) +
            (weave || i === focus || b.disabled ? ' · ' + labels[order[i]] : ''),
        )
      })
    }
    paint()
    function turn(i, b = all[i]) {
      if (locked || b.disabled) return
      tone(360 + order[i] * 80)
      if (focus === undefined || i === focus || (weave && i < 3 === focus < 3)) {
        focus = i === focus ? undefined : i
        note(focus === undefined ? '' : weave ? 'Now find it on the opposite side.' : 'Find its twin.')
      } else if (order[i] === order[focus]) {
        b.disabled = all[focus].disabled = true
        if (weave) {
          const l = 30 + order[i] * 60,
            r = 30 + (order.indexOf(order[i], 3) % 3) * 60
          board
            .querySelector('svg:last-child:not(.icon)')
            .insertAdjacentHTML(
              'beforeend',
              `<path d="M46 ${l} C155 ${l} 145 ${r} 254 ${r}" fill="none" stroke="${['#ffc44a', '#70e3be', '#fe9968'][order[i]]}" stroke-width="5"/>`,
            )
        }
        focus = undefined
        note(++matched + ' of 3 pairs')
        if (matched === 3) win(650)
      } else {
        locked = true
        b.setAttribute('aria-pressed', 'true')
        b.setAttribute('aria-label', labels[order[i]])
        note('Different symbols. Try another pair.')
        after(reduced ? 400 : 1000, () => {
          focus = undefined
          locked = false
          paint()
        })
        return
      }
      paint()
    }
    bind(turn)
    hint = () => {
      if (locked) return
      if (focus === undefined) turn(all.findIndex((b) => !b.disabled))
      turn(order.findIndex((v, i) => v === order[focus] && i !== focus))
    }
  }
  if (kind === 'echo') {
    const sequence = shuffle(3, random)
    if (id > 15) sequence.push(sequence[0])
    set('Repeat the pattern from left to right.')
    board.innerHTML =
      '<div class="pattern">' +
      sequence.map((i) => '<b>' + icon(labels[i]) + '</b>').join('') +
      '</div>' +
      count(3, (i) => make(i, labels[i], icon(labels[i])))
    const row = board.querySelectorAll('b')
    let n = 0
    const progress = () =>
      row.forEach((b, i) => {
        b.className = i < n ? 'lit' : i === n ? 'next' : ''
      })
    progress()
    function play(i) {
      tone([392, 494, 587][i])
      if (i === sequence[n]) {
        n++
        note(n + ' of ' + sequence.length + ' notes')
        progress()
        if (n === sequence.length) win(650)
      } else {
        note('Look at the next symbol in gold. Try the ' + labels[sequence[n]] + '.')
      }
    }
    bind(play)
    hint = () => play(sequence[n])
  }
  if (kind === 'route') {
    set('Reach the flag. Tap a connected stop to move.')
    // A seeded spanning tree keeps every stop reachable. The gold trail
    // follows the player and recedes on backtracking.
    const links = Array.from({ length: 12 }, () => [])
    const x = (i) => 24 + (i % 4) * 84,
      y = (i) => 24 + Math.floor(i / 4) * 63
    let at = 0
    const parent = [-1]
    function grow(i) {
      const adjacent = [i - 1, i + 1, i - 4, i + 4].filter(
        (j) => j >= 0 && j < 12 && Math.abs((i % 4) - (j % 4)) <= 1,
      )
      const order = shuffle(adjacent.length, random)
      for (const k of order) {
        const j = adjacent[k]
        if (parent[j] !== undefined) continue
        parent[j] = i
        links[i].push(j)
        links[j].push(i)
        grow(j)
      }
    }
    grow(0)
    const from = (i) => {
      const trail = []
      while (i !== -1) {
        trail.unshift(i)
        i = parent[i]
      }
      return trail
    }
    const goal = from(11)
    const flag = svg(
      24,
      24,
      '<path d="M5 22V3q4-3 8 0t7 0v11q-3 3-7 0t-8 0" fill="currentColor" stroke="currentColor" stroke-width="2"/>',
    )
    board.innerHTML =
      svg(
        300,
        174,
        parent
          .map((p, i) => (p < 0 ? '' : `<path data-link="${i}" d="M${x(p)} ${y(p)}L${x(i)} ${y(i)}"/>`))
          .join(''),
      ) + count(12, (i) => make(i, 'Stop ' + (i + 1), ''))
    const all = buttons()
    function paint() {
      const trail = from(at)
      for (const [i, b] of all.entries()) {
        b.style.left = x(i) / 3 + '%'
        b.style.top = y(i) / 1.74 + '%'
        b.disabled = !links[at].includes(i)
        b.className = i === at ? 'here' : i === 11 ? 'goal' : ''
        b.innerHTML = i === at ? icon('compass') : i === 11 ? flag : trail.includes(i) ? icon('check') : ''
        b.setAttribute(
          'aria-label',
          i === at ? 'Current position' : i === 11 ? 'Reach the flag' : 'Move to stop ' + (i + 1),
        )
        if (i > 0)
          board.querySelector('[data-link="' + i + '"]').classList.toggle('travelled', trail.includes(i))
      }
      if (!goal.includes(at)) note('A detour. Follow the gold trail back.')
      else note('Choose a glowing stop next to your compass.')
      if (at === 11) win()
    }
    const move = (i) => {
      at = i
      paint()
      tone(340 + from(at).length * 27)
    }
    paint()
    bind(move)
    hint = () => move(goal.includes(at) ? goal[goal.indexOf(at) + 1] : parent[at])
  }
  if (kind === 'flow') {
    set('Tap the pipes to turn them. Connect the two drops.')
    // Directions are north, east, south, west. Only the wet prefix locks.
    const path = [
      [0, 3, 4, 1, 2, 5, 8],
      [0, 1, 4, 3, 6, 7, 8],
      [0, 3, 6, 7, 4, 1, 2, 5, 8],
    ][id % 3]
    const tiles = path.map((i, k) => {
      const a = k ? [-3, 1, 3, -1].indexOf(path[k - 1] - i) : 3
      const b = k === path.length - 1 ? 1 : [-3, 1, 3, -1].indexOf(path[k + 1] - i)
      return { i, a, b, r: Math.floor(random() * 3) + 1 }
    })
    const pipe = (a, b) => {
      const x = [50, 100, 50, 0],
        y = [0, 50, 100, 50]
      return svg(
        100,
        100,
        `<path d="M${x[a]} ${y[a]} L50 50 L${x[b]} ${y[b]}" stroke-linejoin="round" fill="none" stroke="currentColor" stroke-width="16"/>`,
      )
    }
    const drop = svg(
      32,
      32,
      '<path d="M16 1Q-6 31 16 31Q38 31 16 1" fill="#80f1ea" stroke="#fff" stroke-width="1.5"/>',
    )
    board.innerHTML =
      drop +
      count(9, (i) => {
        const tile = tiles.find((t) => t.i === i)
        return tile ? make(i, 'Rotate pipe ' + (i + 1), pipe(tile.a, tile.b)) : '<div class="rock"></div>'
      }) +
      drop
    let wet = 0
    function pump() {
      wet = 0
      tiles.forEach(({ i, a, b, r }, k) => {
        const el = board.querySelector('[data-part="' + i + '"]')
        el.querySelector('svg').style.transform = 'rotate(' + 90 * r + 'deg)'
        const solved = r % 4 === 0 || (Math.abs(a - b) === 2 && r % 2 === 0)
        if (solved && k === wet) wet++
        el.disabled = k < wet
        el.classList.toggle('waiting', k === wet && !solved)
      })
      note('Turn the glowing pipe until it fills with water.')
      if (wet === tiles.length) win(650)
    }
    function rotate(i) {
      tiles.find((t) => t.i === i).r++
      tone(315 + wet * 55)
      pump()
    }
    pump()
    bind(rotate)
    hint = () => rotate(tiles[wet].i)
  }
  function updateStep() {}
  return {
    help() {
      if (!completed) hint?.()
    },
    update(dt) {
      if (dead || !isActive()) return
      if (!completed) updateStep(dt)
      for (let i = tasks.length - 1; i >= 0; i--) {
        tasks[i].left -= dt
        if (tasks[i].left <= 0) tasks.splice(i, 1)[0].fn()
      }
    },
    destroy() {
      dead = true
      tasks.length = 0
    },
  }
}
