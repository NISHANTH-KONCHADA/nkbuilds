const MAX_BODY_BYTES = 2000
const MAX_MESSAGE = 140
const MIN_MESSAGE = 2
const MAX_NAME = 30
const SHOWN = 50
const PER_DAY = 3
const SECONDS_BETWEEN = 30
const FLOOD_PER_HOUR = 120
const KEEP_IP_HASH_MS = 2 * 86_400_000
const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
const VISITOR_COOKIE = 'nk_visitor'
const COOKIE_SECONDS = 365 * 86_400
const LINK = /https?:|www\.|[\w-]+\.(com|net|org|io|ru|cn|xyz|top|info|biz|co|me|app|dev|live|shop|site|online|ly|gg|tk)\b/i
const MARKUP = /<[^>]*>|\[url|\[link/i
const REPEATED = /(.)\1{7,}/u
const LETTER = /\p{L}/u
const BLOCKED = [
  'viagra', 'cialis', 'casino', 'betting', 'jackpot', 'crypto', 'bitcoin', 'forex', 'loan', 'seo', 'backlink', 'telegram', 'whatsapp', 'onlyfans',
  'porn', 'sex', 'nude', 'escort', 'fuck', 'shit', 'bitch', 'cunt', 'dick', 'asshole', 'bastard', 'slut', 'whore', 'nigger', 'nigga', 'faggot', 'retard',
  'madarchod', 'bhenchod', 'chutiya', 'bhosdi', 'gandu', 'randi',
]

class Refusal extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } })

const clean = (value, limit) =>
  (typeof value === 'string' ? value : '')
    .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit + 1)

const plain = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')

export function problemWith(name, message) {
  if (message.length < MIN_MESSAGE) return 'Write a message first.'
  if (message.length > MAX_MESSAGE) return `Keep it to one line of ${MAX_MESSAGE} characters.`
  if (name.length > MAX_NAME) return `Keep your name under ${MAX_NAME} characters.`
  const both = `${name} ${message}`
  if (LINK.test(both) || MARKUP.test(both)) return 'Links are not allowed here.'
  if (!LETTER.test(message) || REPEATED.test(both)) return 'That does not look like a message.'
  const words = plain(both).split(' ')
  if (BLOCKED.some((word) => words.includes(word))) return 'That message cannot be posted here.'
  return null
}

async function hashOf(env, ip) {
  let salt = (await env.DB.prepare("SELECT value FROM meta WHERE key = 'salt'").first())?.value
  if (!salt) {
    await env.DB.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('salt', ?)").bind(crypto.randomUUID()).run()
    salt = (await env.DB.prepare("SELECT value FROM meta WHERE key = 'salt'").first()).value
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${ip}`))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function listEntries(env) {
  const { results } = await env.DB.prepare('SELECT name, message, created_at AS at FROM guestbook ORDER BY id DESC LIMIT ?').bind(SHOWN).all()
  return results
}

async function sign(request, env) {
  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) throw new Refusal(413, 'That is too long.')
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    throw new Refusal(400, 'That could not be read.')
  }
  if (!body || typeof body !== 'object') throw new Refusal(400, 'That could not be read.')
  const name = clean(body.name, MAX_NAME) || 'Anonymous'
  const message = clean(body.message, MAX_MESSAGE)
  if (clean(body.website, 1) !== '') return { name, message, at: new Date().toISOString() }
  const problem = problemWith(name, message)
  if (problem) throw new Refusal(422, problem)

  const now = Date.now()
  const iso = (ms) => new Date(ms).toISOString()
  const hash = await hashOf(env, request.headers.get('cf-connecting-ip') ?? 'local')
  const [mine, flood, same] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS count, MAX(created_at) AS latest FROM guestbook WHERE ip_hash = ? AND created_at > ?').bind(hash, iso(now - DAY_MS)),
    env.DB.prepare('SELECT COUNT(*) AS count FROM guestbook WHERE created_at > ?').bind(iso(now - HOUR_MS)),
    env.DB.prepare('SELECT COUNT(*) AS count FROM (SELECT message FROM guestbook ORDER BY id DESC LIMIT ?) WHERE lower(message) = lower(?)').bind(SHOWN, message),
  ])
  if (flood.results[0].count >= FLOOD_PER_HOUR) throw new Refusal(503, 'The guestbook is busy. Try again later.')
  if (mine.results[0].latest && now - Date.parse(mine.results[0].latest) < SECONDS_BETWEEN * 1000) throw new Refusal(429, 'Give it a moment before posting again.')
  if (mine.results[0].count >= PER_DAY) throw new Refusal(429, `That is ${PER_DAY} messages today. Come back tomorrow.`)
  if (same.results[0].count > 0) throw new Refusal(409, 'Someone already wrote exactly that.')

  const at = iso(now)
  await env.DB.batch([
    env.DB.prepare('INSERT INTO guestbook (name, message, created_at, ip_hash) VALUES (?, ?, ?, ?)').bind(name, message, at, hash),
    env.DB.prepare("UPDATE guestbook SET ip_hash = '' WHERE ip_hash != '' AND created_at < ?").bind(iso(now - KEEP_IP_HASH_MS)),
  ])
  return { name, message, at }
}

async function visit(request, env, url) {
  const total = async () => (await env.DB.prepare("SELECT value FROM counters WHERE name = 'visitors'").first())?.value ?? 0
  const known = Number(/(?:^|;\s*)nk_visitor=(\d{1,12})(?:;|$)/.exec(request.headers.get('cookie') ?? '')?.[1])
  if (known >= 1) {
    const count = await total()
    if (known <= count) return json(200, { number: known, total: count })
  }
  const row = await env.DB.prepare("INSERT INTO counters (name, value) VALUES ('visitors', 1) ON CONFLICT (name) DO UPDATE SET value = value + 1 RETURNING value").first()
  const secure = url.protocol === 'https:' ? '; Secure' : ''
  return json(200, { number: row.value, total: row.value }, { 'Set-Cookie': `${VISITOR_COOKIE}=${row.value}; Path=/; Max-Age=${COOKIE_SECONDS}; HttpOnly; SameSite=Lax${secure}` })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const route = `${request.method} ${url.pathname}`
    try {
      const origin = request.headers.get('origin')
      if (request.method !== 'GET' && origin !== url.origin) throw new Refusal(403, 'Forbidden')
      if (route === 'POST /api/visit') return await visit(request, env, url)
      if (route === 'GET /api/guestbook') return json(200, await listEntries(env))
      if (route === 'POST /api/guestbook') return json(201, await sign(request, env))
      throw new Refusal(404, 'Not found')
    } catch (error) {
      if (error instanceof Refusal) return json(error.status, { error: error.message })
      console.error(error)
      return json(500, { error: 'Something went wrong. Try again.' })
    }
  },
}
