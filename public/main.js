const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GITHUB_USER = 'NISHANTH-KONCHADA'

function rain(canvas) {
  const context = canvas.getContext('2d')
  const GLYPHS = '{}[]()<>/=;:+-*&|!?#$_01'
  const CELL_WIDTH = 16
  const CELL_HEIGHT = 20
  const TRAIL = 11
  const TICK_MS = 90
  const pick = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
  let drops = []
  let rows = 0
  let last = 0
  let visible = true

  const newDrop = (scattered) => ({
    head: scattered ? Math.random() * (rows + TRAIL) : -Math.random() * rows * 0.5,
    speed: 0.15 + Math.random() * 0.4,
    glyphs: Array.from({ length: rows }, pick),
  })

  const draw = () => {
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    drops.forEach((drop, column) => {
      for (let step = 0; step < TRAIL; step++) {
        const row = Math.floor(drop.head) - step
        if (row < 0 || row >= rows) continue
        context.fillStyle = `rgba(255, 255, 255, ${((1 - step / TRAIL) * 0.36).toFixed(2)})`
        context.fillText(drop.glyphs[row], column * CELL_WIDTH, row * CELL_HEIGHT)
      }
    })
  }

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.font = "800 15px 'Doto', monospace"
    context.textBaseline = 'top'
    rows = Math.ceil(canvas.clientHeight / CELL_HEIGHT)
    drops = Array.from({ length: Math.ceil(canvas.clientWidth / CELL_WIDTH) }, () => newDrop(true))
    draw()
  }

  const loop = (time) => {
    requestAnimationFrame(loop)
    if (!visible || time - last < TICK_MS) return
    last = time
    for (const drop of drops) {
      drop.head += drop.speed
      if (drop.head - TRAIL > rows) Object.assign(drop, newDrop(false))
      if (Math.random() < 0.3) drop.glyphs[Math.floor(Math.random() * rows)] = pick()
    }
    draw()
  }

  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas)
  document.fonts.load("800 15px 'Doto'").then(draw)
  if (!still) requestAnimationFrame(loop)
}

function ago(date) {
  const minutes = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.round(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'} ago`
}

async function liveStatus(element) {
  const get = async (path) => {
    const response = await fetch(`https://api.github.com/${path}`)
    if (!response.ok) throw new Error('GitHub did not answer')
    return response.json()
  }
  try {
    const [user, [latest]] = await Promise.all([get(`users/${GITHUB_USER}`), get(`users/${GITHUB_USER}/repos?sort=pushed&per_page=1`)])
    const link = document.createElement('a')
    link.href = latest.html_url
    link.textContent = latest.name
    element.append(`${user.public_repos} public repos on GitHub. Last push: `, link, `, ${ago(new Date(latest.pushed_at))}.`)
    element.hidden = false
  } catch {}
}

function spotlight(card) {
  card.addEventListener('pointermove', (event) => {
    const box = card.getBoundingClientRect()
    card.style.setProperty('--x', `${event.clientX - box.left}px`)
    card.style.setProperty('--y', `${event.clientY - box.top}px`)
  })
}

function reveal(elements) {
  if (still) return
  document.documentElement.classList.add('animated')
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('in')
        observer.unobserve(entry.target)
      }
    },
    { threshold: 0.12 },
  )
  elements.forEach((element, index) => {
    element.style.transitionDelay = `${(index % 3) * 70}ms`
    observer.observe(element)
  })
}

rain(document.querySelector('.rain'))
liveStatus(document.querySelector('.live'))
document.querySelectorAll('.card, .featured').forEach(spotlight)
reveal([...document.querySelectorAll('.featured, .card')])
