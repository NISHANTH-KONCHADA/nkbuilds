const EMAIL = 'contactnishanthk@gmail.com'

// Hover previews for the three local video cuts (lazy-loaded on pointer enter).
document.querySelectorAll('.work-trigger[data-video]').forEach((trigger) => {
  const video = trigger.querySelector('.work-video')
  if (!video) return
  trigger.addEventListener('pointerenter', () => {
    if (!video.src) video.src = video.dataset.src
    video.play().catch(() => {})
  })
  trigger.addEventListener('pointerleave', () => {
    video.pause()
  })
})

// Native dialog video player.
const player = document.getElementById('player')
const playerVideo = document.getElementById('player-video')
const playerTitle = document.getElementById('player-title')
const playerClose = document.getElementById('player-close')

function openPlayer(src, title) {
  if (!player || !playerVideo || !src) return
  if (playerTitle) playerTitle.textContent = title || ''
  if (playerVideo.dataset.src !== src) {
    playerVideo.dataset.src = src
    playerVideo.src = src
    playerVideo.load()
  }
  player.showModal()
  playerVideo.play().catch(() => {})
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('.work-trigger[data-video]')
  if (trigger) {
    openPlayer(trigger.dataset.video, trigger.dataset.title)
  }
})

playerClose?.addEventListener('click', () => player?.close())
player?.addEventListener('click', (event) => {
  if (event.target === player) player.close()
})
player?.addEventListener('close', () => {
  playerVideo?.pause()
})

// Copy email action.
const copyBtn = document.getElementById('copy-email')
const copyStatus = document.getElementById('copy-status')
let statusTimer = 0

copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(EMAIL)
  } catch {
    const field = document.createElement('textarea')
    field.value = EMAIL
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    document.execCommand('copy')
    field.remove()
  }

  copyBtn.textContent = 'Copied'
  if (copyStatus) copyStatus.textContent = `Copied ${EMAIL}`
  window.clearTimeout(statusTimer)
  statusTimer = window.setTimeout(() => {
    copyBtn.textContent = 'Copy email'
    if (copyStatus) copyStatus.textContent = ''
  }, 2400)
})
