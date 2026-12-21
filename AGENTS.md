# nk builds

The page at https://nkbuilds.live: a list of Nishanth Konchada's projects that can be opened and used. Plain HTML, CSS and JavaScript in `public/`, no build step.

- Deploy with `npm run deploy` (the Cloudflare account that owns the `nkbuilds.live` zone). `wrangler.jsonc` serves `public/` as static assets on the custom domain.
- Only list a project whose "Open" link loads, and keep each description true to the project. Check the links before deploying.
- Projects hosted under this domain get a subdomain, for example `atelier.nkbuilds.live`.
- The fonts in `public/fonts/` are Inter, under the SIL Open Font License.
- The look is deliberately plain and its own: light paper background, tight Inter headings, one orange accent, no background effects. Do not carry over Atelier's dark theme, dot-matrix font or falling characters.
