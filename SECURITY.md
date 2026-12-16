# Security Policy

## Scope

Pipiu consists of client-side audio/UI packages (`pipiu`, `@pipiu/icons`, `@pipiu/react`, `@pipiu/next`, `@pipiu/vue`, `@pipiu/nuxt`) and a static Next.js website (`apps/web`). The website has no server-side database, user authentication, or tracking endpoints, and synthesizes all audio and WAV exports locally in the browser.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

Instead, please report security issues privately using GitHub Security Advisories:

- [Open a private security advisory on GitHub](https://github.com/codeweb-dev/pipiu/security/advisories/new)

Include as much detail as possible:

- Affected package, route, or file path
- Steps to reproduce or minimal proof of concept
- Potential impact (for example, XSS via DOM helper attributes, CSP bypass, dependency vulnerability, or unsafe input handling)

## Security Expectations

- Never commit `.env.local`, API keys, tokens, or credentials to the repository.
- Public environment variables (`NEXT_PUBLIC_*`) are embedded in static builds and must never contain secrets.
- Production deployments enforce strict Content-Security-Policy, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` headers via `vercel.json`.
