# Deploying the admin (fixes the 404 on refresh / navigation)

This is a single-page app: every path (/ads, /users, ...) must serve index.html.

- Vercel: `vercel.json` (included) already does it.
- Netlify / Cloudflare Pages: `public/_redirects` (included) already does it.
- Render Static Site: Dashboard -> Redirects/Rewrites -> add
  Source `/*`  Destination `/index.html`  Action **Rewrite**.
