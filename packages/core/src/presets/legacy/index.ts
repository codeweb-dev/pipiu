import type { Definition } from "../../engine/definition"
import {
  legacyCommunication,
  messageLegacyDef,
  notificationLegacyDef,
  receiveLegacyDef,
  sendLegacyDef,
} from "./communication"
import {
  deselectLegacyDef,
  legacyControls,
  selectLegacyDef,
  toggleOffLegacyDef,
  toggleOnLegacyDef,
} from "./controls"
import {
  achievementLegacyDef,
  bubbleLegacyDef,
  heartLegacyDef,
  legacyDelight,
  sparkleLegacyDef,
} from "./delight"
import {
  completeLegacyDef,
  errorLegacyDef,
  legacyFeedback,
  successLegacyDef,
  warningLegacyDef,
} from "./feedback"
import {
  clickLegacyDef,
  hoverLegacyDef,
  legacyInteraction,
  popLegacyDef,
  tapLegacyDef,
} from "./interaction"
import {
  backLegacyDef,
  closeLegacyDef,
  legacyNavigation,
  openLegacyDef,
  swipeLegacyDef,
} from "./navigation"

export {
  achievementLegacyDef,
  backLegacyDef,
  bubbleLegacyDef,
  clickLegacyDef,
  closeLegacyDef,
  completeLegacyDef,
  deselectLegacyDef,
  errorLegacyDef,
  heartLegacyDef,
  hoverLegacyDef,
  legacyCommunication,
  legacyControls,
  legacyDelight,
  legacyFeedback,
  legacyInteraction,
  legacyNavigation,
  messageLegacyDef,
  notificationLegacyDef,
  openLegacyDef,
  popLegacyDef,
  receiveLegacyDef,
  selectLegacyDef,
  sendLegacyDef,
  sparkleLegacyDef,
  successLegacyDef,
  swipeLegacyDef,
  tapLegacyDef,
  toggleOffLegacyDef,
  toggleOnLegacyDef,
  warningLegacyDef,
}

export const legacyPresets: readonly Definition[] = Object.freeze([
  ...legacyInteraction,
  ...legacyFeedback,
  ...legacyNavigation,
  ...legacyControls,
  ...legacyDelight,
  ...legacyCommunication,
])

export const legacyPresetMap: Readonly<Record<string, Definition>> = Object.freeze(
  Object.fromEntries(legacyPresets.map((definition) => [definition.id, definition])),
)
