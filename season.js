// Snow and lights through December 31, 2026, confetti and sparklers January 1 to 3, 2027, by the visitor's own clock.
// After that this file does nothing. To see another day, add ?day=2027-01-01 to the address.
(() => {
  const asked = /^(\d{4})-(\d\d)-(\d\d)$/.exec(new URLSearchParams(location.search).get('day') || '')
  const now = asked ? new Date(asked[1], asked[2] - 1, asked[3], 12) : new Date()
  const from = (y, m, d) => now >= new Date(y, m - 1, d)
  const party = from(2027, 1, 1)
  if (!from(2026, 12, 1) || from(2027, 1, 4)) return

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const colors = ['#1BA1E2', '#F0A30A', '#E51400', '#60A917', '#D80073']
  const style = document.createElement('style')
  style.textContent = `
.sky{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.words .greeting{margin:0 0 20px;font-size:clamp(24px,4vw,34px);font-weight:300;line-height:1.2;color:var(--link)}
.lights{position:absolute;left:0;top:0;width:100%;height:44px;overflow:hidden;pointer-events:none}
.lights svg{display:block}
.lights path{fill:none;stroke:#4a4a4a;stroke-width:1.5}
.lights g{animation:twinkle 2.6s ease-in-out infinite alternate}
@keyframes twinkle{from{opacity:1}55%{opacity:.95}to{opacity:.3}}
@media(max-width:760px){.lights ~ main .hero{padding-top:20px}}
.strand{position:relative;height:0}
.spark{position:absolute;pointer-events:none}
.greeting .spark{left:100%;bottom:-14px;width:210px;height:190px}
.strand .spark{left:-24px;bottom:0;width:calc(100% + 48px);height:170px}
@media(max-width:760px){.greeting .spark{width:150px;height:120px}.hero:has(.spark){padding-top:44px}}
.strand .lights{top:-6px}
.strand + .tiles{margin-top:84px}
.strand.lit{top:110px}
.strand.lit + .tiles{margin-top:110px}
.words .greeting{position:relative;width:fit-content}
@media(prefers-reduced-motion:reduce){.lights g{animation:none}}`
  document.head.append(style)

  const greeting = document.createElement('p')
  greeting.className = 'greeting'
  greeting.textContent = party ? 'happy 2027' : from(2026, 12, 26) ? 'happy holidays' : 'merry christmas'
  document.querySelector('.hero .words').prepend(greeting)

  const strand = document.createElement('div')
  strand.className = party ? 'strand lit' : 'strand'
  document.querySelector('.tiles').before(strand)

  // Sparklers: a pair beside the greeting and a row standing on the tiles. Each tip throws short gold sparks.
  if (party) {
    const light = (home, sticks) => {
      const sheet = document.createElement('canvas'), ink = sheet.getContext('2d')
      sheet.className = 'spark'
      sheet.setAttribute('aria-hidden', 'true')
      home.append(sheet)
      let set = []
      const size = () => {
        const sharp = Math.min(devicePixelRatio || 1, 2), w = sheet.clientWidth, h = sheet.clientHeight
        sheet.width = w * sharp
        sheet.height = h * sharp
        ink.setTransform(sharp, 0, 0, sharp, 0, 0)
        set = sticks(w, h).map(([x, lean, tall]) => ({ x, y: h, tx: x + Math.sin(lean) * tall, ty: h - Math.cos(lean) * tall, reach: h * .32, sparks: [] }))
      }
      const draw = step => {
        ink.clearRect(0, 0, sheet.clientWidth, sheet.clientHeight)
        ink.lineCap = 'round'
        for (const s of set) {
          ink.globalCompositeOperation = 'source-over'
          ink.lineWidth = 2
          ink.strokeStyle = '#6a6a6a'
          ink.beginPath()
          ink.moveTo(s.x, s.y)
          ink.lineTo(s.tx, s.ty)
          ink.stroke()
          ink.globalCompositeOperation = 'lighter'
          const glow = ink.createRadialGradient(s.tx, s.ty, 0, s.tx, s.ty, s.reach * .8)
          glow.addColorStop(0, 'rgba(255,236,190,.95)')
          glow.addColorStop(.12, 'rgba(255,196,90,.5)')
          glow.addColorStop(1, 'rgba(240,163,10,0)')
          ink.fillStyle = glow
          ink.fillRect(s.tx - s.reach, s.ty - s.reach, s.reach * 2, s.reach * 2)
          for (let i = 0; i < 3; i++) s.sparks.push({ a: Math.random() * 6.3, far: s.reach * (.45 + Math.random() * .65), age: 0, life: .25 + Math.random() * .35 })
          s.sparks = s.sparks.filter(k => (k.age += step / k.life) < 1)
          for (const k of s.sparks) {
            const out = k.far * (1 - (1 - k.age) ** 2), tail = Math.max(0, out - k.far * .3), drop = k.age * k.age * 7
            const cos = Math.cos(k.a), sin = Math.sin(k.a)
            ink.globalAlpha = 1 - k.age * k.age
            ink.lineWidth = 1.3
            ink.strokeStyle = k.age < .4 ? '#fff3d0' : '#ffc14d'
            ink.beginPath()
            ink.moveTo(s.tx + cos * tail, s.ty + sin * tail + drop * .6)
            ink.lineTo(s.tx + cos * out, s.ty + sin * out + drop)
            ink.stroke()
          }
          ink.globalAlpha = 1
        }
      }
      const pose = () => { size(); for (let i = 0; i < 12; i++) draw(.03) }
      pose()
      let wide = innerWidth
      addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; pose() } })
      if (still) return
      let seen = true, last = 0
      new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting }).observe(sheet)
      const burn = time => {
        requestAnimationFrame(burn)
        if (!seen || time - last < 30) return
        draw(Math.min(time - last, 60) / 1000)
        last = time
      }
      requestAnimationFrame(burn)
    }
    light(greeting, (w, h) => [[w * .42, -.3, h * .5], [w * .42, .42, h * .64]])
    light(strand, (w, h) => {
      const n = Math.max(3, Math.min(6, Math.round(w / 200)))
      return Array.from({ length: n }, (_, i) => [24 + (i + .5) * (w - 48) / n, [-.16, .1, .2, -.08][i % 4], h * [.5, .64, .56][i % 3]])
    })
  }

  if (!party) {
    const rows = [document.body, strand].map(home => {
      const row = document.createElement('div')
      row.className = 'lights'
      row.setAttribute('aria-hidden', 'true')
      home.prepend(row)
      return row
    })
    const hang = () => rows.forEach(row => {
      const wide = row.clientWidth
      if (row.wide === wide) return
      row.wide = wide
      const loops = Math.max(2, Math.round(wide / 190)), span = wide / loops, each = 4
      let wire = 'M0 4', bulbs = ''
      for (let i = 0; i < loops; i++) {
        wire += `q${span / 2} 28 ${span} 0`
        for (let j = 0; j < each; j++) {
          const t = (j + .5) / each, x = (i + t) * span, y = 4 + 56 * t * (1 - t), n = i * each + j
          bulbs += `<g fill="${colors[n % 5]}" style="animation-delay:${-(n * 37 % 52) / 10}s"><circle cx="${x}" cy="${y + 9}" r="14" opacity=".1"/><circle cx="${x}" cy="${y + 9}" r="9" opacity=".18"/><rect x="${x - 3.5}" y="${y + 3}" width="7" height="12"/></g>`
        }
      }
      row.innerHTML = `<svg width="${wide}" height="44"><path d="${wire}"/>${bulbs}</svg>`
    })
    hang()
    addEventListener('resize', hang)
  }

  if (still) return
  const sky = document.createElement('canvas'), pen = sky.getContext('2d')
  sky.className = 'sky'
  sky.setAttribute('aria-hidden', 'true')
  document.body.prepend(sky)
  let wide, high
  const fit = () => {
    const sharp = Math.min(devicePixelRatio || 1, 2)
    wide = innerWidth
    high = innerHeight
    sky.width = wide * sharp
    sky.height = high * sharp
    pen.setTransform(sharp, 0, 0, sharp, 0, 0)
  }
  fit()
  addEventListener('resize', fit)

  // near runs from 0 (far, small, slow) to 1. Confetti starts with a burst, and a few pieces keep falling.
  const count = Math.round(Math.min(150, Math.max(55, wide / 9)))
  const bits = Array.from({ length: count }, (_, i) => {
    const near = Math.random()
    return { near, x: Math.random(), y: party ? Math.random() * 1.3 - .8 : Math.random(), phase: Math.random() * 6.3, color: colors[i % 5], once: party && i % 3 > 0 }
  })
  const screen = document.querySelector('dialog.screen')
  let last = 0
  const fall = time => {
    requestAnimationFrame(fall)
    if (time - last < 30 || (screen && screen.open)) return
    const step = Math.min(time - last, 100) / 1000
    last = time
    pen.clearRect(0, 0, wide, high)
    for (const b of bits) {
      if (b.gone) continue
      b.y += step * (party ? 60 + b.near * 80 : 18 + b.near * 42) / high
      if (b.y > 1.03) {
        if (b.once) { b.gone = true; continue }
        b.y = -.03
        b.x = Math.random()
      }
      const t = time / 1000, x = b.x * wide + Math.sin(t * .6 + b.phase) * (8 + b.near * 18), y = b.y * high
      if (party) {
        const size = 5 + b.near * 6
        pen.save()
        pen.translate(x, y)
        pen.rotate(b.phase + t * (.5 + b.near))
        pen.scale(1, Math.cos(t * 2.4 + b.phase))
        pen.globalAlpha = .55 + b.near * .45
        pen.fillStyle = b.color
        pen.fillRect(-size / 2, -size / 2, size, size)
        pen.restore()
      } else {
        pen.globalAlpha = .3 + b.near * .55
        pen.fillStyle = '#fff'
        pen.beginPath()
        pen.arc(x, y, 1 + b.near * 2, 0, 6.3)
        pen.fill()
      }
    }
  }
  requestAnimationFrame(fall)
})()
