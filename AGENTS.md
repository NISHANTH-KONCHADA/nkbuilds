# nk builds

The page at https://nkbuilds.live: a list of Nishanth Konchada's projects that can be opened and used. Plain HTML and CSS in `public/`, no build step.

- Deploy with `npx wrangler deploy` (the Cloudflare account that owns the `nkbuilds.live` zone). `wrangler.jsonc` serves `public/` as static assets on the custom domain.
- `public/main.js` adds the falling characters, the live GitHub line (read from the public GitHub API in the visitor's browser; it stays hidden if that fails), the hover glow and the scroll reveal. The page must still read fine without it.
- Card screenshots in `public/shots/` are 720 px wide captures of each project's live page. Retake one when its project changes.
- Only list a project whose "Open" link loads, and keep each description true to the project. Check the links before deploying.
- Projects hosted under this domain get a subdomain, for example `atelier.nkbuilds.live`.
- The fonts in `public/fonts/` are Doto and Inter, both under the SIL Open Font License.
