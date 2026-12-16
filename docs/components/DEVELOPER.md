# Developer components

[Specimens](review.html#developer) · [Workspace API](../ARCHITECTURE.md) · [Shared states](README.md)

Use IBM Plex Mono through the code token, with onSecondary ink over hover. Keep examples as selectable text. Use an unboxed group, 8px internal gaps and a wrapping header. Show framework and copy actions before code. Keep widths fluid and wrap long lines on phones. Give overflowing code a local keyboard-focusable scroll area with a visible ring. No syntax color or animated typing.

| Component | Anatomy and interaction | Use | Avoid |
| --- | --- | --- | --- |
| Code block | Language or context label, optional copy, preformatted body with 16px padding, xl radius and no inner stroke. Preserve indentation, punctuation and spaces. Height follows lines | A long call inside an event handler | A screenshot or horizontal page overflow |
| Inline code | Short selectable token inline with prose, 2px vertical and 4px horizontal inset, sm radius. Allow long identifiers to break | `pipiu.play()` | Whole paragraphs in monospace |
| Installation command | h4 Installation plus secondary Copy command and single-line code block. Keep the command stable across tabs. Omit a shell prompt from copied text | `pnpm install --frozen-lockfile` in the cloned repository | Implying that an unverified package can be installed today |
| Copy code interaction | [Copy button](ACTIONS.md) targets only the active snippet. Native activation, retain focus. Guard concurrent attempts. Announce confirmation after resolution. Denied or unavailable clipboard exposes exact selectable text and instructions. Keep a manual route on phones | Copy a customized Bubble call with only explicit overrides | Copying inactive tabs, preview gain or explanatory prose |
| Framework selector | Use [tabs](INPUTS.md) for JavaScript, TypeScript and React. Keep the selected panel associated and hide the others. Clear outdated confirmation on switch. Navigation and focus are immediate. Wrap tabs above copy on small screens | React adapter and button handler | Starting audio on tab change or render |
| API reference table | Caption in label, scoped column and row headers, bodySmall cells, 12 × 8 padding and standard bottom rules. Flush edges. Wrap names and units within available width. Preserve header associations if a larger table needs local scrolling | Volume, number, 0–1 gain | Omitting units or making static rows focusable |

The example code assumes a button reference and provisional packages. Code runs only as displayed text in this sheet. Compile, installation and browser verification belong to the package and documentation phases.
