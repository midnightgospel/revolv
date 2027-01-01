// Snow and lights through December 30, 2026, a big year, fireworks and confetti December 31 to January 3, 2027, by the visitor's own clock.
// After that this file does nothing. To see another day, add ?day=2027-01-01 to the address.
(() => {
  const asked = /^(\d{4})-(\d\d)-(\d\d)$/.exec(new URLSearchParams(location.search).get('day') || '')
  const now = asked ? new Date(asked[1], asked[2] - 1, asked[3], 12) : new Date()
  const from = (y, m, d) => now >= new Date(y, m - 1, d)
  const party = from(2026, 12, 31)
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
.year{margin:0 0 clamp(28px,5vw,56px);font-weight:300;line-height:1.2;color:var(--text);font-size:clamp(24px,4vw,34px)}
.year b{display:flex;margin-left:-.05em;font-size:min(40vw,38vh,340px);font-weight:300;line-height:.86;letter-spacing:-.03em;perspective:900px}
@media(max-width:760px){.year b{font-size:44vw}}
@media(min-width:961px){.year{margin-bottom:0}}
.year i{font-style:normal;transform-origin:left center;animation:year .7s cubic-bezier(.1,.8,.2,1) backwards}
@keyframes year{from{opacity:0;transform:rotateY(-80deg)}}
@media(prefers-reduced-motion:reduce){.year i{animation:none}}
.sky.calm{position:absolute}
.strand .lights{top:-6px}
.strand + .tiles{margin-top:84px}
.words .greeting{position:relative;width:fit-content}
@media(prefers-reduced-motion:reduce){.lights g{animation:none}}`
  document.head.append(style)

  // December 31 already says the coming year.
  const greeting = document.createElement('p')
  if (party) {
    const year = String(now.getFullYear() + (now.getMonth() === 11))
    greeting.className = 'year'
    greeting.setAttribute('role', 'img')
    greeting.setAttribute('aria-label', 'happy ' + year)
    greeting.innerHTML = 'happy<b>' + [...year].map((n, i) => `<i style="color:${colors[[0, 1, 4, 3][i]]};animation-delay:${i * 90}ms">${n}</i>`).join('') + '</b>'
    document.querySelector('.hero').before(greeting)
  } else {
    greeting.className = 'greeting'
    greeting.textContent = from(2026, 12, 26) ? 'happy holidays' : 'merry christmas'
    document.querySelector('.hero .words').prepend(greeting)
  }

  if (!party) {
    const strand = document.createElement('div')
    strand.className = 'strand'
    document.querySelector('.tiles').before(strand)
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

  if (still && !party) return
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
  if (!still) addEventListener('resize', fit)

  // Fireworks go up behind the year and around the phones, never behind the words below it.
  // They scroll with the page, so y is counted from its top.
  const rig = document.querySelector('.hero .rig'), shells = [], gold = '#FFC14D'
  let next = 600, spot = 0
  const shell = age => {
    const small = wide < 760, spots = small ? [[greeting, .82, .2], [greeting, .2, .5], [rig, .95, .12], [greeting, .55, .75], [rig, .05, .6]] : [[greeting, .84, .5], [greeting, .3, .45], [rig, 1, .3], [greeting, .62, .3], [greeting, .04, .6], [rig, .5, .02]]
    const [home, x, y] = spots[spot % spots.length], box = home.getBoundingClientRect(), n = small ? 36 : 72, color = [gold, ...colors][spot++ % 6]
    const far = small ? 75 + Math.random() * 30 : 150 + Math.random() * 70, shake = () => (Math.random() - .5)
    shells.push({
      x: box.left + box.width * x + shake() * 24, y: box.top + scrollY + box.height * y + shake() * 24, far, color, age,
      stars: Array.from({ length: n }, (_, i) => ({ a: (i + shake() * .5) / n * 12.566, far: far * (i < n / 2 ? 1 : .55) * (.92 + Math.random() * .16), late: Math.random() * .25 }))
    })
  }
  const RISE = .7, BLOOM = 1.9
  const fireworks = step => {
    pen.globalCompositeOperation = 'lighter'
    pen.lineCap = 'round'
    for (const s of shells) {
      s.age += step
      const y = s.y - scrollY
      if (s.age < RISE) {
        const t = s.age / RISE, up = (1 - t) ** 2 * s.far * 2.2
        pen.globalAlpha = .8 * t
        pen.strokeStyle = gold
        pen.lineWidth = 2
        pen.beginPath()
        pen.moveTo(s.x, y + up + 5 + 26 * (1 - t))
        pen.lineTo(s.x, y + up)
        pen.stroke()
        continue
      }
      const t = (s.age - RISE) / BLOOM
      const place = (k, t) => { const out = k.far * (1 - (1 - t) ** 3); return [s.x + Math.cos(k.a) * out, y + Math.sin(k.a) * out + t * t * s.far * .3] }
      for (const k of s.stars) {
        const at = t * (1 + k.late)
        if (at >= 1) continue
        pen.globalAlpha = 1 - at * at
        pen.strokeStyle = at < .12 ? '#fff' : s.color
        pen.lineWidth = 2.6 - at
        pen.beginPath()
        pen.moveTo(...place(k, Math.max(0, at - .2)))
        pen.lineTo(...place(k, at))
        pen.stroke()
      }
    }
    pen.globalAlpha = 1
    pen.globalCompositeOperation = 'source-over'
    for (let i = shells.length; i--;) if (shells[i].age > RISE + BLOOM) shells.splice(i, 1)
  }
  // With reduced motion, two of them hang still behind the year.
  if (still) {
    sky.classList.add('calm')
    const hold = () => { fit(); shells.length = spot = 0; shell(RISE + .75); shell(RISE + .75); const top = scrollY; shells.forEach(s => { s.y += top }); fireworks(0); shells.length = 0 }
    hold()
    let was = innerWidth
    addEventListener('resize', () => { if (innerWidth !== was) { was = innerWidth; hold() } })
    return
  }

  // near runs from 0 (far, small, slow) to 1. Confetti falls once, so the words are clear to read after it.
  const count = Math.round(Math.min(150, Math.max(55, wide / 9)))
  const bits = Array.from({ length: count }, (_, i) => {
    const near = Math.random()
    return { near, x: Math.random(), y: party ? Math.random() * 1.3 - .8 : Math.random(), phase: Math.random() * 6.3, color: colors[i % 5], once: party }
  })
  const screen = document.querySelector('dialog.screen')
  let last = 0, blank = false
  const fall = time => {
    requestAnimationFrame(fall)
    if (time - last < 30 || (screen && screen.open)) return
    const step = Math.min(time - last, 100) / 1000
    last = time
    const near = party && rig.getBoundingClientRect().bottom > high * .2
    // Further down the page, with the last of it gone, there's nothing to draw.
    if (party && !near && !shells.length && bits.every(b => b.gone)) {
      if (!blank) pen.clearRect(0, 0, wide, high)
      blank = true
      return
    }
    blank = false
    pen.clearRect(0, 0, wide, high)
    if (party) {
      if ((next -= step * 1000) < 0 && near) {
        shell(0)
        next = 1000 + Math.random() * 700
      }
      fireworks(step)
    }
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
