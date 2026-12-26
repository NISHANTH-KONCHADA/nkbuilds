const TIMELINE_HOST = 'timeline.nkbuilds.live'
const SHARED = ['/vendor/', '/fonts/', '/timeline/']

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname !== TIMELINE_HOST || SHARED.some((p) => url.pathname.startsWith(p))) {
      return env.ASSETS.fetch(request)
    }
    if (url.pathname === '/index.html') url.pathname = '/'
    url.pathname = '/timeline' + (url.pathname === '/' ? '/' : url.pathname)
    return env.ASSETS.fetch(new Request(url, request))
  },
}
