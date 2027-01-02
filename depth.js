// Gives the phones real edges and moves the layers with scrolling and the pointer.
// Without this file, or with reduced motion, the page is the same but still.
(() => {
  const STEPS = 6
  const build = phone => {
    const THICK = phone.matches('.car, .watch, .pad') ? 14 : 20
    const w = phone.offsetWidth, h = phone.offsetHeight
    if (!w || phone.dataset.size === w + 'x' + h) return
    phone.dataset.size = w + 'x' + h
    phone.querySelectorAll('.edge').forEach(e => e.remove())
    const r = parseFloat(getComputedStyle(phone.firstElementChild).borderTopLeftRadius)
    const parts = document.createDocumentFragment()
    const edge = (x, y, turn, length) => {
      const e = document.createElement('i')
      e.className = 'edge'
      // Light comes from the upper left.
      const lit = Math.cos((turn - 90 + 125) * Math.PI / 180)
      const c = Math.round(96 + 58 * lit)
      e.style.cssText = `width:${length + .8}px;height:${THICK}px;margin:${-THICK / 2}px 0 0 ${-(length + .8) / 2}px;--c:rgb(${c},${c + 2},${c + 5});transform:translate3d(${x}px,${y}px,${-THICK / 2}px) rotateZ(${turn}deg) rotateX(90deg)`
      parts.append(e)
    }
    edge(w / 2, 0, 0, w - 2 * r)
    edge(w, h / 2, 90, h - 2 * r)
    edge(w / 2, h, 180, w - 2 * r)
    edge(0, h / 2, 270, h - 2 * r)
    const step = 90 / STEPS, mid = r * Math.cos(step / 2 * Math.PI / 180), chord = 2 * r * Math.sin(step / 2 * Math.PI / 180)
    for (const [cx, cy, from] of [[w - r, r, 0], [w - r, h - r, 90], [r, h - r, 180], [r, r, 270]])
      for (let i = 0; i < STEPS; i++) {
        const turn = from + step * (i + .5), a = (turn - 90) * Math.PI / 180
        edge(cx + mid * Math.cos(a), cy + mid * Math.sin(a), turn, chord)
      }
    phone.append(parts)
  }
  const phones = [...document.querySelectorAll('.phone, .host, .car, .watch, .pad')]
  phones.forEach(build)
  const sizes = new ResizeObserver(list => list.forEach(e => build(e.target)))
  phones.forEach(p => sizes.observe(p))

  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const stages = [...document.querySelectorAll('.stage')].map(el => ({ el, p: null, seen: false, d: 0, td: 0 }))
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  let frame = 0
  const draw = () => {
    frame = 0
    if (still.matches && !stages.some(s => s.td || Math.abs(s.d) > .02)) return
    let moving = false
    const boxes = stages.map(s => s.seen && s.el.getBoundingClientRect())
    stages.forEach((s, i) => {
      if (!boxes[i]) return
      const middle = boxes[i].top + boxes[i].height / 2
      // The first stage starts at rest, so the page opens in its designed pose.
      const goal = i ? Math.max(-1, Math.min(1, (middle - innerHeight / 2) / innerHeight)) : Math.max(-1, Math.min(0, -scrollY / innerHeight))
      s.p = s.p === null ? goal : s.p + (goal - s.p) * .16
      if (Math.abs(goal - s.p) > .0005) moving = true
      s.el.style.setProperty('--p', s.p.toFixed(4))
    })
    pointer.x += (pointer.tx - pointer.x) * .08
    pointer.y += (pointer.ty - pointer.y) * .08
    if (Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > .001) moving = true
    for (const s of stages) if (s.seen) {
      s.d += (s.td - s.d) * .14
      if (Math.abs(s.td - s.d) > .02) moving = true
      s.el.style.setProperty('--d', s.d.toFixed(2))
      s.el.style.setProperty('--x', pointer.x.toFixed(4))
      s.el.style.setProperty('--y', pointer.y.toFixed(4))
    }
    if (moving) ask()
  }
  const ask = () => { if (!frame) frame = requestAnimationFrame(draw) }
  const watch = new IntersectionObserver(list => {
    for (const e of list) {
      const s = stages.find(s => s.el === e.target)
      s.seen = e.isIntersecting
      s.el.classList.toggle('go', s.seen)
      if (!s.seen) s.p = null
    }
    ask()
  }, { rootMargin: '20% 0px' })
  stages.forEach(s => watch.observe(s.el))
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', ask)
  still.addEventListener('change', () => {
    stages.forEach(s => ['--p', '--x', '--y', '--d'].forEach(v => s.el.style.removeProperty(v)))
    ask()
  })
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      pointer.tx = e.clientX / innerWidth * 2 - 1
      pointer.ty = e.clientY / innerHeight * 2 - 1
      ask()
    }, { passive: true })
    // Tiles lean toward the pointer, the way they do on a Windows Phone.
    for (const tile of document.querySelectorAll('.tiles li')) {
      tile.addEventListener('pointermove', e => {
        if (still.matches) return
        const b = tile.getBoundingClientRect()
        tile.style.transform = `perspective(700px) rotateX(${((e.clientY - b.top) / b.height - .5) * -9}deg) rotateY(${((e.clientX - b.left) / b.width - .5) * 9}deg)`
      })
      tile.addEventListener('pointerleave', () => { tile.style.transform = '' })
    }
  }

  // Drag a pair of phones to turn it; it swings back when let go. A tap on the one behind brings it forward.
  for (const s of stages) {
    const rig = s.el.querySelector('.rig')
    const pair = rig.querySelector('.phone.back') && { back: rig.querySelector('.phone.back'), front: rig.querySelector('.phone.front') }
    const behind = target => pair && (rig.classList.contains('swapped') ? pair.front : pair.back).contains(target)
    let busy = 0
    const swap = () => {
      if (performance.now() < busy) return
      busy = performance.now() + (still.matches ? 0 : 820)
      rig.style.setProperty('--k', rig.classList.contains('swapped') ? -1 : 1)
      rig.classList.toggle('swapped')
    }
    rig.addEventListener('click', e => {
      if (!behind(e.target) || !e.target.closest('button')) return
      e.stopPropagation()
      swap()
    }, true)
    let from = null, touched = null, far = 0
    rig.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button')) return
      from = e.clientX
      touched = e.target
      far = 0
      rig.setPointerCapture(e.pointerId)
      rig.classList.add('held')
    })
    rig.addEventListener('pointermove', e => {
      if (from === null) return
      far = Math.max(far, Math.abs(e.clientX - from))
      s.td = Math.max(-38, Math.min(38, (e.clientX - from) * .28))
      ask()
    })
    const drop = () => { from = null; s.td = 0; rig.classList.remove('held'); ask() }
    rig.addEventListener('pointerup', () => {
      if (from !== null && far < 7 && behind(touched)) swap()
      drop()
    })
    rig.addEventListener('pointercancel', drop)
  }

  // The car's screen: its tabs, tiles and now playing work.
  const views = document.querySelector('.views'), hot = [...views.querySelectorAll('button')]
  let view = 'start', before = 'start'
  const open = to => {
    if (to === 'back') to = before
    if (to === 'now') before = view
    view = to
    views.querySelectorAll('.view').forEach(v => { v.hidden = v.dataset.view !== view })
    hot.forEach(b => {
      b.hidden = b.dataset.on === 'tabs' ? view === 'now' || view === 'albums' : b.dataset.on !== view
      if (b.dataset.on === 'tabs' && b.dataset.go !== 'now') b.setAttribute('aria-current', b.dataset.go === view)
    })
  }
  open('start')
  hot.forEach(b => b.addEventListener('click', () => open(b.dataset.go)))

  // Inside the phones: the song plays on, and the booklet turns its pages until the disc spins to a stop.
  const playing = document.querySelector('.song'), book = document.querySelector('.book')
  const moves = el => el.closest('.stage').classList.contains('go') && !document.hidden && !still.matches
  let at = 97, page = 1, turns = 0, beat = 0
  setInterval(() => {
    beat++
    if (moves(playing)) {
      at = (at + 1) % 217
      playing.style.setProperty('--t', at / 217)
      playing.lastElementChild.textContent = Math.floor(at / 60) + ':' + String(at % 60).padStart(2, '0')
    }
    if (beat % 3 === 0 && moves(book)) {
      page = (page + 1) % 7
      if (page === 6) book.style.setProperty('--turn', (turns += 1080) + 'deg')
      book.style.setProperty('--page', page)
      const kind = page < 5 ? 0 : page - 4, names = ['booklet', 'back', 'disc']
      book.querySelector('.kind').textContent = names[kind]
      book.querySelector('.count').textContent = page + 1 + ' / 7'
      book.querySelectorAll('.tabs span').forEach((t, i) => t.classList.toggle('on', i === kind))
    }
  }, 1000)

  // Live tiles: one turns over every few seconds, a tap turns one by hand.
  const live = [...document.querySelectorAll('.live')]
  let next = 0, shown = false
  live.forEach(t => t.addEventListener('click', () => t.classList.toggle('turned')))
  new IntersectionObserver(l => { shown = l[0].isIntersecting }).observe(document.querySelector('.tiles'))
  setInterval(() => {
    if (!shown || document.hidden || still.matches) return
    const t = live[[0, 3, 1, 5, 2, 4][next++ % live.length]]
    if (t.matches(':hover') || t.classList.contains('turned')) return
    t.classList.add('turned')
    setTimeout(() => t.classList.remove('turned'), 3600)
  }, 2600)

  // The video: a short silent loop on its tile while it's on screen, the whole thing with sound when tapped.
  // Without this file the tile is a plain link to the video.
  const film = document.querySelector('.film a'), loop = film.querySelector('video')
  const screen = document.querySelector('.screen'), full = screen.querySelector('video')
  // Phones get the vertical cut. The player goes by how the screen is held when it opens.
  const narrow = matchMedia('(max-width: 520px)'), upright = matchMedia('(orientation: portrait)')
  const use = (video, src) => { if (video.getAttribute('src') !== src) video.src = src }
  let near = false
  const roll = () => {
    if (!near || still.matches || document.hidden || screen.open || navigator.connection?.saveData) return loop.pause()
    use(loop, narrow.matches ? 'video/loop-tall.mp4' : 'video/loop.mp4')
    loop.play().catch(() => {})
  }
  new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; roll() }, { threshold: .25 }).observe(loop)
  document.addEventListener('visibilitychange', roll)
  still.addEventListener('change', roll)
  narrow.addEventListener('change', roll)
  film.addEventListener('click', e => {
    if (!screen.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    const tall = upright.matches
    full.classList.toggle('tall', tall)
    full.poster = tall ? 'video/poster-tall.webp' : 'video/poster.webp'
    use(full, tall ? 'video/revolv-tall.mp4?v=2' : 'video/revolv.mp4?v=2')
    screen.showModal()
    full.focus()
    full.play().catch(() => {})
    roll()
  })
  screen.querySelector('button').addEventListener('click', () => screen.close())
  screen.addEventListener('click', e => { if (e.target === screen) screen.close() })
  screen.addEventListener('close', () => { full.pause(); roll() })

  // The gallery: the arrows move the row, and a tap opens that screen full size in a row that swipes too.
  // Without this file the screens are plain links to the pictures.
  const shelves = [...document.querySelectorAll('.shelf')], viewer = document.querySelector('.viewer'), reel = viewer.querySelector('.reel')
  const glide = () => still.matches ? 'instant' : 'smooth'
  const arrows = (row, [back, on], step) => {
    const mark = () => {
      back.disabled = row.scrollLeft < 8
      on.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 8
    }
    back.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: glide() }))
    on.addEventListener('click', () => row.scrollBy({ left: step(), behavior: glide() }))
    row.addEventListener('scroll', mark, { passive: true })
    new ResizeObserver(mark).observe(row)
  }
  for (const shelf of shelves) {
    const steps = shelf.closest('.look').querySelector('.steps'), first = shelf.children
    if (!steps) continue
    steps.hidden = false
    arrows(shelf, steps.children, () => first[1].getBoundingClientRect().left - first[0].getBoundingClientRect().left)
  }
  const links = [...document.querySelectorAll('.shelf a')]
  for (const a of links) {
    const figure = document.createElement('figure'), image = a.querySelector('img').cloneNode(), words = document.createElement('figcaption'), name = document.createElement('strong')
    name.textContent = a.querySelector('span').firstChild.textContent.trim()
    words.append(name, a.dataset.note)
    figure.append(image, words)
    reel.append(figure)
  }
  arrows(reel, viewer.querySelectorAll('.prev, .next'), () => reel.clientWidth)
  const spot = () => Math.round(reel.scrollLeft / reel.clientWidth)
  let current = 0
  reel.addEventListener('scroll', () => { current = spot() }, { passive: true })
  links.forEach((a, i) => a.addEventListener('click', e => {
    if (!viewer.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    viewer.showModal()
    reel.scrollTo({ left: i * reel.clientWidth, behavior: 'instant' })
    current = i
    reel.focus({ preventScroll: true })
  }))
  viewer.addEventListener('keydown', e => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!by) return
    e.preventDefault()
    reel.scrollBy({ left: by * reel.clientWidth, behavior: glide() })
  })
  viewer.querySelector('.close').addEventListener('click', () => viewer.close())
  // A tap beside the picture closes it, like the video. Focus goes back to the screen last looked at.
  viewer.addEventListener('click', e => { if (e.target.matches('figure')) viewer.close() })
  viewer.addEventListener('close', () => links[current].focus())

  // Turnstile: words and tiles swing in from their left edge as they arrive.
  if (!still.matches) {
    const arrive = new IntersectionObserver(l => {
      let n = 0
      for (const e of l) if (e.isIntersecting) {
        arrive.unobserve(e.target)
        e.target.style.animationDelay = n++ * 70 + 'ms'
        e.target.classList.replace('wait', 'turn')
        e.target.addEventListener('animationend', a => { if (a.target === e.target) e.target.classList.remove('turn') })
      }
    }, { threshold: .15 })
    document.querySelectorAll('.words > *, .tiles li, .heading, .shelf li').forEach(e => { e.classList.add('wait'); arrive.observe(e) })
  }

  // Try an accent color on the page. Nothing is saved.
  const swatches = document.querySelector('.swatches')
  swatches.hidden = false
  const light = hex => {
    const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })
    return .2126 * r + .7152 * g + .0722 * b
  }
  const choices = [...document.querySelectorAll('[data-color]')]
  const choose = c => {
    const root = document.documentElement.style, l = light(c)
    root.setProperty('--accent', c)
    root.setProperty('--on', l > .179 ? '#000' : '#fff')
    root.setProperty('--link', l > .175 ? c : `color-mix(in srgb, ${c} 55%, white)`)
    choices.forEach(o => o.setAttribute('aria-pressed', o.dataset.color === c))
    const at = [...swatches.children].findIndex(o => o.dataset.color === c), pick = document.querySelector('.pick')
    pick.style.setProperty('--col', at % 4)
    pick.style.setProperty('--row', Math.floor(at / 4))
  }
  choices.forEach(b => b.addEventListener('click', () => choose(b.dataset.color)))

  // The host on air follows the visitor's clock, the way it does in the app.
  const hosts = [...document.querySelectorAll('.host button')], line = document.querySelector('.onair q')
  const air = b => {
    hosts.forEach(o => o.setAttribute('aria-pressed', o === b))
    line.textContent = b.dataset.line
  }
  const hour = new Date().getHours()
  air(hosts[hour >= 5 && hour < 12 ? 0 : hour >= 12 && hour < 21 ? 1 : 2])
  hosts.forEach(b => b.addEventListener('click', () => air(b)))
})()
