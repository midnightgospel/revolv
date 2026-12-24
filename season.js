// Snow and lights through December 31, 2026, confetti January 1 to 3, 2027, by the visitor's own clock.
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
.strand .lights{top:-6px}
.strand + .tiles{margin-top:84px}
@media(prefers-reduced-motion:reduce){.lights g{animation:none}}`
  document.head.append(style)

  const greeting = document.createElement('p')
  greeting.className = 'greeting'
  greeting.textContent = party ? 'happy 2027' : from(2026, 12, 26) ? 'happy holidays' : 'merry christmas'
  document.querySelector('.hero .words').prepend(greeting)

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
