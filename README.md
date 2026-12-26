# nk builds

A plain, fast index of things I build and keep running live.

- **Builds:** [nkbuilds.live](https://nkbuilds.live)
- **Video edits:** [timeline.nkbuilds.live](https://timeline.nkbuilds.live)
- **Portfolio:** [nishanthkonchada.dev](https://nishanthkonchada.dev)

## Stack

Plain HTML, CSS, and JavaScript in `public/`. No build step.

Served as static assets on Cloudflare Workers with a small hostname router in [`worker.js`](./worker.js) that maps `timeline.nkbuilds.live` to `public/timeline/`.

## Structure

```text
public/
  index.html        nkbuilds.live
  styles.css
  main.js
  404.html
  fonts/            Inter & Instrument Serif (self-hosted)
  vendor/           GSAP, ScrollTrigger, Lenis
  timeline/         timeline.nkbuilds.live
worker.js           Subdomain asset router
wrangler.jsonc      Cloudflare Workers config
```

## Deploy

```bash
npm install
npm run deploy
```

## Notes

- Fonts in `public/fonts/` are **Inter** and **Instrument Serif**, both under the SIL Open Font License.
- Live GitHub contribution stats on `nkbuilds.live` are fetched client-side from public endpoints with graceful fallback.
