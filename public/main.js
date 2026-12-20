const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GITHUB_USER = 'NISHANTH-KONCHADA'
const REVEAL_MS = 700
const SOUND_KEY = 'nk-sound'
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const SOUNDS = ['tap', 'toggle', 'success', 'error', 'meow']
const VOLUME = 0.22

const feedback = {
  on: localStorage.getItem(SOUND_KEY) !== 'off',
  audio: null,
  files: Object.fromEntries(SOUNDS.map((name) => [name, fetch(`/sounds/${name}.mp3`).then((response) => response.arrayBuffer())])),
  buffers: {},

  async play(name, pattern) {
    if (!this.on) return
    navigator.vibrate?.(pattern)
    try {
      this.audio ??= new AudioContext()
      this.buffers[name] ??= this.audio.decodeAudioData(await this.files[name])
      const source = this.audio.createBufferSource()
      const gain = this.audio.createGain()
      source.buffer = await this.buffers[name]
      gain.gain.value = VOLUME
      source.connect(gain).connect(this.audio.destination)
      source.start()
    } catch {}
  },

  tap() {
    void this.play('tap', 8)
  },
  toggle() {
    void this.play('toggle', 12)
  },
  success() {
    void this.play('success', [10, 50, 16])
  },
  error() {
    void this.play('error', 28)
  },
  meow() {
    void this.play('meow', [20, 40, 20])
  },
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
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=1`)
    if (!response.ok) return
    const [latest] = await response.json()
    const link = document.createElement('a')
    link.href = latest.html_url
    link.textContent = latest.name
    element.append('Last push: ', link, `, ${ago(new Date(latest.pushed_at))}.`)
    element.hidden = false
  } catch {}
}

function reveal(elements) {
  if (still) return
  document.documentElement.classList.add('animated')
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.classList.add('in')
        observer.unobserve(target)
        window.setTimeout(() => (target.style.transitionDelay = ''), REVEAL_MS)
      }
    },
    { threshold: 0.12 },
  )
  elements.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index, 4) * 50}ms`
    observer.observe(element)
  })
}

async function countVisit(element) {
  try {
    const response = await fetch('/api/visit', { method: 'POST' })
    if (!response.ok) return
    const { number } = await response.json()
    element.textContent = `You are visitor #${number.toLocaleString('en')}.`
    element.hidden = false
  } catch {}
}

function entryRow({ name, message, at }) {
  const row = document.createElement('li')
  const who = document.createElement('strong')
  const said = document.createElement('span')
  const when = document.createElement('time')
  who.textContent = name
  said.textContent = message
  when.dateTime = at
  when.textContent = day.format(new Date(at))
  row.append(who, said, when)
  return row
}

async function guestbook(section) {
  const form = section.querySelector('form')
  const note = section.querySelector('.sign-note')
  const list = section.querySelector('.entries')
  const button = form.querySelector('button')
  const say = (text, bad = false) => {
    note.textContent = text
    note.classList.toggle('bad', bad)
  }

  fetch('/api/guestbook')
    .then((response) => (response.ok ? response.json() : []))
    .then((entries) => {
      list.replaceChildren(...entries.map(entryRow))
      if (entries.length === 0) say('No one has signed yet. Be the first.')
    })
    .catch(() => say('The guestbook could not be loaded.', true))

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(form))
    if (!String(fields.message).trim()) {
      feedback.error()
      return say('Write a message first.', true)
    }
    button.disabled = true
    try {
      const response = await fetch('/api/guestbook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.error)
      list.prepend(entryRow(body))
      form.elements.message.value = ''
      say('Signed. Thanks for stopping by.')
      feedback.success()
    } catch (error) {
      say(error.message || 'That did not go through. Try again.', true)
      feedback.error()
    } finally {
      button.disabled = false
    }
  })
}

function soundToggle(button) {
  const show = () => {
    button.textContent = feedback.on ? 'Sound on' : 'Sound off'
    button.setAttribute('aria-pressed', String(feedback.on))
  }
  button.addEventListener('click', () => {
    feedback.on = !feedback.on
    localStorage.setItem(SOUND_KEY, feedback.on ? 'on' : 'off')
    show()
    feedback.toggle()
  })
  show()
  button.hidden = false
}

function billu(cat) {
  const MAX_LOOK = 2.6
  const MEOW_MS = 700
  if (!still) {
    window.addEventListener('pointermove', (event) => {
      const box = cat.getBoundingClientRect()
      const x = event.clientX - (box.left + box.width / 2)
      const y = event.clientY - (box.top + box.height / 2)
      const reach = Math.min(1, Math.hypot(x, y) / 220)
      const angle = Math.atan2(y, x)
      cat.style.setProperty('--look-x', `${(Math.cos(angle) * reach * MAX_LOOK).toFixed(2)}px`)
      cat.style.setProperty('--look-y', `${(Math.sin(angle) * reach * MAX_LOOK).toFixed(2)}px`)
    })
  }
  const meow = () => {
    feedback.meow()
    cat.classList.add('meow')
    window.setTimeout(() => cat.classList.remove('meow'), MEOW_MS)
  }
  cat.addEventListener('click', meow)
  cat.addEventListener('keydown', (event) => (event.key === 'Enter' || event.key === ' ') && (event.preventDefault(), meow()))
}

async function paletteItems() {
  let page = document
  if (!page.querySelector('.build-name')) {
    try {
      page = new DOMParser().parseFromString(await (await fetch('/')).text(), 'text/html')
    } catch {}
  }
  const builds = [...page.querySelectorAll('.build-name')].map((link) => ({ label: link.textContent, kind: 'Build', href: link.href }))
  return [
    { label: 'Atelier', kind: 'Build', href: 'https://atelier.nkbuilds.live' },
    ...builds,
    { label: 'Build log', kind: 'Section', href: '/#log' },
    { label: 'Billu corner', kind: 'Section', href: '/#billu' },
    { label: 'Guestbook', kind: 'Section', href: '/#guestbook' },
    { label: 'Uses', kind: 'Page', href: '/uses' },
    { label: 'Portfolio', kind: 'Link', href: 'https://nishanthkonchada.dev' },
    { label: 'GitHub', kind: 'Link', href: `https://github.com/${GITHUB_USER}` },
    { label: 'Surprise me', kind: 'Random build', href: () => [{ href: 'https://atelier.nkbuilds.live' }, ...builds][Math.floor(Math.random() * (builds.length + 1))].href },
  ]
}

function palette(nav) {
  const dialog = document.createElement('dialog')
  const input = document.createElement('input')
  const list = document.createElement('ul')
  const empty = document.createElement('p')
  const opener = document.createElement('button')
  let items = []
  let shown = []
  let active = 0

  dialog.className = 'palette'
  input.placeholder = 'Jump to a build or section'
  input.setAttribute('aria-label', 'Jump to a build or section')
  list.setAttribute('role', 'listbox')
  empty.textContent = 'Nothing matches that.'
  opener.type = 'button'
  opener.className = 'jump'
  opener.innerHTML = 'Jump<kbd>/</kbd>'
  dialog.append(input, list, empty)
  document.body.append(dialog)
  nav.append(opener)

  const go = (item) => {
    dialog.close()
    feedback.success()
    window.location.href = typeof item.href === 'function' ? item.href() : item.href
  }
  const draw = () => {
    const words = input.value.trim().toLowerCase()
    shown = items.filter((item) => `${item.label} ${item.kind}`.toLowerCase().includes(words))
    active = Math.min(active, Math.max(0, shown.length - 1))
    empty.hidden = shown.length > 0
    list.replaceChildren(
      ...shown.map((item, index) => {
        const row = document.createElement('li')
        const kind = document.createElement('span')
        row.setAttribute('role', 'option')
        row.setAttribute('aria-selected', String(index === active))
        row.textContent = item.label
        kind.textContent = item.kind
        row.append(kind)
        row.addEventListener('click', () => go(item))
        return row
      }),
    )
    list.children[active]?.scrollIntoView({ block: 'nearest' })
  }
  const open = async () => {
    if (dialog.open) return
    if (items.length === 0) items = await paletteItems()
    input.value = ''
    active = 0
    draw()
    dialog.showModal()
  }

  opener.addEventListener('click', open)
  input.addEventListener('input', () => {
    active = 0
    draw()
  })
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      active = (active + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % Math.max(1, shown.length)
      draw()
    }
    if (event.key === 'Enter' && shown[active]) go(shown[active])
  })
  dialog.addEventListener('click', (event) => event.target === dialog && dialog.close())
  window.addEventListener('keydown', (event) => {
    const typing = event.target.closest?.('input, textarea')
    if ((event.key === '/' && !typing) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) {
      event.preventDefault()
      void open()
    }
  })
}

const find = (selector) => document.querySelector(selector)
const when = (selector, task) => find(selector) && task(find(selector))

document.addEventListener('pointerdown', (event) => {
  if (event.target.closest('a, button, .palette li') && !event.target.closest('.sound')) feedback.tap()
})
when('.live', liveStatus)
when('.visitor', countVisit)
when('#guestbook', guestbook)
when('.sound', soundToggle)
when('.cat', billu)
when('.top nav', palette)
reveal([...document.querySelectorAll('.featured, .build, .log > li, .billu, .uses > div')])
