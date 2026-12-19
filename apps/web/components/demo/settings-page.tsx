"use client"

import { useRef, useState } from "react"
import { usePipiuControls } from "@pipiu/react"
import {
  AudioLines,
  Badge,
  Bell,
  Button,
  Input,
  RotateCcw,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SliderField,
  Surface,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Volume2,
  VolumeX,
} from "@pipiu/ui"
import type { DemoPreferences, DemoSectionId } from "../../lib/demo/types"
import { formatPercent } from "../../lib/spatial"
import { useDemo } from "./demo-context"
import { ConfirmDialog } from "./demo-helpers"
import { useDemoSound } from "./use-demo-sound"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SettingsPage() {
  const { state, updatePreferences, resetPreferences, resetDemo, simulateNotification, pushToast } =
    useDemo()
  const { muted, volume, spatial, configure } = usePipiuControls()
  const { playSound, toggleMute, setVolumeLevel, setSpatialEnabled } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [tab, setTab] = useState("profile")
  const [draftState, setDraftState] = useState<{
    version: number
    patch: Partial<DemoPreferences>
  }>({ version: state.resetVersion, patch: {} })
  const [errors, setErrors] = useState<{
    profileName?: string
    profileEmail?: string
    workspaceName?: string
  }>({})
  const [resetDemoOpen, setResetDemoOpen] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const workspaceRef = useRef<HTMLInputElement>(null)
  const soundMasterSwitchRef = useRef<HTMLButtonElement>(null)
  const spatialSwitchRef = useRef<HTMLButtonElement>(null)
  const hoverSwitchRef = useRef<HTMLButtonElement>(null)
  const celebrationsSwitchRef = useRef<HTMLButtonElement>(null)
  const autoReplySwitchRef = useRef<HTMLButtonElement>(null)
  const notifySwitchRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const activePatch = draftState.version === state.resetVersion ? draftState.patch : {}
  const draft: DemoPreferences = { ...state.preferences, ...activePatch }

  function setDraft(updater: (prev: DemoPreferences) => DemoPreferences) {
    setDraftState((current) => {
      const basePatch = current.version === state.resetVersion ? current.patch : {}
      const prev = { ...state.preferences, ...basePatch }
      const next = updater(prev)
      const diff: Partial<DemoPreferences> = { ...basePatch }
      for (const key of Object.keys(next) as (keyof DemoPreferences)[]) {
        if (next[key] !== prev[key]) {
          ;(diff as Record<string, unknown>)[key] = next[key]
        }
      }
      return { version: state.resetVersion, patch: diff }
    })
  }

  const soundOn = !muted && volume > 0

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: {
      profileName?: string
      profileEmail?: string
      workspaceName?: string
    } = {}

    if (draft.profileName.trim().length < 2) {
      nextErrors.profileName = "Display name must be at least 2 characters."
    }
    if (!EMAIL_RE.test(draft.profileEmail.trim())) {
      nextErrors.profileEmail = "Enter a valid email address."
    }
    if (draft.workspaceName.trim().length < 2) {
      nextErrors.workspaceName = "Workspace name must be at least 2 characters."
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      playSound("warning", event.currentTarget, { label: "Settings validation error" })
      if (nextErrors.profileName || nextErrors.profileEmail) {
        setTab("profile")
        window.requestAnimationFrame(() => {
          if (nextErrors.profileName) nameRef.current?.focus()
          else emailRef.current?.focus()
        })
      } else if (nextErrors.workspaceName) {
        setTab("workspace")
        window.requestAnimationFrame(() => workspaceRef.current?.focus())
      }
      return
    }

    setErrors({})
    setDraftState({ version: state.resetVersion, patch: {} })
    updatePreferences({
      ...draft,
      profileName: draft.profileName.trim(),
      profileEmail: draft.profileEmail.trim(),
      workspaceName: draft.workspaceName.trim(),
      workspaceSlug:
        draft.workspaceSlug
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-") || "kova-studio",
    })
    playSound("success", event.currentTarget, { label: "Saved preferences" })
    pushToast({
      title: "Preferences saved",
      description: "Profile, sound, and workspace changes are active for this session.",
      tone: "success",
      soundId: "success",
    })
  }

  function handleResetPreferences(event: React.MouseEvent<HTMLButtonElement>) {
    resetPreferences()
    configure({ spatial: true })
    setVolumeLevel(1)
    setErrors({})
    playSound("back", event, { label: "Preferences restored to defaults" })
    pushToast({
      title: "Preferences reset",
      description: "Restored default Kova profile, sound, and workspace settings.",
      tone: "default",
      soundId: "back",
    })
  }

  return (
    <form onSubmit={handleSave} noValidate className="grid gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 tabIndex={-1} className="font-semibold text-foreground">
            Settings
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            Configure profile details, notifications, Pipiu sound preferences, and workspace
            defaults.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            shape="rounded"
            onClick={handleResetPreferences}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset preferences
          </Button>
          <Button type="submit" variant="default" size="sm" shape="rounded">
            Save changes
          </Button>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(nextTab) => {
          setTab(nextTab)
          playSound("tap", undefined, { label: `Settings tab: ${nextTab}` })
        }}
        className="grid gap-5"
      >
        <TabsList variant="pill" className="w-fit flex-wrap">
          <TabsTrigger variant="pill" value="profile">
            Profile
          </TabsTrigger>
          <TabsTrigger variant="pill" value="notifications">
            Notifications
          </TabsTrigger>
          <TabsTrigger variant="pill" value="sound">
            Sound &amp; Spatial
          </TabsTrigger>
          <TabsTrigger variant="pill" value="workspace">
            Workspace
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Surface variant="default" padding="lg" className="grid max-w-3xl gap-5">
            <div>
              <h2 className="font-semibold text-foreground">Profile simulation</h2>
              <p className="text-[14px] leading-5 text-muted-foreground">
                Changes update the top-bar account menu and your member directory entry immediately
                on save.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <label htmlFor="settings-profile-name" className="font-semibold text-foreground">
                  Display name
                </label>
                <Input
                  ref={nameRef}
                  id="settings-profile-name"
                  value={draft.profileName}
                  aria-invalid={Boolean(errors.profileName)}
                  onChange={(event) => {
                    setDraft((prev) => ({ ...prev, profileName: event.currentTarget.value }))
                    if (errors.profileName) setErrors((p) => ({ ...p, profileName: undefined }))
                  }}
                />
                {errors.profileName && (
                  <p role="alert" className="text-[14px] text-foreground">
                    {errors.profileName}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="settings-profile-email" className="font-semibold text-foreground">
                  Email address
                </label>
                <Input
                  ref={emailRef}
                  id="settings-profile-email"
                  type="email"
                  value={draft.profileEmail}
                  aria-invalid={Boolean(errors.profileEmail)}
                  onChange={(event) => {
                    setDraft((prev) => ({ ...prev, profileEmail: event.currentTarget.value }))
                    if (errors.profileEmail) setErrors((p) => ({ ...p, profileEmail: undefined }))
                  }}
                />
                {errors.profileEmail && (
                  <p role="alert" className="text-[14px] text-foreground">
                    {errors.profileEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <label htmlFor="settings-profile-role" className="font-semibold text-foreground">
                  Title
                </label>
                <Input
                  id="settings-profile-role"
                  value={draft.profileRole}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, profileRole: event.currentTarget.value }))
                  }
                />
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="settings-timezone" className="font-semibold text-foreground">
                  Timezone
                </label>
                <Select
                  value={draft.profileTimezone}
                  onValueChange={(value) => {
                    setDraft((prev) => ({ ...prev, profileTimezone: value }))
                    playSound("select", undefined, { label: `Timezone ${value}` })
                  }}
                >
                  <SelectTrigger id="settings-timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Tokyo (UTC+9)">Asia/Tokyo (UTC+9)</SelectItem>
                    <SelectItem value="America/Los_Angeles (UTC-8)">
                      America/Los_Angeles (UTC-8)
                    </SelectItem>
                    <SelectItem value="America/New_York (UTC-5)">
                      America/New_York (UTC-5)
                    </SelectItem>
                    <SelectItem value="Europe/London (UTC+0)">Europe/London (UTC+0)</SelectItem>
                    <SelectItem value="Europe/Paris (UTC+1)">Europe/Paris (UTC+1)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="settings-profile-bio" className="font-semibold text-foreground">
                Bio
              </label>
              <Textarea
                id="settings-profile-bio"
                size="sm"
                value={draft.profileBio}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, profileBio: event.currentTarget.value }))
                }
              />
            </div>
          </Surface>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Surface variant="default" padding="lg" className="grid max-w-3xl gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-foreground">Notification preferences</h2>
                <p className="text-[14px] leading-5 text-muted-foreground">
                  Choose which simulated workspace updates appear in your alerts panel.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={(event) => {
                  const created = simulateNotification()
                  playSound("notification", event, { label: "Test notification chime" })
                  pushToast({
                    title: created.title,
                    description: created.description,
                    tone: "default",
                    soundId: "notification",
                  })
                }}
              >
                <Bell className="size-4" aria-hidden="true" />
                Test notification
              </Button>
            </div>

            <div className="divide-y divide-black/[0.06]">
              {(
                [
                  {
                    key: "notifyTaskAssigned",
                    title: "Task assignments",
                    desc: "Alert when a task is assigned or priority changes to Urgent.",
                  },
                  {
                    key: "notifyMilestones",
                    title: "Project milestones",
                    desc: "Notify when project milestones or 100% completion are reached.",
                  },
                  {
                    key: "notifyDirectMessages",
                    title: "Direct messages",
                    desc: "Show incoming simulated Inbox messages in the notification bell.",
                  },
                  {
                    key: "notifyWeeklyDigest",
                    title: "Weekly digest summary",
                    desc: "Simulated weekly throughput recap (never sends real email).",
                  },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <p className="font-semibold text-foreground">{item.title}</p>
                    <p className="text-[14px] leading-5 text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    ref={(node) => {
                      notifySwitchRefs.current[item.key] = node
                    }}
                    aria-label={item.title}
                    checked={draft[item.key]}
                    onCheckedChange={(checked) => {
                      setDraft((prev) => ({ ...prev, [item.key]: checked }))
                      updatePreferences({ [item.key]: checked })
                      playSound(
                        checked ? "toggle-on" : "toggle-off",
                        notifySwitchRefs.current[item.key],
                        {
                          label: `${item.title} ${checked ? "on" : "off"}`,
                        },
                      )
                    }}
                  />
                </div>
              ))}
            </div>
          </Surface>
        </TabsContent>

        {/* Sound & Spatial Tab */}
        <TabsContent value="sound">
          <div className="grid max-w-3xl gap-4">
            <Surface variant="default" padding="lg" className="grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {soundOn ? (
                    <Volume2 className="size-5 text-foreground" aria-hidden="true" />
                  ) : (
                    <VolumeX className="size-5 text-muted-foreground" aria-hidden="true" />
                  )}
                  <div>
                    <h2 className="font-semibold text-foreground">Pipiu audio engine</h2>
                    <p className="text-[14px] leading-5 text-muted-foreground">
                      Synced directly with the Pipiu website listening controls.
                    </p>
                  </div>
                </div>
                <Switch
                  ref={soundMasterSwitchRef}
                  aria-label="Enable Pipiu audio feedback"
                  checked={soundOn}
                  onCheckedChange={(checked) => toggleMute(checked, soundMasterSwitchRef.current)}
                />
              </div>

              <SliderField
                id="settings-master-volume"
                label="Master volume"
                valueDisplay={formatPercent(soundOn ? volume : 0)}
                min={0}
                max={100}
                step={5}
                value={Math.round((soundOn ? volume : 0) * 100)}
                onChange={(event) => {
                  setVolumeLevel(Number(event.currentTarget.value) / 100)
                }}
                onPointerUp={(event) => {
                  if (Number(event.currentTarget.value) > 0) {
                    playSound("bubble", event, { label: "Master volume preview" })
                  }
                }}
                rangeText="0 percent to 100 percent"
              />

              <div className="divide-y divide-black/[0.06] border-t border-black/[0.06]">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">Native spatial audio</p>
                      <Badge variant="outline" size="sm" mono>
                        {spatial ? "HRTF on" : "Centered"}
                      </Badge>
                    </div>
                    <p className="text-[14px] leading-5 text-muted-foreground">
                      Localizes every interaction cue horizontally to the clicked control.
                    </p>
                  </div>
                  <Switch
                    ref={spatialSwitchRef}
                    aria-label="Native spatial audio"
                    checked={spatial}
                    onCheckedChange={(checked) =>
                      setSpatialEnabled(checked, spatialSwitchRef.current)
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <p className="font-semibold text-foreground">Soft hover cues</p>
                    <p className="text-[14px] leading-5 text-muted-foreground">
                      Whisper-light mouse hover ticks with cooldowns on primary navigation and
                      cards.
                    </p>
                  </div>
                  <Switch
                    ref={hoverSwitchRef}
                    aria-label="Soft hover cues"
                    checked={draft.soundHoverCues}
                    onCheckedChange={(checked) => {
                      setDraft((prev) => ({ ...prev, soundHoverCues: checked }))
                      updatePreferences({ soundHoverCues: checked })
                      playSound(checked ? "toggle-on" : "toggle-off", hoverSwitchRef.current, {
                        label: `Hover cues ${checked ? "enabled" : "disabled"}`,
                      })
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <p className="font-semibold text-foreground">Milestone &amp; delight cues</p>
                    <p className="text-[14px] leading-5 text-muted-foreground">
                      Play achievement and sparkle accents for Inbox Zero and project completions.
                    </p>
                  </div>
                  <Switch
                    ref={celebrationsSwitchRef}
                    aria-label="Milestone and delight cues"
                    checked={draft.soundCelebrations}
                    onCheckedChange={(checked) => {
                      setDraft((prev) => ({ ...prev, soundCelebrations: checked }))
                      updatePreferences({ soundCelebrations: checked })
                      playSound(
                        checked ? "toggle-on" : "toggle-off",
                        celebrationsSwitchRef.current,
                        {
                          label: `Celebration cues ${checked ? "enabled" : "disabled"}`,
                        },
                      )
                    }}
                  />
                </div>
              </div>
            </Surface>

            {/* Interactive Spatial Audition Strip */}
            <Surface variant="subtle" padding="md" className="grid gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AudioLines className="size-4 text-foreground" aria-hidden="true" />
                  <h3 className="font-semibold text-foreground">Test spatial positioning</h3>
                </div>
                <span className="font-code text-code text-muted-foreground">
                  {spatial ? "Stereo HRTF active" : "Spatial off (centered)"}
                </span>
              </div>
              <p className="text-[14px] leading-5 text-muted-foreground">
                Compare left, center, and right cues with headphones or stereo speakers, then toggle
                Native spatial audio above to hear the difference.
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { label: "Left (-75%)", sound: "pop" as const, x: -0.75 },
                    { label: "Center (0%)", sound: "bubble" as const, x: 0 },
                    { label: "Right (+75%)", sound: "sparkle" as const, x: 0.75 },
                  ] as const
                ).map((pad) => (
                  <Button
                    key={pad.label}
                    type="button"
                    variant="outline"
                    size="md"
                    shape="rounded"
                    className="flex-col gap-0.5 py-2.5"
                    onClick={(event) =>
                      playSound(pad.sound, event, {
                        label: `Spatial test ${pad.label}`,
                        force: true,
                        xOverride: pad.x,
                      })
                    }
                  >
                    <span className="font-semibold text-foreground">{pad.label}</span>
                    <span className="font-code text-[12px] text-muted-foreground">{pad.sound}</span>
                  </Button>
                ))}
              </div>
            </Surface>
          </div>
        </TabsContent>

        {/* Workspace Tab */}
        <TabsContent value="workspace">
          <div className="grid max-w-3xl gap-4">
            <Surface variant="default" padding="lg" className="grid gap-5">
              <div>
                <h2 className="font-semibold text-foreground">Workspace preferences</h2>
                <p className="text-[14px] leading-5 text-muted-foreground">
                  Adjust workspace branding, density, date format, and Inbox simulation behavior.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="settings-ws-name" className="font-semibold text-foreground">
                    Workspace name
                  </label>
                  <Input
                    ref={workspaceRef}
                    id="settings-ws-name"
                    value={draft.workspaceName}
                    aria-invalid={Boolean(errors.workspaceName)}
                    onChange={(event) => {
                      setDraft((prev) => ({ ...prev, workspaceName: event.currentTarget.value }))
                      if (errors.workspaceName)
                        setErrors((p) => ({ ...p, workspaceName: undefined }))
                    }}
                  />
                  {errors.workspaceName && (
                    <p role="alert" className="text-[14px] text-foreground">
                      {errors.workspaceName}
                    </p>
                  )}
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="settings-ws-slug" className="font-semibold text-foreground">
                    Workspace handle
                  </label>
                  <Input
                    id="settings-ws-slug"
                    value={draft.workspaceSlug}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, workspaceSlug: event.currentTarget.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <label htmlFor="settings-density" className="font-semibold text-foreground">
                    Interface density
                  </label>
                  <Select
                    value={draft.density}
                    onValueChange={(value) => {
                      const next = value as DemoPreferences["density"]
                      setDraft((prev) => ({ ...prev, density: next }))
                      updatePreferences({ density: next })
                      playSound("select", undefined, { label: `Density ${next}` })
                    }}
                  >
                    <SelectTrigger id="settings-density">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comfortable">Comfortable</SelectItem>
                      <SelectItem value="compact">Compact</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="settings-date-format" className="font-semibold text-foreground">
                    Date format
                  </label>
                  <Select
                    value={draft.dateFormat}
                    onValueChange={(value) => {
                      const next = value as DemoPreferences["dateFormat"]
                      setDraft((prev) => ({ ...prev, dateFormat: next }))
                      updatePreferences({ dateFormat: next })
                      playSound("select", undefined, { label: `Date format ${next}` })
                    }}
                  >
                    <SelectTrigger id="settings-date-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MMM d, yyyy">Dec 18, 2026</SelectItem>
                      <SelectItem value="yyyy-MM-dd">2026-12-18</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <label htmlFor="settings-default-view" className="font-semibold text-foreground">
                    Default landing view
                  </label>
                  <Select
                    value={draft.defaultSection}
                    onValueChange={(value) => {
                      setDraft((prev) => ({ ...prev, defaultSection: value as DemoSectionId }))
                      playSound("select", undefined, { label: `Default view ${value}` })
                    }}
                  >
                    <SelectTrigger id="settings-default-view">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="overview">Overview</SelectItem>
                      <SelectItem value="projects">Projects</SelectItem>
                      <SelectItem value="tasks">Tasks</SelectItem>
                      <SelectItem value="team">Team</SelectItem>
                      <SelectItem value="inbox">Inbox</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-black/[0.06] pt-4">
                <div>
                  <p className="font-semibold text-foreground">Simulated Inbox replies</p>
                  <p className="text-[14px] leading-5 text-muted-foreground">
                    Receive an automatic local teammate reply (~1s) with the Pipiu receive cue after
                    sending a message.
                  </p>
                </div>
                <Switch
                  ref={autoReplySwitchRef}
                  aria-label="Simulated Inbox replies"
                  checked={draft.inboxAutoReply}
                  onCheckedChange={(checked) => {
                    setDraft((prev) => ({ ...prev, inboxAutoReply: checked }))
                    updatePreferences({ inboxAutoReply: checked })
                    playSound(checked ? "toggle-on" : "toggle-off", autoReplySwitchRef.current, {
                      label: `Inbox auto-replies ${checked ? "on" : "off"}`,
                    })
                  }}
                />
              </div>
            </Surface>

            {/* Demo Session Reset Card */}
            <Surface
              variant="subtle"
              padding="md"
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-semibold text-foreground">Reset demo session</h3>
                <p className="text-[14px] leading-5 text-muted-foreground">
                  Restore all seed projects, tasks, team members, messages, notifications, and
                  preferences.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={(event) => {
                  playSound("warning", event, { label: "Confirm full demo reset" })
                  setResetDemoOpen(true)
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Reset demo
              </Button>
            </Surface>
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={resetDemoOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Cancel full demo reset" })
          setResetDemoOpen(next)
        }}
        title="Reset entire demo?"
        description="All local demo edits across Overview, Projects, Tasks, Team, Inbox, and Settings will be restored to the original seed dataset."
        confirmLabel="Reset demo"
        onConfirm={(event) => {
          setResetDemoOpen(false)
          resetDemo()
          playSound("success", event, { label: "Demo data restored" })
        }}
      />
    </form>
  )
}
