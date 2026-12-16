import { getSoundIconDuration, type SoundIconId } from "./timing"

export {
  defaultSoundDurations,
  getSoundIconDuration,
  iconTimings,
  soundIconIds,
  type IconTimingConfig,
  type SoundIconId,
} from "./timing"

const f = (n: number) => Number(n.toFixed(2))

function sparklePath(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`
}

function boldSparklePath(cx: number, cy: number, r: number): string {
  const t = 0.12 * r
  const d = 0.18 * r
  const c1 = 0.29 * r
  const c2 = 0.31 * r

  return [
    `M ${f(cx - t)} ${f(cy - r + d)}`,
    `Q ${f(cx)} ${f(cy - r - d)} ${f(cx + t)} ${f(cy - r + d)}`,
    `C ${f(cx + c1)} ${f(cy - c2)} ${f(cx + c2)} ${f(cy - c1)} ${f(cx + r - d)} ${f(cy - t)}`,
    `Q ${f(cx + r + d)} ${f(cy)} ${f(cx + r - d)} ${f(cy + t)}`,
    `C ${f(cx + c2)} ${f(cy + c1)} ${f(cx + c1)} ${f(cy + c2)} ${f(cx + t)} ${f(cy + r - d)}`,
    `Q ${f(cx)} ${f(cy + r + d)} ${f(cx - t)} ${f(cy + r - d)}`,
    `C ${f(cx - c1)} ${f(cy + c2)} ${f(cx - c2)} ${f(cy + c1)} ${f(cx - r + d)} ${f(cy + t)}`,
    `Q ${f(cx - r - d)} ${f(cy)} ${f(cx - r + d)} ${f(cy - t)}`,
    `C ${f(cx - c2)} ${f(cy - c1)} ${f(cx - c1)} ${f(cy - c2)} ${f(cx - t)} ${f(cy - r + d)} Z`,
  ].join(" ")
}

function sparkle(cx: number, cy: number, r: number, className: string): string {
  return `<path class="pi-sparkle ${className}" d="${sparklePath(cx, cy, r)}" style="transform-origin:${cx}px ${cy}px" />`
}

function escapeAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
}

function escapeText(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}

function buildIconInnerMarkup(id: SoundIconId, maskPrefix: string): string {
  switch (id) {
    case "click":
      return `<g class="pi-click-body" style="transform-origin:11px 10px"><path d="M 8.4 6.2 C 8.4 4.8 9.9 4.1 11.1 4.9 L 25.1 14.3 C 26.5 15.2 26.2 17.4 24.5 17.8 L 18.6 19.3 L 21.7 24.7 C 22.3 25.8 21.9 27.1 20.8 27.6 C 19.7 28.2 18.4 27.8 17.8 26.7 L 14.7 21.2 L 10.8 25.3 C 9.7 26.4 7.8 25.7 7.8 24.1 Z" /></g><g class="pi-click-burst" style="transform-origin:8.5px 6px"><rect x="4" y="3.5" width="3.6" height="2" rx="1" transform="rotate(-140 5.8 4.5)" /><rect x="7" y="1" width="3.6" height="2" rx="1" transform="rotate(-92 8.8 2)" /><rect x="1" y="7.5" width="3.6" height="2" rx="1" transform="rotate(174 2.8 8.5)" /></g>`
    case "tap":
      return `<g transform="translate(0.7 0.2)"><g class="pi-tap-ring" style="transform-origin:13px 10.4px"><path d="M 8.09 13.84 A 6 6 0 1 1 17.91 13.84 A 1 1 0 0 1 16.28 12.7 A 4 4 0 1 0 9.72 12.7 A 1 1 0 0 1 8.09 13.84 Z" /></g><g class="pi-tap-hand" style="transform-origin:16px 20px"><path d="M 10.9 19 L 10.9 10.4 A 2.1 2.1 0 0 1 15.1 10.4 L 15.1 15.6 C 15.6 14.5 17.8 14.5 18.3 15.8 C 18.9 14.9 21 15.1 21.4 16.5 C 22.1 15.8 24.4 16.5 24.4 18.4 L 24.4 21.4 C 24.4 24.9 21.6 27.4 17.6 27.4 L 15 27.4 C 12.2 27.4 10.2 26 8.7 23.9 L 6.6 21 C 5.7 19.7 6.2 18 7.6 17.4 C 8.8 16.9 10.1 17.5 10.9 19 Z" /></g></g>`
    case "hover":
      return `<g transform="translate(0.7 0.4) rotate(-28 16 16)"><g class="pi-hover-rays" style="transform-origin:13px 10.6px"><rect x="5.8" y="9.75" width="3.2" height="1.7" rx="0.85" /><rect x="7.44" y="5.79" width="3.2" height="1.7" rx="0.85" transform="rotate(45 9.04 6.64)" /><rect x="11.4" y="4.15" width="3.2" height="1.7" rx="0.85" transform="rotate(90 13 5)" /><rect x="15.36" y="5.79" width="3.2" height="1.7" rx="0.85" transform="rotate(135 16.96 6.64)" /><rect x="17" y="9.75" width="3.2" height="1.7" rx="0.85" /></g><g class="pi-hover-hand" style="transform-origin:16px 20px"><path d="M 10.9 18.2 L 10.9 10.6 A 2.1 2.1 0 0 1 15.1 10.6 L 15.1 14.4 C 15.6 13.1 17.8 13.1 18.3 14.6 C 18.9 13.6 21 13.8 21.4 15.4 C 22.1 14.6 24.4 15.4 24.4 17.5 L 24.4 21 C 24.4 24.6 21.6 27.2 17.6 27.2 L 15 27.2 C 12.2 27.2 10.2 25.8 8.7 23.6 L 6.6 20.6 C 5.7 19.3 6.2 17.5 7.6 16.9 C 8.8 16.4 10.1 16.9 10.9 18.2 Z" /></g></g>`
    case "pop":
      return `<g class="pi-pop-cone" style="transform-origin:10px 22px"><path d="M 5.4 24.4 L 10.2 11.5 C 10.7 10.2 12.4 9.9 13.4 10.9 L 21.1 18.6 C 22.1 19.6 21.8 21.3 20.5 21.8 L 7.6 26.6 C 6 27.2 4.8 26 5.4 24.4 Z" /></g><g class="pi-pop-confetti" style="transform-origin:20px 12px"><circle cx="17.5" cy="7.2" r="2.1" /><circle cx="25.2" cy="14.6" r="2.1" /><rect x="20.4" y="8" width="4.8" height="2.4" rx="1.2" transform="rotate(-42 22.8 9.2)" /></g>${sparkle(24.5, 5.8, 3.4, "pi-pop-s1")}${sparkle(26.8, 20.2, 2.6, "pi-pop-s2")}`
    case "success":
      return `<g class="pi-success-badge" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 16 4 C 22.6 4 28 9.4 28 16 C 28 22.6 22.6 28 16 28 C 9.4 28 4 22.6 4 16 C 4 9.4 9.4 4 16 4 Z M 22.2 12.1 C 21.6 11.5 20.6 11.5 20 12.1 L 14.5 17.6 L 12 15.1 C 11.4 14.5 10.4 14.5 9.8 15.1 C 9.2 15.7 9.2 16.7 9.8 17.3 L 13.4 20.9 C 14 21.5 15 21.5 15.6 20.9 L 22.2 14.3 C 22.8 13.7 22.8 12.7 22.2 12.1 Z" /></g>${sparkle(26.5, 5.5, 3.4, "pi-success-s1")}${sparkle(5.5, 25.5, 2.6, "pi-success-s2")}`
    case "error":
      return `<g class="pi-error-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 16 4 C 22.6 4 28 9.4 28 16 C 28 22.6 22.6 28 16 28 C 9.4 28 4 22.6 4 16 C 4 9.4 9.4 4 16 4 Z M 18.9 11.1 L 16 14 L 13.1 11.1 C 12.5 10.5 11.5 10.5 10.9 11.1 C 10.3 11.7 10.3 12.7 10.9 13.3 L 13.8 16.2 L 10.9 19.1 C 10.3 19.7 10.3 20.7 10.9 21.3 C 11.5 21.9 12.5 21.9 13.1 21.3 L 16 18.4 L 18.9 21.3 C 19.5 21.9 20.5 21.9 21.1 21.3 C 21.7 20.7 21.7 19.7 21.1 19.1 L 18.2 16.2 L 21.1 13.3 C 21.7 12.7 21.7 11.7 21.1 11.1 C 20.5 10.5 19.5 10.5 18.9 11.1 Z" /></g>`
    case "warning":
      return `<g class="pi-warning-body" style="transform-origin:16px 25px"><path fill-rule="evenodd" d="M 13.4 6.2 C 14.6 4.1 17.4 4.1 18.6 6.2 L 27.6 22.2 C 28.8 24.3 27.3 26.8 24.9 26.8 L 7.1 26.8 C 4.7 26.8 3.2 24.3 4.4 22.2 Z M 16 10.8 C 15.1 10.8 14.4 11.5 14.4 12.4 L 14.6 17.4 C 14.6 18.2 15.2 18.8 16 18.8 C 16.8 18.8 17.4 18.2 17.4 17.4 L 17.6 12.4 C 17.6 11.5 16.9 10.8 16 10.8 Z M 16 20.5 C 15.1 20.5 14.4 21.2 14.4 22.1 C 14.4 23 15.1 23.7 16 23.7 C 16.9 23.7 17.6 23 17.6 22.1 C 17.6 21.2 16.9 20.5 16 20.5 Z" /></g>`
    case "complete":
      return `<g class="pi-complete-1" style="transform-origin:12px 17px"><path d="M 4.49 18.41 A 2 2 0 0 1 7.31 15.59 L 10.08 18.36 L 17.1 9 A 2 2 0 0 1 20.3 11.4 L 11.9 22.6 A 2 2 0 0 1 8.89 22.81 Z" /></g><g class="pi-complete-2" style="transform-origin:21.9px 15.8px"><path d="M 16.1 20.2 L 24.5 9 A 2 2 0 0 1 27.7 11.4 L 19.3 22.6 A 2 2 0 0 1 16.1 20.2 Z" /></g>${sparkle(25.8, 6.2, 3.2, "pi-complete-s1")}${sparkle(7.2, 8.6, 2.4, "pi-complete-s2")}`
    case "open":
      return `<g class="pi-open-back" style="transform-origin:16px 22px"><path d="M 4 9.5 C 4 7.6 5.6 6 7.5 6 L 12.4 6 C 13.4 6 14.3 6.5 14.9 7.3 L 16.1 9 L 24.5 9 C 26.4 9 28 10.6 28 12.5 L 28 14 L 4 14 Z" /></g><g class="pi-open-sheet" style="transform-origin:16px 14px"><rect x="7" y="10.2" width="18" height="7" rx="2.5" /></g><g class="pi-open-flap" style="transform-origin:6px 24px"><path d="M 4.4 15.2 C 4.6 13.6 6 12.5 7.6 12.5 L 26.6 12.5 C 28.4 12.5 29.8 14.1 29.5 15.9 L 28 23.8 C 27.7 25.4 26.3 26.5 24.7 26.5 L 6.8 26.5 C 4.9 26.5 3.4 24.8 3.7 22.9 Z" /></g>`
    case "close":
      return `<g class="pi-close-back" style="transform-origin:16px 20px"><path d="M 4 9.5 C 4 7.6 5.6 6 7.5 6 L 12.4 6 C 13.4 6 14.3 6.5 14.9 7.3 L 16.1 9 L 24.5 9 C 26.4 9 28 10.6 28 12.5 L 28 13.5 L 4 13.5 Z" /></g><g class="pi-close-flap" style="transform-origin:16px 24px"><path fill-rule="evenodd" d="M 4 13.5 C 4 11.8 5.4 10.5 7.1 10.5 L 24.9 10.5 C 26.6 10.5 28 11.8 28 13.5 L 28 23 C 28 24.9 26.4 26.5 24.5 26.5 L 7.5 26.5 C 5.6 26.5 4 24.9 4 23 Z M 13.2 15.5 C 12.4 15.5 11.7 16.2 11.7 17 C 11.7 17.8 12.4 18.5 13.2 18.5 L 18.8 18.5 C 19.6 18.5 20.3 17.8 20.3 17 C 20.3 16.2 19.6 15.5 18.8 15.5 Z" /></g>`
    case "back":
      return `<g class="pi-back-body" style="transform-origin:16px 16px"><path d="M 4.9 14.1 L 12.6 7.3 C 14.1 6 16.4 7.1 16.4 9.1 L 16.4 12.5 L 24.8 12.5 C 26.6 12.5 28 13.9 28 15.7 L 28 16.3 C 28 18.1 26.6 19.5 24.8 19.5 L 16.4 19.5 L 16.4 22.9 C 16.4 24.9 14.1 26 12.6 24.7 L 4.9 17.9 C 3.8 16.9 3.8 15.1 4.9 14.1 Z" /></g>`
    case "swipe":
      return `<g class="pi-swipe-body" style="transform-origin:16px 16px"><path d="M 27.1 14.1 L 19.4 7.3 C 17.9 6 15.6 7.1 15.6 9.1 L 15.6 12.5 L 7.2 12.5 C 5.4 12.5 4 13.9 4 15.7 L 4 16.3 C 4 18.1 5.4 19.5 7.2 19.5 L 15.6 19.5 L 15.6 22.9 C 15.6 24.9 17.9 26 19.4 24.7 L 27.1 17.9 C 28.2 16.9 28.2 15.1 27.1 14.1 Z" /></g>`
    case "toggle-on": {
      const maskId = `${maskPrefix}toggle-on-mask`
      return `<g class="pi-toggle-on-body" style="transform-origin:16px 16px"><defs><mask id="${escapeAttr(maskId)}" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><rect x="0" y="0" width="32" height="32" fill="white" /><circle class="pi-toggle-on-thumb" cx="20.5" cy="16" r="4.8" fill="black" style="transform-origin:20.5px 16px" /></mask></defs><rect x="3" y="7.5" width="26" height="17" rx="8.5" mask="url(#${escapeAttr(maskId)})" /></g>`
    }
    case "toggle-off":
      return `<g class="pi-toggle-off-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 11.5 7.5 L 20.5 7.5 C 25.2 7.5 29 11.3 29 16 C 29 20.7 25.2 24.5 20.5 24.5 L 11.5 24.5 C 6.8 24.5 3 20.7 3 16 C 3 11.3 6.8 7.5 11.5 7.5 Z M 11.5 10.9 C 8.7 10.9 6.4 13.2 6.4 16 C 6.4 18.8 8.7 21.1 11.5 21.1 L 20.5 21.1 C 23.3 21.1 25.6 18.8 25.6 16 C 25.6 13.2 23.3 10.9 20.5 10.9 Z" /><circle class="pi-toggle-off-thumb" cx="11.5" cy="16" r="3.4" style="transform-origin:11.5px 16px" /></g>`
    case "select":
      return `<g class="pi-select-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 10 4.5 L 22 4.5 C 25 4.5 27.5 7 27.5 10 L 27.5 22 C 27.5 25 25 27.5 22 27.5 L 10 27.5 C 7 27.5 4.5 25 4.5 22 L 4.5 10 C 4.5 7 7 4.5 10 4.5 Z M 22.1 12.1 C 21.5 11.5 20.5 11.5 19.9 12.1 L 14.5 17.5 L 12.1 15.1 C 11.5 14.5 10.5 14.5 9.9 15.1 C 9.3 15.7 9.3 16.7 9.9 17.3 L 13.4 20.8 C 14 21.4 15 21.4 15.6 20.8 L 22.1 14.3 C 22.7 13.7 22.7 12.7 22.1 12.1 Z" /></g>${sparkle(26.2, 5.8, 3, "pi-select-s1")}`
    case "deselect":
      return `<g class="pi-deselect-body" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 10 4.5 L 22 4.5 C 25 4.5 27.5 7 27.5 10 L 27.5 22 C 27.5 25 25 27.5 22 27.5 L 10 27.5 C 7 27.5 4.5 25 4.5 22 L 4.5 10 C 4.5 7 7 4.5 10 4.5 Z M 10.5 8.1 C 9.2 8.1 8.1 9.2 8.1 10.5 L 8.1 21.5 C 8.1 22.8 9.2 23.9 10.5 23.9 L 21.5 23.9 C 22.8 23.9 23.9 22.8 23.9 21.5 L 23.9 10.5 C 23.9 9.2 22.8 8.1 21.5 8.1 Z" /></g>`
    case "sparkle":
      return `<g class="pi-sparkle-1" style="transform-origin:12.2px 17.2px"><path d="${boldSparklePath(12.2, 17.2, 10.6)}" /></g><g class="pi-sparkle-2" style="transform-origin:23.6px 8.4px"><path d="${boldSparklePath(23.6, 8.4, 6)}" /></g><g class="pi-sparkle-3" style="transform-origin:23.8px 22.8px"><path d="${boldSparklePath(23.8, 22.8, 4.4)}" /></g>`
    case "bubble":
      return `<g class="pi-bubble-main" style="transform-origin:14px 18px"><path fill-rule="evenodd" d="M 14 9 C 19 9 23 13 23 18 C 23 23 19 27 14 27 C 9 27 5 23 5 18 C 5 13 9 9 14 9 Z M 10.4 13.4 C 9.2 14.3 8.6 15.6 8.7 16.9 C 8.8 17.6 9.5 18.1 10.2 17.8 C 10.9 17.5 11.1 16.7 11.3 16.1 C 11.6 15.2 12.2 14.6 13 14.2 C 13.6 13.9 13.9 13.1 13.5 12.5 C 13 11.8 11.6 12.4 10.4 13.4 Z" /></g><g class="pi-bubble-s1" style="transform-origin:24.2px 9.6px"><circle cx="24.2" cy="9.6" r="4.2" /></g><g class="pi-bubble-s2" style="transform-origin:14.2px 6px"><circle cx="14.2" cy="6" r="2.6" /></g>`
    case "heart":
      return `<g class="pi-heart-body" style="transform-origin:16px 17px"><path d="M 16 26.8 C 15.2 26.8 14.4 26.5 13.7 26 C 8.2 21.8 4.2 18 4.2 12.5 C 4.2 8.7 7.2 5.8 10.8 5.8 C 13.1 5.8 14.9 6.9 16 8.6 C 17.1 6.9 18.9 5.8 21.2 5.8 C 24.8 5.8 27.8 8.7 27.8 12.5 C 27.8 18 23.8 21.8 18.3 26 C 17.6 26.5 16.8 26.8 16 26.8 Z" /></g>${sparkle(6.2, 6.2, 2.8, "pi-heart-s1")}${sparkle(26, 6.4, 2.8, "pi-heart-s2")}`
    case "achievement":
      return `<g class="pi-trophy-body" style="transform-origin:16px 27px"><path fill-rule="evenodd" d="M 10 5.2 L 22 5.2 C 22.9 5.2 23.6 5.9 23.6 6.8 L 23.6 7.4 L 25.4 7.4 C 27.2 7.4 28.6 8.8 28.6 10.6 L 28.6 12 C 28.6 14.8 26.4 17 23.6 17 L 22.8 17 C 21.9 19.4 20 21.1 17.8 21.7 L 17.8 23.8 L 20.6 23.8 C 21.6 23.8 22.4 24.6 22.4 25.6 C 22.4 26.6 21.6 27.4 20.6 27.4 L 11.4 27.4 C 10.4 27.4 9.6 26.6 9.6 25.6 C 9.6 24.6 10.4 23.8 11.4 23.8 L 14.2 23.8 L 14.2 21.7 C 12 21.1 10.1 19.4 9.2 17 L 8.4 17 C 5.6 17 3.4 14.8 3.4 12 L 3.4 10.6 C 3.4 8.8 4.8 7.4 6.6 7.4 L 8.4 7.4 L 8.4 6.8 C 8.4 5.9 9.1 5.2 10 5.2 Z M 6.4 10.4 L 6.4 12 C 6.4 13.2 7.2 14.2 8.4 14.4 L 8.4 10 L 6.8 10 C 6.6 10 6.4 10.2 6.4 10.4 Z M 23.6 10 L 23.6 14.4 C 24.8 14.2 25.6 13.2 25.6 12 L 25.6 10.4 C 25.6 10.2 25.4 10 25.2 10 Z" /></g>${sparkle(5.4, 5.6, 2.8, "pi-trophy-s1")}${sparkle(26.6, 5.4, 3.2, "pi-trophy-s2")}${sparkle(16, 2.4, 2.3, "pi-trophy-s3")}`
    case "notification":
      return `<g class="pi-bell-clapper" style="transform-origin:16px 24.5px"><path d="M 12.6 24 C 13 26.2 14.4 27.6 16 27.6 C 17.6 27.6 19 26.2 19.4 24 Z" /></g><g class="pi-bell-dome" style="transform-origin:16px 6px"><path d="M 16 3.5 C 17.1 3.5 18 4.4 18 5.5 L 18 6 C 22 6.8 24.8 10.3 24.8 14.5 L 24.8 18.2 L 26.8 20.4 C 27.8 21.5 27 23.2 25.5 23.2 L 6.5 23.2 C 5 23.2 4.2 21.5 5.2 20.4 L 7.2 18.2 L 7.2 14.5 C 7.2 10.3 10 6.8 14 6 L 14 5.5 C 14 4.4 14.9 3.5 16 3.5 Z" /></g>${sparkle(5.2, 8.6, 2.4, "pi-bell-s1")}${sparkle(26.8, 8.6, 2.4, "pi-bell-s2")}`
    case "send":
      return `<g class="pi-send-trail" style="transform-origin:7px 25px"><rect x="2.6" y="21.5" width="5.5" height="2.4" rx="1.2" transform="rotate(-45 5.35 22.7)" /><rect x="6.6" y="25.5" width="5.5" height="2.4" rx="1.2" transform="rotate(-45 9.35 26.7)" /></g><g class="pi-send-plane" style="transform-origin:16px 16px"><path fill-rule="evenodd" d="M 27.2 4.8 C 28.2 5.4 28.6 6.6 28.2 7.8 L 21.6 26.4 C 21 28.1 18.7 28.2 17.9 26.6 L 14.6 19.8 L 19.8 13.6 C 20.3 13 20.2 12.1 19.6 11.7 C 19 11.2 18.2 11.3 17.7 11.9 L 12.1 17.4 L 5.4 14.1 C 3.8 13.3 3.9 11 5.6 10.4 L 24.2 3.8 C 25.4 3.4 26.4 4.2 27.2 4.8 Z" /></g>`
    case "receive":
      return `<g class="pi-receive-tray" style="transform-origin:16px 24px"><path d="M 5.6 17.5 C 6.6 17.5 7.4 18.3 7.4 19.3 L 7.4 21.4 C 7.4 22.1 8 22.6 8.7 22.6 L 23.3 22.6 C 24 22.6 24.6 22.1 24.6 21.4 L 24.6 19.3 C 24.6 18.3 25.4 17.5 26.4 17.5 C 27.4 17.5 28.2 18.3 28.2 19.3 L 28.2 22.4 C 28.2 25.2 26 27.4 23.2 27.4 L 8.8 27.4 C 6 27.4 3.8 25.2 3.8 22.4 L 3.8 19.3 C 3.8 18.3 4.6 17.5 5.6 17.5 Z" /></g><g class="pi-receive-drop" style="transform-origin:16px 14px"><path d="M 16 4 C 17.5 4 18.7 5.2 18.7 6.7 L 18.7 12.5 L 21.3 12.5 C 23 12.5 23.9 14.5 22.7 15.8 L 17.4 21.2 C 16.6 22 15.4 22 14.6 21.2 L 9.3 15.8 C 8.1 14.5 9 12.5 10.7 12.5 L 13.3 12.5 L 13.3 6.7 C 13.3 5.2 14.5 4 16 4 Z" /></g>`
    case "message": {
      const maskId = `${maskPrefix}message-mask`
      return `<g class="pi-msg-body" style="transform-origin:8px 25px"><defs><mask id="${escapeAttr(maskId)}" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><rect x="0" y="0" width="32" height="32" fill="white" /><circle class="pi-msg-dot-1" cx="10.8" cy="15" r="1.9" fill="black" style="transform-origin:10.8px 15px" /><circle class="pi-msg-dot-2" cx="16" cy="15" r="1.9" fill="black" style="transform-origin:16px 15px" /><circle class="pi-msg-dot-3" cx="21.2" cy="15" r="1.9" fill="black" style="transform-origin:21.2px 15px" /></mask></defs><path mask="url(#${escapeAttr(maskId)})" d="M 10.5 5.2 L 21.5 5.2 C 25.4 5.2 28.5 8.3 28.5 12.2 L 28.5 17.8 C 28.5 21.7 25.4 24.8 21.5 24.8 L 12.3 24.8 L 7.6 27.6 C 6.2 28.4 4.5 27.3 4.8 25.7 L 5.5 22.8 C 4.2 21.4 3.5 19.7 3.5 17.8 L 3.5 12.2 C 3.5 8.3 6.6 5.2 10.5 5.2 Z" /></g>`
    }
  }
}

export interface RenderSoundIconSvgOptions {
  size?: number
  duration?: number
  animated?: boolean
  className?: string
  title?: string
  maskIdPrefix?: string
}

export function renderSoundIconSvg(
  id: SoundIconId,
  options: RenderSoundIconSvgOptions = {},
): string {
  const { size, duration, animated = false, className, title, maskIdPrefix = "pipiu-" } = options
  const visualDuration = getSoundIconDuration(id, duration)
  const classes = ["pipiu-sound-icon", className].filter(Boolean).join(" ")
  const attrs = [
    `xmlns="http://www.w3.org/2000/svg"`,
    `viewBox="0 0 32 32"`,
    ...(size !== undefined ? [`width="${size}"`, `height="${size}"`] : []),
    `fill="currentColor"`,
    `overflow="visible"`,
    `focusable="false"`,
    `data-icon="${id}"`,
    ...(animated ? [`data-animate="true"`] : []),
    ...(title ? [`role="img"`, `aria-label="${escapeAttr(title)}"`] : [`aria-hidden="true"`]),
    `class="${escapeAttr(classes)}"`,
    `style="--pi-dur:${visualDuration}ms"`,
  ]
  const titleTag = title ? `<title>${escapeText(title)}</title>` : ""
  return `<svg ${attrs.join(" ")}>${titleTag}${buildIconInnerMarkup(id, maskIdPrefix)}</svg>`
}

export const soundIconSvgs = Object.freeze({
  click: /* @__PURE__ */ renderSoundIconSvg("click"),
  tap: /* @__PURE__ */ renderSoundIconSvg("tap"),
  hover: /* @__PURE__ */ renderSoundIconSvg("hover"),
  pop: /* @__PURE__ */ renderSoundIconSvg("pop"),
  success: /* @__PURE__ */ renderSoundIconSvg("success"),
  error: /* @__PURE__ */ renderSoundIconSvg("error"),
  warning: /* @__PURE__ */ renderSoundIconSvg("warning"),
  complete: /* @__PURE__ */ renderSoundIconSvg("complete"),
  open: /* @__PURE__ */ renderSoundIconSvg("open"),
  close: /* @__PURE__ */ renderSoundIconSvg("close"),
  back: /* @__PURE__ */ renderSoundIconSvg("back"),
  swipe: /* @__PURE__ */ renderSoundIconSvg("swipe"),
  "toggle-on": /* @__PURE__ */ renderSoundIconSvg("toggle-on"),
  "toggle-off": /* @__PURE__ */ renderSoundIconSvg("toggle-off"),
  select: /* @__PURE__ */ renderSoundIconSvg("select"),
  deselect: /* @__PURE__ */ renderSoundIconSvg("deselect"),
  sparkle: /* @__PURE__ */ renderSoundIconSvg("sparkle"),
  bubble: /* @__PURE__ */ renderSoundIconSvg("bubble"),
  heart: /* @__PURE__ */ renderSoundIconSvg("heart"),
  achievement: /* @__PURE__ */ renderSoundIconSvg("achievement"),
  notification: /* @__PURE__ */ renderSoundIconSvg("notification"),
  send: /* @__PURE__ */ renderSoundIconSvg("send"),
  receive: /* @__PURE__ */ renderSoundIconSvg("receive"),
  message: /* @__PURE__ */ renderSoundIconSvg("message"),
}) as Readonly<Record<SoundIconId, string>>
