const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GITHUB_USER = 'NISHANTH-KONCHADA'
const REVEAL_MS = 700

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
    element.style.transitionDelay = `${(index % 3) * 70}ms`
    observer.observe(element)
  })
}

liveStatus(document.querySelector('.live'))
reveal([...document.querySelectorAll('.featured, .card')])
