# Cloudflare deployment checks

## Rule

The website must install reliably on Cloudflare and open both its public pages
and direct app links without depending on the Lovable editor.

## Places checked

- **Dependency installation:** read the manifest and npm/Bun locks. The npm lock
  omitted six manifest dependencies; repaired it. The Bun lock referenced 95
  internal cache URLs; replaced them with public npm download URLs, checked all
  95 downloads, and removed the obsolete binary lock. npm clean-install dry-run
  and Bun frozen-lockfile validation passed.
- **Production tooling:** read Vite configuration and package engine requirements.
  Vite 7 requires a recent Node runtime; added `.node-version` and manifest engine
  requirements rather than changing app functionality. Current automatic build
  reports `build OK`.
- **Workers hosting:** previously had no deployment configuration. Added static
  `dist` asset hosting with single-page-app fallback. Wrangler configuration
  dry-run passed using a temporary one-file fixture, not a complete production
  upload. The supplied deployment log then confirmed the actual failure was
  Wrangler's automatic Vite configuration rewrite (not dependency installation).
  Explicit asset configuration bypasses that autodetection. The Worker name now
  matches `xroutine`, and Wrangler's custom build runs `npm run build` before
  uploading, even when Cloudflare has only a deploy command configured.
- **Pages hosting:** inspected `public` and Cloudflare documentation. No top-level
  404 file disables Pages' automatic fallback. Documented Vite preset, `dist`
  output, and no Worker/server entrypoint requirement.
- **Public and private routing:** read `App.tsx`, Vite's app-shell route copies,
  and the marketing prerender entry and route table. They retain static marketing
  HTML and client-side private pages. Browser checks on home, pricing, signup,
  login and Google callback returned HTTP 200 without uncaught browser errors.
  Screenshots of pricing and signup were inspected.
- **Auth and backend connection at the hosting boundary:** read the generated
  client, preview storage adapter and auth context. Outside the editor, storage
  uses the site's local storage. Public backend variables must exist at build
  time; documented them. No auth, permission, payment, database function,
  background job, settled record or example data was changed by this fix.
- **Regression checks:** four deployment checks and five existing account/habit
  smoke tests passed. Smoke tests use a mocked backend, not real checkout or OAuth.

## Not yet verified

The failed Cloudflare log was supplied and its Vite rewrite failure addressed.
No actual Cloudflare deployment or full production bundle upload was performed.
The user must retry using the latest commit. The website's production build is
checked by the automatic preview build, not a manual production build command.