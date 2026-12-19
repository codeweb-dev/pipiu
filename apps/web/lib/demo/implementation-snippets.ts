import type { SoundId } from "@pipiu/core"
import type { DemoSectionId } from "./types"

export interface SoundMappingEntry {
  id: SoundId
  interaction: string
  why: string
}

export interface PageImplementationGuide {
  section: DemoSectionId
  title: string
  summary: string
  spatialNote: string
  sounds: readonly SoundMappingEntry[]
  filename: string
  code: string
  docsLinks: readonly { label: string; href: string }[]
}

export const IMPLEMENTATION_GUIDES: Record<DemoSectionId, PageImplementationGuide> = {
  overview: {
    section: "overview",
    title: "Overview implementation",
    summary:
      "KPI cards, date-range filters, quick actions, and live activity kudos pair subtle spatial cues with immediate visual feedback.",
    spatialNote:
      "Elements on the left rail pan softly left, centered cards play near center, and header controls pan right using spatialFromInteraction(event).",
    sounds: [
      {
        id: "tap",
        interaction: "Date range & navigation",
        why: "Cushioned silicone tap for calm switching.",
      },
      {
        id: "click",
        interaction: "Quick actions & refresh",
        why: "Crisp mechanical confirmation on primary buttons.",
      },
      {
        id: "pop",
        interaction: "Date & notification popovers",
        why: "Light buoyant cue when a floating surface appears.",
      },
      {
        id: "notification",
        interaction: "Simulated workspace alert",
        why: "Delicate glass chime for incoming updates.",
      },
      {
        id: "bubble",
        interaction: "Activity kudos reaction",
        why: "Playful droplet accent for lightweight delight.",
      },
      {
        id: "sparkle",
        interaction: "Mark all notifications read",
        why: "Subtle glass shimmer for clearing unread state.",
      },
    ],
    filename: "overview-actions.tsx",
    code: `import { spatialFromInteraction } from "@pipiu/core"
import { usePipiu } from "@pipiu/react"

export function QuickActionBar() {
  const { playCue } = usePipiu()

  function handleSimulateAlert(event: React.MouseEvent<HTMLButtonElement>) {
    void playCue("notification", {
      volume: 0.68,
      spatial: spatialFromInteraction(event, { distance: 0.2, intensity: 0.78 }),
    })
  }

  return (
    <button type="button" onClick={handleSimulateAlert}>
      Simulate alert
    </button>
  )
}`,
    docsLinks: [
      { label: "Quick start", href: "/docs/#quick-start" },
      { label: "Native spatial audio", href: "/docs/#spatial-audio" },
      { label: "React integration", href: "/docs/#react" },
    ],
  },
  projects: {
    section: "projects",
    title: "Projects implementation",
    summary:
      "List/grid toggles, favorites, create/edit dialogs, destructive delete warnings, and project detail views map distinct sounds to state transitions.",
    spatialNote:
      "Favorite hearts and row actions read the exact bounding box of the clicked row button so right-aligned actions gently localize to the right.",
    sounds: [
      {
        id: "pop",
        interaction: "Open dialog or actions menu",
        why: "Light buoyant cue when a floating surface appears.",
      },
      {
        id: "open",
        interaction: "Open project detail view",
        why: "Airy rise signals entering a focused view.",
      },
      {
        id: "close",
        interaction: "Close dialog or drawer",
        why: "Cushioned glide marks dismissal.",
      },
      {
        id: "back",
        interaction: "Return or previous page",
        why: "Reverse pull reinforces backward navigation.",
      },
      {
        id: "swipe",
        interaction: "Next page or archive project",
        why: "Silky directional sweep matches forward movement.",
      },
      {
        id: "heart",
        interaction: "Favorite a project",
        why: "Warm double heartbeat confirms starring.",
      },
      {
        id: "success",
        interaction: "Create or update project",
        why: "Harmonious two-note confirmation on valid submit.",
      },
      {
        id: "warning",
        interaction: "Validation warning or delete prompt",
        why: "Hollow two-beat pulse signals caution before acting.",
      },
      {
        id: "achievement",
        interaction: "Complete all tasks in project",
        why: "Uplifting progression rewards full completion.",
      },
    ],
    filename: "project-favorite-button.tsx",
    code: `import { spatialFromInteraction } from "@pipiu/core"
import { usePipiu } from "@pipiu/react"

export function FavoriteProjectButton({
  favorite,
  onToggle,
}: {
  favorite: boolean
  onToggle: () => void
}) {
  const { playCue } = usePipiu()

  return (
    <button
      type="button"
      aria-pressed={favorite}
      onClick={(event) => {
        event.stopPropagation() // Avoid duplicate row click cues
        void playCue(favorite ? "deselect" : "heart", {
          volume: favorite ? 0.42 : 0.68,
          spatial: spatialFromInteraction(event),
        })
        onToggle()
      }}
    >
      {favorite ? "Favorited" : "Favorite"}
    </button>
  )
}`,
    docsLinks: [
      { label: "Sound catalog", href: "/docs/#catalog" },
      { label: "Spatial coordinates", href: "/docs/#spatial-audio" },
      { label: "Sound Library", href: "/sounds/" },
    ],
  },
  tasks: {
    section: "tasks",
    title: "Tasks & Kanban implementation",
    summary:
      "Task completion, drag-and-drop column transitions, checkboxes, and inline status selects demonstrate Pipiu across high-frequency workflows.",
    spatialNote:
      "Dropping a Kanban card into a right-hand column pans the swipe or complete cue across the stereo field to match the destination column.",
    sounds: [
      {
        id: "complete",
        interaction: "Mark task Done",
        why: "Three-note triad gives crisp closure to completed work.",
      },
      {
        id: "swipe",
        interaction: "Drag/move card between columns",
        why: "Silky directional sweep accompanies spatial movement.",
      },
      {
        id: "select",
        interaction: "Check task or pick priority",
        why: "Crystalline selection tick for control states.",
      },
      {
        id: "deselect",
        interaction: "Uncheck task or clear filters",
        why: "Soft release tick when clearing state.",
      },
      {
        id: "message",
        interaction: "Post task comment",
        why: "Warm double pop for collaborative notes.",
      },
      {
        id: "achievement",
        interaction: "Hit session completion milestone",
        why: "Rich progression celebrates sustained momentum.",
      },
    ],
    filename: "kanban-drop-handler.ts",
    code: `import { spatialFromScreen } from "@pipiu/core"
import type { PipiuStore } from "@pipiu/react"

export function handleColumnDrop(
  event: React.DragEvent<HTMLDivElement>,
  nextStatus: "Todo" | "In Progress" | "In Review" | "Done",
  playCue: PipiuStore["playCue"],
) {
  const spatial = spatialFromScreen(
    { clientX: event.clientX, clientY: event.clientY },
    { distance: 0.18, intensity: 0.8 },
  )

  const soundId = nextStatus === "Done" ? "complete" : "swipe"
  void playCue(soundId, { volume: 0.68, spatial })
}`,
    docsLinks: [
      { label: "React hooks", href: "/docs/#react" },
      { label: "Spatial API", href: "/docs/#spatial-audio" },
      { label: "Try in Playground", href: "/playground/?sound=swipe" },
    ],
  },
  team: {
    section: "team",
    title: "Team directory implementation",
    summary:
      "Role changes, invite simulations, member edits, and destructive removals separate routine adjustments from higher-stakes actions.",
    spatialNote:
      "Role dropdowns and row menus resolve spatial coordinates from their trigger element so each action sounds anchored to its row.",
    sounds: [
      {
        id: "select",
        interaction: "Change member role",
        why: "Clean selection tick for role updates.",
      },
      {
        id: "pop",
        interaction: "Open Invite or Edit dialog",
        why: "Light buoyant cue when a modal dialog opens.",
      },
      {
        id: "success",
        interaction: "Send simulated invite",
        why: "Warm confirmation after local validation passes.",
      },
      {
        id: "send",
        interaction: "Resend simulated invitation",
        why: "Lightweight rising glide for outbound actions.",
      },
      {
        id: "warning",
        interaction: "Validation warning or remove prompt",
        why: "Distinct hollow warning for form issues or destructive actions.",
      },
    ],
    filename: "invite-member-form.tsx",
    code: `import { spatialFromInteraction } from "@pipiu/core"
import { usePipiu } from "@pipiu/react"

export function useInviteFeedback() {
  const { playCue } = usePipiu()

  return {
    onValidationError(target: HTMLElement | null) {
      void playCue("error", {
        volume: 0.62,
        spatial: target ? spatialFromInteraction(target) : undefined,
      })
    },
    onInviteSimulated(target: HTMLElement | null) {
      void playCue("success", {
        volume: 0.72,
        spatial: target ? spatialFromInteraction(target) : undefined,
      })
    },
  }
}`,
    docsLinks: [
      { label: "Accessibility & audio", href: "/docs/#accessibility" },
      { label: "Feedback sounds", href: "/sounds/" },
      { label: "API reference", href: "/docs/#api" },
    ],
  },
  inbox: {
    section: "inbox",
    title: "Inbox implementation",
    summary:
      "Opening unread threads, composing replies, receiving simulated responses, starring, and archiving cover the full Communication sound group.",
    spatialNote:
      "Message list clicks pan softly left while reply send buttons pan right, mirroring the split-pane inbox geometry.",
    sounds: [
      {
        id: "message",
        interaction: "Open conversation thread",
        why: "Playful double bubble pop marks opening a conversation.",
      },
      {
        id: "send",
        interaction: "Send message or reply",
        why: "Rising glide gives tangible lift when sending.",
      },
      {
        id: "receive",
        interaction: "Incoming simulated reply",
        why: "Cushioned landing signals a new arrival.",
      },
      { id: "heart", interaction: "Star conversation", why: "Warm heartbeat for saved threads." },
      {
        id: "swipe",
        interaction: "Archive or restore thread",
        why: "Directional air sweep reinforces filing away.",
      },
      {
        id: "sparkle",
        interaction: "Mark all read / Inbox Zero",
        why: "Subtle shimmer celebrates a cleared inbox.",
      },
    ],
    filename: "inbox-reply-composer.tsx",
    code: `import { spatialFromInteraction } from "@pipiu/core"
import { usePipiu } from "@pipiu/react"

export function sendSimulatedReply(
  event: React.FormEvent<HTMLFormElement>,
  playCue: ReturnType<typeof usePipiu>["playCue"],
) {
  const spatial = spatialFromInteraction(event.currentTarget)
  void playCue("send", { volume: 0.62, spatial })

  // Simulated local teammate reply arrives shortly after
  window.setTimeout(() => {
    void playCue("receive", { volume: 0.66, spatial })
  }, 950)
}`,
    docsLinks: [
      { label: "Communication presets", href: "/sounds/" },
      { label: "Try receive in Playground", href: "/playground/?sound=receive" },
      { label: "Playback lifecycle", href: "/docs/#playback" },
    ],
  },
  settings: {
    section: "settings",
    title: "Settings & audio controls",
    summary:
      "Live switches, master volume, and the native spatial audio toggle bind directly to Pipiu's shared engine configuration.",
    spatialNote:
      "Toggle Native spatial audio off and back on, then tap Left / Center / Right pads to hear HRTF panning versus centered stereo.",
    sounds: [
      {
        id: "toggle-on",
        interaction: "Enable switch or unmute",
        why: "Springy snap up confirms an active state.",
      },
      {
        id: "toggle-off",
        interaction: "Disable switch or mute",
        why: "Cushioned release confirms an inactive state.",
      },
      {
        id: "bubble",
        interaction: "Volume slider test cue",
        why: "Gentle droplet previews the updated loudness.",
      },
      {
        id: "success",
        interaction: "Save preferences",
        why: "Harmonious two-note confirmation on save.",
      },
      {
        id: "back",
        interaction: "Reset preferences",
        why: "Reverse pull reinforces reverting settings.",
      },
      {
        id: "hover",
        interaction: "Toggleable soft hover cue",
        why: "Whisper-light tick gated by mouse cooldowns.",
      },
    ],
    filename: "sound-preferences.tsx",
    code: `import { usePipiu, usePipiuControls } from "@pipiu/react"

export function SpatialAudioToggle() {
  const { configure, playCue } = usePipiu()
  const { spatial } = usePipiuControls()

  function onCheckedChange(nextSpatial: boolean) {
    configure({ spatial: nextSpatial })
    void playCue(nextSpatial ? "toggle-on" : "toggle-off", {
      volume: 0.54,
    })
  }

  return (
    <button type="button" role="switch" aria-checked={spatial} onClick={() => onCheckedChange(!spatial)}>
      Native spatial audio
    </button>
  )
}`,
    docsLinks: [
      { label: "Spatial audio guide", href: "/docs/#spatial-audio" },
      { label: "usePipiuControls API", href: "/docs/#react" },
      { label: "Playground", href: "/playground/" },
    ],
  },
}
