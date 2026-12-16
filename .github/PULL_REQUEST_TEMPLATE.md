## Summary

<!-- Describe what this pull request changes and why. -->

## Related issues

<!-- Link related issue numbers if applicable. -->

## Checklist

- [ ] Preserves Pipiu's monochrome light-mode-only visual identity, Geist 16px Medium 500 typography, and no-mascot design
- [ ] Preserves all 24 existing sounds, native spatial audio, and internal website sound-demo icons
- [ ] Keeps package imports SSR-safe (no `AudioContext`, `window`, or `localStorage` access on import/SSR)
- [ ] Preserves keyboard accessibility, visible focus, status announcements, and `prefers-reduced-motion`
- [ ] `python3 docs/components/sync.py --check` passes
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` pass
