## Summary

<!-- Describe what this pull request changes and why. -->

## Related issues

<!-- Link related issue numbers if applicable. -->

## Checklist

- [ ] Preserves Pipiu's monochrome light-mode-only visual identity and Geist 16px Medium 500 typography (`Geist Mono` for code)
- [ ] Preserves all 24 existing sounds, native spatial audio, and internal website sound-demo icons
- [ ] Keeps package imports SSR-safe (no `AudioContext`, `window`, or `localStorage` access on import/SSR)
- [ ] Preserves keyboard accessibility, visible focus, status announcements, and `prefers-reduced-motion`
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, and `pnpm docs:check` pass
