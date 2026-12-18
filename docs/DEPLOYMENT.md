# Deployment Guide

Pipiu’s website (`apps/web`) is a statically exported Next.js App Router application (`output: "export"`, `trailingSlash: true`) configured for Vercel via the root `vercel.json`.

## 1. Environment Variables

Configure these variables in the Vercel project dashboard before enabling public search indexing:

| Variable                               | Purpose                                                           | Behavior when unset                                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Canonical production origin (e.g. `https://example.com`)          | Indexing stays `noindex, nofollow`; `robots.txt` disallows crawling; `sitemap.xml` is empty; canonical URLs are omitted |
| `NEXT_PUBLIC_SPONSOR_URL`              | Optional override for the GitHub Sponsors checkout or profile URL | Defaults to `https://github.com/sponsors/codeweb-dev` (`SITE_GITHUB_SPONSORS_URL`)                                      |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console meta tag token                              | Verification meta tag omitted                                                                                           |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION`   | Bing Webmaster Tools `msvalidate.01` token                        | Verification meta tag omitted                                                                                           |
| `NEXT_PUBLIC_NOINDEX`                  | Set `"true"` to force `noindex` even in production                | Follows production indexing rules                                                                                       |

> **Preview deployments:** When `VERCEL_ENV === "preview"`, `apps/web/lib/site.ts` automatically forces `noindex, nofollow` and `Disallow: /` in `robots.txt`.

## 2. Build & Output Configuration (`vercel.json`)

- **Install command:** `pnpm install --frozen-lockfile`
- **Build command:** `pnpm build` (builds all workspace packages, runs `prepare.ts`, exports static HTML/CSS/JS/assets to `apps/web/out`, and runs SSR import verification)
- **Output directory:** `apps/web/out`
- **Trailing slashes:** Enabled (`trailingSlash: true`) matching Next.js static directory indexes (`/sounds/index.html`, `/playground/index.html`, `/docs/index.html`, `/sponsor/index.html`, `/terms/index.html`, `/privacy/index.html`, `/license/index.html`, `404.html`).

## 3. Security & Caching Headers

`vercel.json` configures:

- Strict `Content-Security-Policy` (`default-src 'self'`, `script-src 'self' 'unsafe-inline'`, `connect-src 'self' https://api.github.com`, `font-src 'self'`, `media-src 'self' blob:`, `img-src 'self' data: blob: https://avatars.githubusercontent.com https://github.com`, `frame-ancestors 'none'`, `upgrade-insecure-requests`) compatible with Web Audio, Blob WAV downloads, Next.js static inline scripts/styles, cached public GitHub repository star counts and approved GitHub sponsor avatars, and first-party Vercel Web Analytics (`/_vercel/insights/*`) and Speed Insights (`/_vercel/speed-insights/*`) endpoints.
- `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- Immutable caching (`max-age=31536000, immutable`) for `/fonts/*` and `/_next/static/*`.

## 4. Custom Domain, HTTPS & Rollback

1. Attach your verified production domain in Vercel, enable automatic HTTPS/TLS, and redirect `www`/apex consistently so canonical URLs match `NEXT_PUBLIC_SITE_URL`.
2. Set `NEXT_PUBLIC_SITE_URL` to the exact canonical origin and trigger a clean production build.
3. Enable **Web Analytics** and **Speed Insights** in the Vercel project dashboard so Vercel serves `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js` for production deployments (`apps/web/app/layout.tsx` omits both components in local development and preview deployments).
4. Verify `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/llms.txt`, `/og-image.png`, `/favicon.ico`, and `/404.html` on the live domain.
5. **Rollback:** In the Vercel Deployments dashboard, select the last verified production deployment and click **Promote to Production** (or `git revert` the commit and redeploy).
