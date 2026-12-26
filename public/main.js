const GITHUB_USER = 'NISHANTH-KONCHADA'
const SITE_URL = 'https://nkbuilds.live'
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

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

/* ---------- Theme toggle ---------- */
const themeBtn = document.getElementById('theme-toggle')
function syncThemeButton() {
  if (!themeBtn) return
  const dark = document.documentElement.classList.contains('dark')
  themeBtn.setAttribute('aria-pressed', String(dark))
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode')
}
function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark')
  try {
    localStorage.setItem('nk-theme', dark ? 'dark' : 'light')
  } catch {}
  syncThemeButton()
}
themeBtn?.addEventListener('click', toggleTheme)
syncThemeButton()

/* ---------- About greeting ---------- */
const greetingEl = document.getElementById('about-greeting')
if (greetingEl) {
  greetingEl.textContent = 'Hello there!'
}

/* ---------- Copy site URL ---------- */
const copyBtn = document.getElementById('copy-site-btn')
const copyLabel = document.getElementById('copy-site-label')
let copyTimer = 0
async function copySiteUrl() {
  try {
    await navigator.clipboard.writeText(SITE_URL)
  } catch {
    const input = document.createElement('textarea')
    input.value = SITE_URL
    input.style.position = 'fixed'
    input.style.opacity = '0'
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    input.remove()
  }
  copyBtn?.classList.add('is-copied')
  if (copyLabel) copyLabel.textContent = 'Copied!'
  showToast('Copied nkbuilds.live')
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copyBtn?.classList.remove('is-copied')
    if (copyLabel) copyLabel.textContent = 'Share this page'
  }, 2000)
}
copyBtn?.addEventListener('click', copySiteUrl)

/* ---------- Smooth scrolling ---------- */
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
  if (lenis) {
    lenis.scrollTo(0)
  } else {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }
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

/* ---------- Project Explorer: Folders & Filter ---------- */
const folderGroups = Array.from(document.querySelectorAll('.folder-group'))
const filterPills = Array.from(document.querySelectorAll('.filter-pill'))

folderGroups.forEach((group) => {
  const btn = group.querySelector('.folder-toggle')
  const panel = group.querySelector('.folder-panel')
  if (!btn || !panel) return
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true'
    btn.setAttribute('aria-expanded', String(!open))
    panel.dataset.open = String(!open)
    if (open) {
      panel.setAttribute('inert', '')
    } else {
      panel.removeAttribute('inert')
    }
    window.setTimeout(() => window.ScrollTrigger?.refresh(), 260)
  })
})

filterPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.filter
    filterPills.forEach((p) => {
      const active = p === pill
      p.classList.toggle('is-active', active)
      p.setAttribute('aria-selected', String(active))
    })
    folderGroups.forEach((group) => {
      const show = filter === 'all' || group.dataset.group === filter
      group.hidden = !show
      if (show) {
        const btn = group.querySelector('.folder-toggle')
        const panel = group.querySelector('.folder-panel')
        btn?.setAttribute('aria-expanded', 'true')
        if (panel) {
          panel.dataset.open = 'true'
          panel.removeAttribute('inert')
        }
      }
    })
    window.ScrollTrigger?.refresh()
  })
})

/* ---------- Floating paper preview card ---------- */
;(() => {
  const floatEl = document.getElementById('preview-float')
  const mediaEl = document.getElementById('preview-media')
  const imgEl = document.getElementById('preview-img')
  const hostEl = document.getElementById('preview-host')
  const langEl = document.getElementById('preview-lang')
  const titleEl = document.getElementById('preview-title')
  const subEl = document.getElementById('preview-sub')
  const explorer = document.getElementById('explorer')
  if (!floatEl || !explorer || reducedMotion) return

  const PREVIEW_W = 280
  const PREVIEW_H = 220
  const spring = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, init: false, raf: 0, last: 0 }
  let activeLink = null
  let hideTimer = 0

  const computeTarget = (cx, cy) => {
    const flip = cx > window.innerWidth - PREVIEW_W - 40
    return {
      x: cx + (flip ? -(PREVIEW_W + 22) : 22),
      y: Math.max(16, Math.min(cy - PREVIEW_H / 2, window.innerHeight - PREVIEW_H - 20)),
    }
  }

  const tick = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - spring.last) / 1000))
    spring.last = now
    const ax = (-260 * (spring.x - spring.tx) - 26 * spring.vx) / 0.6
    const ay = (-260 * (spring.y - spring.ty) - 26 * spring.vy) / 0.6
    spring.vx += ax * dt
    spring.vy += ay * dt
    spring.x += spring.vx * dt
    spring.y += spring.vy * dt
    floatEl.style.transform = `translate3d(${spring.x.toFixed(1)}px, ${spring.y.toFixed(1)}px, 0)`
    const settled =
      Math.abs(spring.x - spring.tx) < 0.3 &&
      Math.abs(spring.y - spring.ty) < 0.3 &&
      Math.abs(spring.vx) < 0.5 &&
      Math.abs(spring.vy) < 0.5
    if (settled) {
      spring.x = spring.tx
      spring.y = spring.ty
      spring.vx = 0
      spring.vy = 0
      floatEl.style.transform = `translate3d(${spring.x.toFixed(1)}px, ${spring.y.toFixed(1)}px, 0)`
      spring.raf = 0
    } else {
      spring.raf = window.requestAnimationFrame(tick)
    }
  }

  const moveTo = (tx, ty, snap = false) => {
    spring.tx = tx
    spring.ty = ty
    if (snap || !spring.init) {
      spring.x = tx
      spring.y = ty
      spring.vx = 0
      spring.vy = 0
      spring.init = true
      floatEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`
      return
    }
    if (!spring.raf) {
      spring.last = performance.now()
      spring.raf = window.requestAnimationFrame(tick)
    }
  }

  const showPreview = (link, event) => {
    if (!finePointer.matches) return
    window.clearTimeout(hideTimer)
    const wasHidden = !activeLink
    activeLink = link

    const img = link.dataset.previewImg
    if (img) {
      imgEl.src = img
      mediaEl.classList.add('has-image')
    } else {
      mediaEl.classList.remove('has-image')
      imgEl.removeAttribute('src')
    }
    hostEl.textContent = link.dataset.previewHost || ''
    langEl.textContent = link.dataset.previewLang || ''
    titleEl.textContent = link.dataset.previewTitle || ''
    subEl.textContent = link.dataset.previewSub || ''

    const target = computeTarget(event.clientX, event.clientY)
    floatEl.classList.add('is-mounted')
    moveTo(target.x, target.y, wasHidden)
    window.requestAnimationFrame(() => floatEl.classList.add('is-visible'))
  }

  const hidePreview = () => {
    activeLink = null
    floatEl.classList.remove('is-visible')
    window.clearTimeout(hideTimer)
    hideTimer = window.setTimeout(() => {
      floatEl.classList.remove('is-mounted')
      spring.init = false
    }, 180)
  }

  explorer.querySelectorAll('.build-main').forEach((link) => {
    link.addEventListener('pointerenter', (e) => showPreview(link, e))
    link.addEventListener('pointerleave', hidePreview)
  })
  explorer.addEventListener('pointermove', (e) => {
    if (!activeLink) return
    const target = computeTarget(e.clientX, e.clientY)
    moveTo(target.x, target.y)
  })
  explorer.addEventListener('pointerleave', hidePreview)
  window.addEventListener('scroll', hidePreview, { passive: true })
})()

/* ---------- Left-edge section rail ---------- */
const railItems = Array.from(document.querySelectorAll('.rail-item'))
function updateRailActive(id) {
  const visible = railItems.filter((el) => !el.hidden)
  const idx = visible.findIndex((el) => el.dataset.rail === id)
  if (idx === -1) return
  visible.forEach((el, i) => {
    const dist = Math.abs(i - idx)
    el.classList.toggle('is-active', dist === 0)
    el.dataset.dist = String(dist)
  })
}
updateRailActive('top')

function setupRailObserver() {
  const visibleIds = railItems.filter((el) => !el.hidden).map((el) => el.dataset.rail)
  const seen = new Map()
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          seen.set(entry.target.id, entry.boundingClientRect.top)
        } else {
          seen.delete(entry.target.id)
        }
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
  visibleIds.forEach((id) => {
    const el = document.getElementById(id)
    if (el) observer.observe(el)
  })
  return observer
}
let railObserver = setupRailObserver()

window.addEventListener(
  'scroll',
  () => {
    const remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
    if (remaining < 8) {
      const visible = railItems.filter((el) => !el.hidden)
      const last = visible[visible.length - 1]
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
  const builds = [
    { group: 'Builds', label: 'Atelier', meta: 'Open ↗', href: 'https://atelier.nkbuilds.live', external: true },
    ...Array.from(document.querySelectorAll('.build-main')).map((link) => ({
      group: 'Builds',
      label: link.dataset.previewTitle || link.textContent.trim(),
      meta: `${link.dataset.previewLang || 'Live'} ↗`,
      href: link.href,
      external: true,
    })),
  ]

  const games = [
    { group: 'Games', label: 'ATS Boss Fight', meta: 'Play ↗', href: 'https://nishanth-konchada.github.io/ats-boss-fight/', external: true },
  ]

  const sections = [
    { group: 'Sections', label: 'Top', meta: '#top', target: '#top' },
    { group: 'Sections', label: 'Latest build', meta: '#featured', target: '#featured' },
    { group: 'Sections', label: 'More builds', meta: '#builds', target: '#builds' },
    { group: 'Sections', label: 'Games', meta: '#games', target: '#games' },
    { group: 'Sections', label: 'Around the web', meta: '#links', target: '#links' },
    ...(!document.getElementById('activity')?.hidden
      ? [{ group: 'Sections', label: 'Recent activity', meta: '#activity', target: '#activity' }]
      : []),
    { group: 'Sections', label: 'About', meta: '#about', target: '#about' },
  ]

  const actions = [
    {
      group: 'Actions',
      label: document.documentElement.classList.contains('dark') ? 'Switch to light mode' : 'Switch to dark mode',
      meta: 'Theme',
      run: () => {
        toggleTheme()
        showToast(document.documentElement.classList.contains('dark') ? 'Dark mode' : 'Light mode')
      },
    },
    { group: 'Actions', label: 'Copy nkbuilds.live', meta: 'C', run: copySiteUrl },
    { group: 'Actions', label: 'Open Portfolio', meta: 'nishanthkonchada.dev', href: 'https://nishanthkonchada.dev', external: true },
    { group: 'Actions', label: 'Open GitHub', meta: '@NISHANTH-KONCHADA', href: `https://github.com/${GITHUB_USER}`, external: true },
  ]

  return [...builds, ...games, ...sections, ...actions]
}

function runCommand(cmd) {
  palette?.close()
  if (!cmd) return
  if (cmd.run) {
    cmd.run()
  } else if (cmd.target) {
    scrollToTarget(document.querySelector(cmd.target))
  } else if (cmd.href) {
    if (cmd.external) {
      window.open(cmd.href, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = cmd.href
    }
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

  if (typing || palette?.open || e.metaKey || e.ctrlKey || e.altKey) return

  if (e.key.toLowerCase() === 'c') {
    e.preventDefault()
    copySiteUrl()
  } else if (e.key.toLowerCase() === 'k') {
    e.preventDefault()
    openPalette()
  }
})

/* ---------- Live GitHub status & activity ---------- */
function ago(date) {
  const minutes = Math.max(1, Math.round((Date.now() - date.getTime()) / 60000))
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.round(days / 30)
  return `${months}mo ago`
}

function formatDay(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function computeStreaks(days) {
  let longest = 0
  let run = 0
  for (const day of days) {
    if (day.count > 0) {
      run += 1
      if (run > longest) longest = run
    } else {
      run = 0
    }
  }
  let current = 0
  let idx = days.length - 1
  if (idx >= 0 && days[idx].count === 0) idx -= 1
  while (idx >= 0 && days[idx].count > 0) {
    current += 1
    idx -= 1
  }
  return { current, longest }
}

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function loadGitHub() {
  const [contribRes, profileRes, reposRes] = await Promise.allSettled([
    fetchJson(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`),
    fetchJson(`https://api.github.com/users/${GITHUB_USER}`),
    fetchJson(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=4`),
  ])

  const contrib = contribRes.status === 'fulfilled' ? contribRes.value : null
  const profile = profileRes.status === 'fulfilled' ? profileRes.value : null
  const repos = reposRes.status === 'fulfilled' && Array.isArray(reposRes.value) ? reposRes.value : null

  if (!contrib && !profile && !repos) return

  // Header repo count pill
  const pill = document.getElementById('gh-repo-pill')
  if (pill && profile && typeof profile.public_repos === 'number') {
    pill.textContent = String(profile.public_repos)
    pill.hidden = false
  }

  // Latest push line in hero
  const latest = repos?.[0] ?? null
  const livePush = document.getElementById('live-push')
  if (latest && livePush) {
    const a = document.createElement('a')
    a.href = latest.html_url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = latest.name
    livePush.append('Last push: ', a, ` · ${ago(new Date(latest.pushed_at))}`)
    livePush.hidden = false
  }

  // Reveal Activity section
  const section = document.getElementById('activity')
  const statsEl = document.getElementById('activity-stats')
  const heatmapEl = document.getElementById('heatmap')
  const heatmapWrap = heatmapEl?.closest('.heatmap-wrap')
  const captionEl = document.getElementById('heatmap-caption')
  const pushesEl = document.getElementById('recent-pushes')
  if (!section || !statsEl || !heatmapEl || !pushesEl) return

  const days = Array.isArray(contrib?.contributions) ? contrib.contributions : []
  const totalLastYear =
    typeof contrib?.total?.lastYear === 'number'
      ? contrib.total.lastYear
      : days.reduce((sum, d) => sum + (d.count || 0), 0)
  const { current: currentStreak, longest: longestStreak } = computeStreaks(days)

  const addStat = (value, label) => {
    const wrap = document.createElement('div')
    wrap.className = 'stat'
    const v = document.createElement('span')
    v.className = 'stat-value'
    v.textContent = String(value)
    const l = document.createElement('span')
    l.className = 'stat-label'
    l.textContent = label
    wrap.append(v, l)
    statsEl.appendChild(wrap)
  }

  statsEl.innerHTML = ''
  if (days.length > 0) addStat(totalLastYear.toLocaleString(), 'contributions')
  if (profile && typeof profile.public_repos === 'number') addStat(profile.public_repos, 'public repos')
  if (profile && typeof profile.followers === 'number') addStat(profile.followers, 'followers')
  if (currentStreak >= 2) {
    addStat(`${currentStreak}d`, 'streak')
  } else if (longestStreak > 0) {
    addStat(`${longestStreak}d`, 'best streak')
  }

  // Build exact GitHub 53-week (Sunday–Saturday) contribution heatmap
  if (days.length > 0) {
    heatmapEl.innerHTML = ''
    const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
    for (let p = 0; p < firstDow; p += 1) {
      const pad = document.createElement('span')
      pad.className = 'hm-pad'
      pad.setAttribute('aria-hidden', 'true')
      heatmapEl.appendChild(pad)
    }

    days.forEach((day) => {
      const cell = document.createElement('span')
      cell.className = 'hm-cell'
      cell.dataset.l = String(Math.max(0, Math.min(4, day.level ?? 0)))
      const noun = day.count === 1 ? 'contribution' : 'contributions'
      cell.title = `${day.count} ${noun} on ${formatDay(day.date)}`
      heatmapEl.appendChild(cell)
    })

    if (captionEl) {
      captionEl.textContent = `${totalLastYear.toLocaleString()} contributions in the last year · @${GITHUB_USER}`
    }
    heatmapEl.setAttribute(
      'aria-label',
      `${totalLastYear.toLocaleString()} GitHub contributions in the last year for ${GITHUB_USER}`,
    )
    if (heatmapWrap) heatmapWrap.hidden = false
    window.requestAnimationFrame(() => {
      heatmapEl.scrollLeft = heatmapEl.scrollWidth
    })
  } else if (heatmapWrap) {
    heatmapWrap.hidden = true
  }

  pushesEl.innerHTML = ''
  if (repos) {
    repos.forEach((repo) => {
      const chip = document.createElement('a')
      chip.className = 'push-chip'
      chip.href = repo.html_url
      chip.target = '_blank'
      chip.rel = 'noopener noreferrer'
      const name = document.createElement('span')
      name.textContent = repo.name
      const t = document.createElement('time')
      t.textContent = ago(new Date(repo.pushed_at))
      chip.append(name, t)
      pushesEl.appendChild(chip)
    })
  }

  section.hidden = false
  const railItem = railItems.find((el) => el.dataset.rail === 'activity')
  if (railItem) railItem.hidden = false
  railObserver.disconnect()
  railObserver = setupRailObserver()
  window.ScrollTrigger?.refresh()
}
loadGitHub()

/* ---------- Progressive GSAP + Lenis motion ---------- */
if (!reducedMotion && window.gsap && window.ScrollTrigger && window.Lenis) {
  window.gsap.registerPlugin(window.ScrollTrigger)

  lenis = new window.Lenis({ lerp: 0.095 })
  lenis.on('scroll', window.ScrollTrigger.update)
  window.gsap.ticker.add((time) => lenis.raf(time * 1000))
  window.gsap.ticker.lagSmoothing(0)

  window.gsap.from('.hero-row, .hero-title, .hero-lead', {
    y: 18,
    opacity: 0,
    duration: 0.62,
    ease: 'power3.out',
    stagger: 0.07,
    clearProps: 'transform,opacity',
  })

  window.gsap.utils.toArray('.featured-card, .folder-group, .game-card, .social-grid, .about-list').forEach((el) => {
    window.gsap.from(el, {
      y: 20,
      opacity: 0,
      duration: 0.58,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })

  window.addEventListener('load', () => window.ScrollTrigger.refresh())
}
