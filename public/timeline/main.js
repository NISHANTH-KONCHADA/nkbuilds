const EMAIL = 'contactnishanthk@gmail.com'
const RUNTIME = 120
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Toast ---------- */
const toastEl = document.getElementById('toast')
let toastTimer = 0
function showToast(message) {
  if (!toastEl) return
  toastEl.textContent = message
  toastEl.classList.add('is-shown')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-shown'), 2000)
}

/* ---------- Theme toggle (dark default) ---------- */
const themeBtn = document.getElementById('theme-toggle')
function syncThemeButton() {
  if (!themeBtn) return
  const light = document.documentElement.classList.contains('light')
  themeBtn.setAttribute('aria-pressed', String(light))
  themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode')
}
function toggleTheme() {
  const light = document.documentElement.classList.toggle('light')
  try {
    localStorage.setItem('nkt-theme', light ? 'light' : 'dark')
  } catch {}
  syncThemeButton()
}
themeBtn?.addEventListener('click', toggleTheme)
syncThemeButton()

/* ---------- Copy email ---------- */
const copyBtn = document.getElementById('copy-email-btn')
const copyLabel = document.getElementById('copy-email-label')
let copyTimer = 0
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL)
  } catch {
    const input = document.createElement('textarea')
    input.value = EMAIL
    input.style.position = 'fixed'
    input.style.opacity = '0'
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    input.remove()
  }
  copyBtn?.classList.add('is-copied')
  if (copyLabel) copyLabel.textContent = 'Copied!'
  showToast('Copied email address')
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copyBtn?.classList.remove('is-copied')
    if (copyLabel) copyLabel.textContent = 'Copy email'
  }, 2000)
}
copyBtn?.addEventListener('click', copyEmail)

/* ---------- A1 audio waveform ---------- */
const wave = document.getElementById('wave')
if (wave) {
  let seed = 7
  for (let i = 0; i < 64; i += 1) {
    seed = (seed * 16807) % 2147483647
    const bar = document.createElement('span')
    bar.style.height = `${18 + (seed % 70)}%`
    wave.append(bar)
  }
}

/* ---------- Timecode bar ---------- */
const tcNow = document.getElementById('tc-now')
const tcPlay = document.querySelector('.tc-bar-play')
function fmt(sec) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
function setProgress(p) {
  const clamped = Math.max(0, Math.min(1, p))
  if (tcPlay) tcPlay.style.left = `${clamped * 100}%`
  if (tcNow) tcNow.textContent = fmt(clamped * RUNTIME)
}
setProgress(0)

/* ---------- Smooth scroll ---------- */
let lenis = null
function scrollToTarget(target) {
  if (!target) return
  if (lenis) {
    lenis.scrollTo(target, { offset: -64 })
  } else {
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]')
  if (!link) return
  const hash = link.getAttribute('href')
  if (!hash || hash === '#') return
  const target = document.querySelector(hash)
  if (!target) return
  event.preventDefault()
  scrollToTarget(target)
})

document.getElementById('back-to-top')?.addEventListener('click', () => {
  if (lenis) lenis.scrollTo(0)
  else window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
})

/* ---------- Wide-viewport dot-grid gutters ---------- */
;(() => {
  const leftLit = document.getElementById('gutter-left-lit')
  const rightLit = document.getElementById('gutter-right-lit')
  if (!leftLit || !rightLit) return
  const mq = window.matchMedia('(min-width: 74rem) and (hover: hover) and (pointer: fine)')
  let boxes = []
  let measured = false
  let frame = 0
  let px = 0
  let py = 0

  const measure = () => {
    boxes = [leftLit, rightLit].map((el) => {
      const r = el.getBoundingClientRect()
      return { el, left: r.left, right: r.right, top: r.top, lit: false }
    })
    measured = true
  }

  const paint = () => {
    frame = 0
    for (const box of boxes) {
      const near = px >= box.left - 120 && px <= box.right + 120
      if (near) {
        box.el.style.setProperty('--gx', `${px - box.left}px`)
        box.el.style.setProperty('--gy', `${py - box.top}px`)
        if (!box.lit) {
          box.el.style.setProperty('--lit', '1')
          box.lit = true
        }
      } else if (box.lit) {
        box.el.style.setProperty('--lit', '0')
        box.lit = false
      }
    }
  }

  const onMove = (e) => {
    if (!measured) measure()
    px = e.clientX
    py = e.clientY
    if (!frame) frame = window.requestAnimationFrame(paint)
  }

  const dim = () => {
    for (const box of boxes) {
      box.el.style.setProperty('--lit', '0')
      box.lit = false
    }
  }

  const onResize = () => {
    measured = false
  }

  const sync = () => {
    if (mq.matches && !reducedMotion) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('resize', onResize, { passive: true })
      document.documentElement.addEventListener('pointerleave', dim)
      window.addEventListener('blur', dim)
    } else {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      document.documentElement.removeEventListener('pointerleave', dim)
      window.removeEventListener('blur', dim)
      dim()
    }
  }

  sync()
  mq.addEventListener('change', sync)
})()

/* ---------- Filter cuts ---------- */
const filterPills = Array.from(document.querySelectorAll('.filter-pill'))
const clipCards = Array.from(document.querySelectorAll('.clip-card'))

filterPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.filter
    filterPills.forEach((p) => {
      const active = p === pill
      p.classList.toggle('is-active', active)
      p.setAttribute('aria-selected', String(active))
    })
    clipCards.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.kind !== filter
    })
    window.ScrollTrigger?.refresh()
  })
})

/* ---------- Hover previews for local video cuts ---------- */
document.querySelectorAll('.clip-link[data-video]').forEach((card) => {
  const video = card.querySelector('.preview')
  if (!video) return
  card.addEventListener('pointerenter', () => {
    if (!video.src) video.src = video.dataset.src
    video.play().catch(() => {})
  })
  card.addEventListener('pointerleave', () => video.pause())
})

/* ---------- Clip player modal ---------- */
const modal = document.getElementById('modal')
const modalVideo = document.getElementById('modal-video')
const modalTitle = document.getElementById('modal-title')

function openModal(card) {
  if (!modal || !modalVideo || !card?.dataset?.video) return
  if (modalTitle) modalTitle.textContent = card.dataset.title || ''
  if (modalVideo.dataset.src !== card.dataset.video) {
    modalVideo.dataset.src = card.dataset.video
    modalVideo.src = card.dataset.video
    modalVideo.load()
  }
  modal.hidden = false
  document.body.style.overflow = 'hidden'
  lenis?.stop()
  modalVideo.play().catch(() => {})
}

function closeModal() {
  if (!modal || !modalVideo) return
  modalVideo.pause()
  modal.hidden = true
  document.body.style.overflow = ''
  lenis?.start()
}

document.addEventListener('click', (event) => {
  if (event.target.closest('.clip-ig')) return
  const footage = event.target.closest('.footage')
  if (footage) {
    const card = footage.closest('.clip-link[data-video]')
    if (card) {
      event.preventDefault()
      openModal(card)
      return
    }
  }
  if (event.target.closest('[data-close]')) closeModal()
})

/* ---------- Left-edge section rail ---------- */
const railItems = Array.from(document.querySelectorAll('.rail-item'))
function updateRailActive(id) {
  const idx = railItems.findIndex((el) => el.dataset.rail === id)
  if (idx === -1) return
  railItems.forEach((el, i) => {
    const dist = Math.abs(i - idx)
    el.classList.toggle('is-active', dist === 0)
    el.dataset.dist = String(dist)
  })
}
updateRailActive('top')

const seen = new Map()
const railObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) seen.set(entry.target.id, entry.boundingClientRect.top)
      else seen.delete(entry.target.id)
    })
    const bandCenter = window.innerHeight * 0.38
    let best = null
    let bestDist = Infinity
    for (const [id, top] of seen) {
      const d = Math.abs(top - bandCenter)
      if (d < bestDist) {
        best = id
        bestDist = d
      }
    }
    if (best) updateRailActive(best)
  },
  { rootMargin: '-22% 0px -48% 0px', threshold: 0 },
)
railItems.forEach((el) => {
  const target = document.getElementById(el.dataset.rail)
  if (target) railObserver.observe(target)
})

window.addEventListener(
  'scroll',
  () => {
    const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
    if (remaining < 8) {
      const last = railItems[railItems.length - 1]
      if (last) updateRailActive(last.dataset.rail)
    }
  },
  { passive: true },
)

/* ---------- Command palette ---------- */
const palette = document.getElementById('palette')
const paletteInput = document.getElementById('palette-input')
const paletteList = document.getElementById('palette-list')
let paletteIndex = 0
let paletteMatches = []

function getCommands() {
  const cuts = Array.from(document.querySelectorAll('.clip-link[data-video]')).map((card) => ({
    group: 'Play cuts',
    label: card.dataset.title || 'Play cut',
    meta: 'Play ▶',
    run: () => openModal(card),
  }))

  const sections = [
    { group: 'Sections', label: 'Top', meta: '#top', target: '#top' },
    { group: 'Sections', label: 'Selected work', meta: '#works', target: '#works' },
    { group: 'Sections', label: 'Services', meta: '#services', target: '#services' },
    { group: 'Sections', label: 'Process', meta: '#process', target: '#process' },
    { group: 'Sections', label: 'About', meta: '#about', target: '#about' },
    { group: 'Sections', label: 'Contact', meta: '#contact', target: '#contact' },
  ]

  const actions = [
    {
      group: 'Actions',
      label: document.documentElement.classList.contains('light') ? 'Switch to dark mode' : 'Switch to light mode',
      meta: 'Theme',
      run: () => {
        toggleTheme()
        showToast(document.documentElement.classList.contains('light') ? 'Light mode' : 'Dark mode')
      },
    },
    { group: 'Actions', label: 'Book a free call', meta: 'Email ↗', href: 'mailto:contactnishanthk@gmail.com?subject=Free%20Discovery%20Call%20%E2%80%94%20Brand%20%26%20Content', external: true },
    { group: 'Actions', label: 'Copy email', meta: 'C', run: copyEmail },
    { group: 'Actions', label: 'Open Frame.io reel', meta: 'External ↗', href: 'https://next.frame.io/share/443f598a-1536-46ca-a455-b9110f78ed36/', external: true },
    { group: 'Actions', label: 'DM @nk.timeline', meta: 'Instagram ↗', href: 'https://instagram.com/nk.timeline', external: true },
    { group: 'Actions', label: 'Visit nkbuilds.live', meta: 'Builds ↗', href: 'https://nkbuilds.live', external: true },
  ]

  return [...cuts, ...sections, ...actions]
}

function runCommand(cmd) {
  palette?.close()
  if (!cmd) return
  if (cmd.run) {
    cmd.run()
  } else if (cmd.target) {
    scrollToTarget(document.querySelector(cmd.target))
  } else if (cmd.href) {
    window.open(cmd.href, '_blank', 'noopener,noreferrer')
  }
}

function renderPalette(query = '') {
  if (!paletteList) return
  const q = query.trim().toLowerCase()
  const cmds = getCommands().filter(
    (c) => !q || c.label.toLowerCase().includes(q) || (c.meta || '').toLowerCase().includes(q) || c.group.toLowerCase().includes(q),
  )
  paletteMatches = cmds
  paletteIndex = 0
  paletteList.innerHTML = ''

  if (!cmds.length) {
    const empty = document.createElement('div')
    empty.className = 'palette-empty'
    empty.textContent = `No matches for "${query}"`
    paletteList.appendChild(empty)
    return
  }

  let currentGroup = ''
  cmds.forEach((cmd, idx) => {
    if (cmd.group !== currentGroup) {
      currentGroup = cmd.group
      const heading = document.createElement('div')
      heading.className = 'palette-group'
      heading.textContent = currentGroup
      paletteList.appendChild(heading)
    }
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `palette-item${idx === 0 ? ' is-selected' : ''}`
    btn.setAttribute('role', 'option')
    btn.setAttribute('aria-selected', String(idx === 0))

    const label = document.createElement('span')
    label.textContent = cmd.label
    const meta = document.createElement('span')
    meta.className = 'palette-item-meta'
    meta.textContent = cmd.meta || ''

    btn.append(label, meta)
    btn.addEventListener('click', () => runCommand(cmd))
    paletteList.appendChild(btn)
  })
}

function highlightPalette(index) {
  const buttons = paletteList?.querySelectorAll('.palette-item')
  if (!buttons?.length) return
  paletteIndex = (index + buttons.length) % buttons.length
  buttons.forEach((b, i) => {
    const selected = i === paletteIndex
    b.classList.toggle('is-selected', selected)
    b.setAttribute('aria-selected', String(selected))
    if (selected) b.scrollIntoView({ block: 'nearest' })
  })
}

function openPalette() {
  if (!palette) return
  renderPalette('')
  if (paletteInput) paletteInput.value = ''
  palette.showModal()
  paletteInput?.focus()
}

document.getElementById('palette-open')?.addEventListener('click', openPalette)
paletteInput?.addEventListener('input', (e) => renderPalette(e.target.value))
palette?.addEventListener('click', (e) => {
  if (e.target === palette) palette.close()
})
paletteInput?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    highlightPalette(paletteIndex + 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlightPalette(paletteIndex - 1)
  } else if (e.key === 'Enter' && paletteMatches[paletteIndex]) {
    e.preventDefault()
    runCommand(paletteMatches[paletteIndex])
  }
})

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && !modal.hidden) {
    closeModal()
    return
  }

  const typing =
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLTextAreaElement ||
    e.target?.isContentEditable

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (palette?.open) palette.close()
    else openPalette()
    return
  }

  if (typing || palette?.open || (modal && !modal.hidden) || e.metaKey || e.ctrlKey || e.altKey) return

  if (e.key.toLowerCase() === 'c') {
    e.preventDefault()
    copyEmail()
  } else if (e.key.toLowerCase() === 'k') {
    e.preventDefault()
    openPalette()
  }
})

/* ---------- Progressive GSAP + Lenis motion ---------- */
if (!reducedMotion && window.gsap && window.ScrollTrigger && window.Lenis) {
  window.gsap.registerPlugin(window.ScrollTrigger)

  lenis = new window.Lenis({ lerp: 0.095 })
  lenis.on('scroll', window.ScrollTrigger.update)
  window.gsap.ticker.add((time) => lenis.raf(time * 1000))
  window.gsap.ticker.lagSmoothing(0)

  window.gsap.from('.hero-row, .hero-title, .hero-lead, .hero .actions, .nle', {
    y: 20,
    opacity: 0,
    duration: 0.65,
    ease: 'power3.out',
    stagger: 0.07,
    clearProps: 'transform,opacity',
  })

  const nlePlay = document.querySelector('.nle-play')
  if (nlePlay) {
    window.gsap.fromTo(
      nlePlay,
      { left: '0%' },
      {
        left: '96%',
        duration: 7,
        ease: 'none',
        repeat: -1,
        repeatDelay: 1.2,
      },
    )
  }

  window.gsap.utils.toArray('.clip-card, .services-grid, .process-stage, .about-stack, .social-grid').forEach((el) => {
    window.gsap.from(el, {
      y: 20,
      opacity: 0,
      duration: 0.56,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })

  const procStage = document.getElementById('process-stage')
  const procPlay = document.querySelector('.proc-play')
  if (procStage && procPlay && window.innerWidth > 700) {
    window.gsap.fromTo(
      procPlay,
      { left: '0%' },
      {
        left: 'calc(100% - 2px)',
        ease: 'none',
        scrollTrigger: {
          trigger: procStage,
          start: 'top 72%',
          end: 'bottom 45%',
          scrub: 0.6,
        },
      },
    )
  }

  window.ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => setProgress(self.progress),
  })

  window.addEventListener('load', () => window.ScrollTrigger.refresh())
} else {
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    setProgress(max > 0 ? window.scrollY / max : 0)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}
