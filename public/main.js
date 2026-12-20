const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GITHUB_USER = 'NISHANTH-KONCHADA'
const REVEAL_MS = 700
const SOUND_KEY = 'nk-sound'
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const SOUNDS = ['tap', 'toggle', 'success', 'error']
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

const find = (selector) => document.querySelector(selector)
const when = (selector, task) => find(selector) && task(find(selector))

document.addEventListener('pointerdown', (event) => {
  if (event.target.closest('a, button') && !event.target.closest('.sound')) feedback.tap()
})
when('.live', liveStatus)
when('.visitor', countVisit)
when('#guestbook', guestbook)
when('.sound', soundToggle)
reveal([...document.querySelectorAll('.featured, .build, .log > li, .billu, .uses > div')])
