const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const GITHUB_USER = 'NISHANTH-KONCHADA'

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
    const [latest] = await get(`users/${GITHUB_USER}/repos?sort=pushed&per_page=1`)
    const link = document.createElement('a')
    link.href = latest.html_url
    link.textContent = latest.name
    element.append('Last push: ', link, `, ${ago(new Date(latest.pushed_at))}.`)
    element.hidden = false
  } catch {}
}

liveStatus(document.querySelector('.live'))

let lenis = null

function scrollToTarget(target) {
  if (lenis) {
    lenis.scrollTo(target, { offset: -20 })
  } else {
    target.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
  }
}

if (!still) {
  gsap.registerPlugin(ScrollTrigger)

  lenis = new Lenis({ lerp: 0.09 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    const target = document.querySelector(link.getAttribute('href'))
    if (!target) return
    event.preventDefault()
    scrollToTarget(target)
  })

  const intro = document.querySelector('.intro')
  gsap.from(intro.querySelectorAll('.kicker, h1, .lead'), {
    y: 26,
    opacity: 0,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.08,
    delay: 0.05,
  })

  gsap.utils.toArray('.featured, .section-title').forEach((el) => {
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    })
  })

  const builds = gsap.utils.toArray('.build')
  if (builds.length) {
    gsap.from(builds, {
      y: 22,
      opacity: 0,
      duration: 0.55,
      ease: 'power2.out',
      stagger: 0.05,
      scrollTrigger: { trigger: '.builds', start: 'top 85%' },
    })
  }

  window.addEventListener('load', () => ScrollTrigger.refresh())
}
