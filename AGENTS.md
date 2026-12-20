# nk builds

The site at https://nkbuilds.live: Nishanth Konchada's projects that can be opened and used, with a build log, a uses page and a guestbook. Plain HTML, CSS and JavaScript in `public/`, no build step, plus a small Cloudflare Worker for the two things that need a server.

## Commands

- `npm test` runs the guestbook filter tests.
- `npx wrangler dev` runs the site locally; apply the schema first with `npx wrangler d1 migrations apply nkbuilds --local`.
- `npx wrangler deploy` deploys (the Cloudflare account that owns the `nkbuilds.live` zone). After adding a file to `migrations/`, run `npx wrangler d1 migrations apply nkbuilds --remote` before deploying.

## Layout

- `public/index.html` is the home page, `public/uses.html` the uses page (served at `/uses`), `public/404.html` the not-found page.
- `public/main.js` adds the "Last push" line (from the public GitHub API, in the visitor's browser), the visitor number, the guestbook, the scroll reveal and the sound and vibration feedback. Every part hides itself if it fails, and the page must still read fine without JavaScript.
- `src/worker.js` serves `/api/visit` and `/api/guestbook` on a D1 database; everything else is static.

## Rules

- The look is deliberately plain and its own: light paper background, tight Inter headings, one orange accent, no background effects. Do not carry over Atelier's dark theme, dot-matrix font or falling characters.
- Only list a project whose link loads, and keep each description true to the project. Check the links before deploying.
- The build log is written by hand in `index.html`, newest week first. Only record what was actually built.
- Guestbook messages are shown to everyone, so they are always inserted as text, never as HTML. `problemWith` in the Worker refuses links, markup, junk and a list of blocked words; a hidden field catches simple bots; one address may post 3 times a day, 30 seconds apart. Extend `test/filter.test.js` when changing the filter.
- The guestbook keeps a salted hash of the poster's IP address for the rate limit and clears it after two days. Do not store the address itself or anything else about visitors.
- The visitor number is a counter plus a cookie holding that visitor's own number. It counts browsers, not people.
- Billu's eyes follow the pointer and a tap plays a meow. `/` or Ctrl+K opens a jump menu built from the builds list on the home page, so a new build appears there by itself.
- The sounds in `public/sounds/` were generated with earshot (MIT, https://github.com/Leonxlnx/earshot). Keep them short and quiet, and keep the Sound toggle in the footer.
- The font in `public/fonts/` is Inter, under the SIL Open Font License.
- Projects hosted under this domain get a subdomain, for example `atelier.nkbuilds.live`.
