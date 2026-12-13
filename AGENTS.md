# Working on Pipiu

- Read README.md, docs/ROADMAP.md, docs/DECISIONS.md and the relevant specification before editing. Inspect the workspace for existing changes. Preserve work outside the task.
- Work on the phase the owner requests. Stop at its exit criteria and report evidence, limitations and decisions needed. Phase 1 covers Markdown only. Wait for the next instruction before advancing.
- Treat the owner's branding board and docs/BRANDING.md as the visual direction. Keep the bird white in both themes. Use original artwork and synthesis. Never copy reference assets, code, layouts or sounds. Never distribute restricted fonts.
- Keep docs/PRD.md and the roadmap in sync with scope. Record significant decisions, rationale and consequences in docs/DECISIONS.md. Seek owner review for major brand or product changes.
- Once scaffolded, use pnpm workspaces and strict TypeScript. Read actual scripts before running checks. Keep modules small, reuse tokens and components, and avoid speculative dependencies. No placeholders in shipped flows.
- Keep core free of React and UI dependencies. Never initialize audio on import, render, navigation or hydration. Share scheduling between preview and export. Validate inputs, bound voices and release resources.
- Preserve keyboard access, visible focus, text equivalents, reduced motion and both themes. No essential information may depend on hearing a sound.
- Test changed behavior and its callers. Include SSR import, envelope bounds, WAV integrity and browser failure paths when relevant. Report unrun checks honestly. Require listening and real-device review before release.
- Do not expose secrets, assume package ownership, choose a license for the owner, publish or deploy without explicit authorization.
