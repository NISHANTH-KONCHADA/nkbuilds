# nk builds

The page at https://nkbuilds.live: a list of Nishanth Konchada's projects that can be opened and used. Plain HTML and CSS in `public/`, no build step.

- Deploy with `npx wrangler deploy` (the Cloudflare account that owns the `nkbuilds.live` zone). `wrangler.jsonc` serves `public/` as static assets on the custom domain.
- Only list a project whose "Open" link loads, and keep each description true to the project. Check the links before deploying.
- Projects hosted under this domain get a subdomain, for example `atelier.nkbuilds.live`.
- The fonts in `public/fonts/` are Doto and Inter, both under the SIL Open Font License.
