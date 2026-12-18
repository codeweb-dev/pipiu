"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react"
import type { SoundId } from "@pipiu/core"
import { DEMO_CURRENT_USER_ID, SEED_PREFERENCES, createInitialDemoState } from "../../lib/demo/seed"
import type {
  DemoMember,
  DemoMessage,
  DemoNotification,
  DemoPreferences,
  DemoProject,
  DemoState,
  DemoTask,
  DemoToast,
  MemberRole,
  ProjectPriority,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from "../../lib/demo/types"
import { clearDemoSoundTelemetry } from "./sound-telemetry"

type DemoAction =
  | { type: "RESET_DEMO" }
  | { type: "CREATE_PROJECT"; project: DemoProject }
  | { type: "UPDATE_PROJECT"; id: string; patch: Partial<DemoProject> }
  | { type: "TOGGLE_PROJECT_FAVORITE"; id: string }
  | { type: "ARCHIVE_PROJECT"; id: string }
  | { type: "RESTORE_PROJECT"; id: string }
  | { type: "DELETE_PROJECT"; id: string }
  | { type: "TOGGLE_PROJECT_MILESTONE"; projectId: string; milestoneId: string }
  | { type: "ADD_PROJECT_NOTE"; projectId: string; body: string }
  | { type: "CREATE_TASK"; task: DemoTask }
  | { type: "UPDATE_TASK"; id: string; patch: Partial<DemoTask> }
  | { type: "DELETE_TASK"; id: string }
  | { type: "BULK_COMPLETE_TASKS"; ids: string[] }
  | { type: "BULK_DELETE_TASKS"; ids: string[] }
  | { type: "ADD_TASK_COMMENT"; taskId: string; body: string }
  | { type: "INVITE_MEMBER"; member: DemoMember }
  | { type: "UPDATE_MEMBER"; id: string; patch: Partial<DemoMember> }
  | { type: "REMOVE_MEMBER"; id: string }
  | { type: "MARK_MESSAGE_READ"; id: string; read: boolean }
  | { type: "MARK_ALL_MESSAGES_READ" }
  | { type: "TOGGLE_MESSAGE_STAR"; id: string }
  | { type: "ARCHIVE_MESSAGE"; id: string }
  | { type: "RESTORE_MESSAGE"; id: string }
  | { type: "DELETE_MESSAGE"; id: string }
  | { type: "SEND_MESSAGE"; message: DemoMessage }
  | {
      type: "ADD_MESSAGE_REPLY"
      id: string
      reply: DemoMessage["replies"][number]
      markUnread?: boolean
    }
  | { type: "RECEIVE_MESSAGE"; message: DemoMessage }
  | { type: "MARK_NOTIFICATION_READ"; id: string }
  | { type: "MARK_ALL_NOTIFICATIONS_READ" }
  | { type: "DISMISS_NOTIFICATION"; id: string }
  | { type: "PUSH_NOTIFICATION"; notification: DemoNotification }
  | { type: "TOGGLE_ACTIVITY_KUDOS"; id: string }
  | { type: "LOG_ACTIVITY"; action: string; target: string }
  | { type: "UPDATE_PREFERENCES"; patch: Partial<DemoPreferences> }
  | { type: "RESET_PREFERENCES" }

let uidSeq = 1
function nextId(prefix: string): string {
  uidSeq += 1
  return `${prefix}-${uidSeq}`
}

function formatTodayIso(): string {
  return "2026-12-18"
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "KV"
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase()
}

function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "RESET_DEMO":
      return { ...createInitialDemoState(), resetVersion: state.resetVersion + 1 }

    case "CREATE_PROJECT":
      return {
        ...state,
        projects: [action.project, ...state.projects],
        activities: [
          {
            id: nextId("act"),
            actorId: DEMO_CURRENT_USER_ID,
            action: "created project",
            target: action.project.name,
            timestamp: "Just now",
            range: "7d",
            kudos: 1,
            kudosGiven: false,
          },
          ...state.activities,
        ],
      }

    case "UPDATE_PROJECT":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.id ? { ...p, ...action.patch, updatedAt: formatTodayIso() } : p,
        ),
      }

    case "TOGGLE_PROJECT_FAVORITE":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.id ? { ...p, favorite: !p.favorite } : p,
        ),
      }

    case "ARCHIVE_PROJECT":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.id ? { ...p, status: "Archived", updatedAt: formatTodayIso() } : p,
        ),
      }

    case "RESTORE_PROJECT":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.id ? { ...p, status: "Active", updatedAt: formatTodayIso() } : p,
        ),
      }

    case "DELETE_PROJECT":
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.id),
        tasks: state.tasks.filter((t) => t.projectId !== action.id),
      }

    case "TOGGLE_PROJECT_MILESTONE":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.projectId
            ? {
                ...p,
                milestones: p.milestones.map((ms) =>
                  ms.id === action.milestoneId ? { ...ms, completed: !ms.completed } : ms,
                ),
              }
            : p,
        ),
      }

    case "ADD_PROJECT_NOTE":
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.projectId
            ? {
                ...p,
                notes: [
                  {
                    id: nextId("pn"),
                    authorId: DEMO_CURRENT_USER_ID,
                    body: action.body,
                    createdAt: "Just now",
                  },
                  ...p.notes,
                ],
                updatedAt: formatTodayIso(),
              }
            : p,
        ),
      }

    case "CREATE_TASK":
      return {
        ...state,
        tasks: [action.task, ...state.tasks],
        sessionCreatedDelta: state.sessionCreatedDelta + 1,
        sessionCompletedDelta:
          action.task.status === "Done"
            ? state.sessionCompletedDelta + 1
            : state.sessionCompletedDelta,
        activities: [
          {
            id: nextId("act"),
            actorId: DEMO_CURRENT_USER_ID,
            action: "created task",
            target: `${action.task.key} ${action.task.title}`,
            timestamp: "Just now",
            range: "7d",
            kudos: 1,
            kudosGiven: false,
          },
          ...state.activities,
        ],
      }

    case "UPDATE_TASK": {
      const previous = state.tasks.find((t) => t.id === action.id)
      const wasDone = previous?.status === "Done"
      const nextStatus = action.patch.status ?? previous?.status
      const nowDone = nextStatus === "Done"
      const delta = !wasDone && nowDone ? 1 : wasDone && !nowDone ? -1 : 0
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)),
        sessionCompletedDelta: Math.max(0, state.sessionCompletedDelta + delta),
        activities:
          !wasDone && nowDone && previous
            ? [
                {
                  id: nextId("act"),
                  actorId: DEMO_CURRENT_USER_ID,
                  action: "completed",
                  target: `${previous.key} ${action.patch.title ?? previous.title}`,
                  timestamp: "Just now",
                  range: "7d",
                  kudos: 1,
                  kudosGiven: false,
                },
                ...state.activities,
              ]
            : state.activities,
      }
    }

    case "DELETE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.id),
      }

    case "BULK_COMPLETE_TASKS": {
      const idSet = new Set(action.ids)
      let newlyCompleted = 0
      const nextTasks = state.tasks.map((task) => {
        if (!idSet.has(task.id)) return task
        if (task.status !== "Done") newlyCompleted += 1
        return { ...task, status: "Done" as const }
      })
      return {
        ...state,
        tasks: nextTasks,
        sessionCompletedDelta: state.sessionCompletedDelta + newlyCompleted,
      }
    }

    case "BULK_DELETE_TASKS": {
      const idSet = new Set(action.ids)
      return {
        ...state,
        tasks: state.tasks.filter((t) => !idSet.has(t.id)),
      }
    }

    case "ADD_TASK_COMMENT":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  {
                    id: nextId("tc"),
                    authorId: DEMO_CURRENT_USER_ID,
                    body: action.body,
                    createdAt: "Just now",
                  },
                ],
              }
            : t,
        ),
      }

    case "INVITE_MEMBER":
      return {
        ...state,
        members: [...state.members, action.member],
        notifications: [
          {
            id: nextId("n"),
            title: `Invitation simulated for ${action.member.name}`,
            description: `${action.member.email} added as ${action.member.role} (local demo only).`,
            timeLabel: "Just now",
            read: false,
            category: "team",
            href: "/demo/team/",
          },
          ...state.notifications,
        ],
        activities: [
          {
            id: nextId("act"),
            actorId: DEMO_CURRENT_USER_ID,
            action: "simulated invite for",
            target: `${action.member.name} (${action.member.role})`,
            timestamp: "Just now",
            range: "7d",
            kudos: 1,
            kudosGiven: false,
          },
          ...state.activities,
        ],
      }

    case "UPDATE_MEMBER":
      return {
        ...state,
        members: state.members.map((m) =>
          m.id === action.id
            ? {
                ...m,
                ...action.patch,
                initials: action.patch.name ? initialsFromName(action.patch.name) : m.initials,
              }
            : m,
        ),
      }

    case "REMOVE_MEMBER": {
      const fallbackId = state.members.find((m) => m.id !== action.id)?.id ?? DEMO_CURRENT_USER_ID
      return {
        ...state,
        members: state.members.filter((m) => m.id !== action.id),
        tasks: state.tasks.map((t) =>
          t.assigneeId === action.id ? { ...t, assigneeId: fallbackId } : t,
        ),
        projects: state.projects.map((p) => ({
          ...p,
          leadId: p.leadId === action.id ? fallbackId : p.leadId,
          memberIds: p.memberIds.filter((mid) => mid !== action.id),
        })),
      }
    }

    case "MARK_MESSAGE_READ":
      return {
        ...state,
        messages: state.messages.map((m) => (m.id === action.id ? { ...m, read: action.read } : m)),
      }

    case "MARK_ALL_MESSAGES_READ":
      return {
        ...state,
        messages: state.messages.map((m) => (m.folder === "Inbox" ? { ...m, read: true } : m)),
      }

    case "TOGGLE_MESSAGE_STAR":
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.id ? { ...m, starred: !m.starred } : m,
        ),
      }

    case "ARCHIVE_MESSAGE":
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.id ? { ...m, folder: "Archived", read: true } : m,
        ),
      }

    case "RESTORE_MESSAGE":
      return {
        ...state,
        messages: state.messages.map((m) => (m.id === action.id ? { ...m, folder: "Inbox" } : m)),
      }

    case "DELETE_MESSAGE":
      return {
        ...state,
        messages: state.messages.filter((m) => m.id !== action.id),
      }

    case "SEND_MESSAGE":
      return {
        ...state,
        messages: [action.message, ...state.messages],
      }

    case "ADD_MESSAGE_REPLY":
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.id
            ? {
                ...m,
                preview: action.reply.body,
                timestamp: "Just now",
                read: action.markUnread ? false : m.read,
                replies: [...m.replies, action.reply],
              }
            : m,
        ),
      }

    case "RECEIVE_MESSAGE":
      return {
        ...state,
        messages: [action.message, ...state.messages],
        notifications: [
          {
            id: nextId("n"),
            title: `New message from ${action.message.senderName}`,
            description: action.message.subject,
            timeLabel: "Just now",
            read: false,
            category: "message",
            href: "/demo/inbox/",
          },
          ...state.notifications,
        ],
      }

    case "MARK_NOTIFICATION_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n,
        ),
      }

    case "MARK_ALL_NOTIFICATIONS_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      }

    case "DISMISS_NOTIFICATION":
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.id),
      }

    case "PUSH_NOTIFICATION":
      return {
        ...state,
        notifications: [action.notification, ...state.notifications],
      }

    case "TOGGLE_ACTIVITY_KUDOS":
      return {
        ...state,
        activities: state.activities.map((a) =>
          a.id === action.id
            ? {
                ...a,
                kudosGiven: !a.kudosGiven,
                kudos: a.kudosGiven ? Math.max(0, a.kudos - 1) : a.kudos + 1,
              }
            : a,
        ),
      }

    case "LOG_ACTIVITY":
      return {
        ...state,
        activities: [
          {
            id: nextId("act"),
            actorId: DEMO_CURRENT_USER_ID,
            action: action.action,
            target: action.target,
            timestamp: "Just now",
            range: "7d",
            kudos: 1,
            kudosGiven: false,
          },
          ...state.activities,
        ],
      }

    case "UPDATE_PREFERENCES": {
      const nextPrefs = { ...state.preferences, ...action.patch }
      return {
        ...state,
        preferences: nextPrefs,
        members: state.members.map((m) =>
          m.id === DEMO_CURRENT_USER_ID
            ? {
                ...m,
                name: nextPrefs.profileName,
                email: nextPrefs.profileEmail,
                bio: nextPrefs.profileBio,
                initials: initialsFromName(nextPrefs.profileName),
              }
            : m,
        ),
      }
    }

    case "RESET_PREFERENCES":
      return {
        ...state,
        resetVersion: state.resetVersion + 1,
        preferences: { ...SEED_PREFERENCES },
        members: state.members.map((m) =>
          m.id === DEMO_CURRENT_USER_ID
            ? {
                ...m,
                name: SEED_PREFERENCES.profileName,
                email: SEED_PREFERENCES.profileEmail,
                bio: SEED_PREFERENCES.profileBio,
                initials: initialsFromName(SEED_PREFERENCES.profileName),
              }
            : m,
        ),
      }
  }
}

export interface CreateProjectInput {
  name: string
  code: string
  description: string
  status: ProjectStatus
  priority: ProjectPriority
  leadId: string
  dueDate: string
  category: string
  tags: string[]
}

export interface CreateTaskInput {
  title: string
  description: string
  projectId: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: string
  dueDate: string
  tags: string[]
}

export interface InviteMemberInput {
  name: string
  email: string
  role: MemberRole
  department: string
  location: string
  bio: string
}

export interface ComposeMessageInput {
  recipientId: string
  subject: string
  body: string
  tag: DemoMessage["tag"]
}

export interface DemoContextValue {
  state: DemoState
  toasts: readonly DemoToast[]
  commandOpen: boolean
  setCommandOpen: (open: boolean) => void
  inspectorOpen: boolean
  setInspectorOpen: (open: boolean) => void
  selectedProjectId: string | null
  setSelectedProjectId: (id: string | null) => void
  selectedMessageId: string | null
  setSelectedMessageId: (id: string | null) => void
  pushToast: (toast: Omit<DemoToast, "id">) => void
  dismissToast: (id: string) => void
  resetDemo: () => void
  createProject: (input: CreateProjectInput) => DemoProject
  updateProject: (id: string, patch: Partial<DemoProject>) => void
  toggleProjectFavorite: (id: string) => boolean
  archiveProject: (id: string) => void
  restoreProject: (id: string) => void
  deleteProject: (id: string) => void
  toggleProjectMilestone: (projectId: string, milestoneId: string) => boolean
  addProjectNote: (projectId: string, body: string) => void
  createTask: (input: CreateTaskInput) => DemoTask
  updateTask: (
    id: string,
    patch: Partial<DemoTask>,
  ) => { projectCompleted?: boolean; milestoneReached?: boolean }
  deleteTask: (id: string) => void
  bulkCompleteTasks: (ids: string[]) => void
  bulkDeleteTasks: (ids: string[]) => void
  addTaskComment: (taskId: string, body: string) => void
  inviteMember: (input: InviteMemberInput) => DemoMember
  updateMember: (id: string, patch: Partial<DemoMember>) => void
  removeMember: (id: string) => void
  markMessageRead: (id: string, read: boolean) => void
  markAllMessagesRead: () => void
  toggleMessageStar: (id: string) => boolean
  archiveMessage: (id: string) => void
  restoreMessage: (id: string) => void
  deleteMessage: (id: string) => void
  sendMessage: (input: ComposeMessageInput, onSimulatedReply?: () => void) => DemoMessage
  sendReply: (messageId: string, body: string, onSimulatedReply?: () => void) => void
  simulateIncomingMessage: () => DemoMessage
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  dismissNotification: (id: string) => void
  simulateNotification: () => DemoNotification
  toggleActivityKudos: (id: string) => boolean
  updatePreferences: (patch: Partial<DemoPreferences>) => void
  resetPreferences: () => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

const SIMULATED_REPLIES = [
  "Got it, looks good from my side. I'll follow up with an update after QA.",
  "Thanks for the note! I added this to the current sprint review list.",
  "Sounds great. Let's review the updated numbers together tomorrow morning.",
  "Appreciate the quick heads-up. I'll coordinate with the team shortly.",
] as const

const SIMULATED_INCOMING_MESSAGES = [
  {
    senderId: "m-03",
    senderName: "Claire Moreau",
    senderEmail: "claire@kova.example",
    senderInitials: "CM",
    subject: "Updated spacing tokens ready for preview",
    body: "Shared a quick pass on card density and dialog footers. Let me know how the balance feels on smaller screens.",
    tag: "Design" as const,
  },
  {
    senderId: "m-05",
    senderName: "Hannah Lindqvist",
    senderEmail: "hannah@kova.example",
    senderInitials: "HL",
    subject: "Weekly throughput snapshot updated",
    body: "Task cycle time dropped another 6% across active projects this week. Ready to include in Friday's summary.",
    tag: "Engineering" as const,
  },
  {
    senderId: "m-07",
    senderName: "Priya Nair",
    senderEmail: "priya@kova.example",
    senderInitials: "PN",
    subject: "Pilot team signed off onboarding brief",
    body: "All three enterprise pilot leads approved the milestone summary template without revisions.",
    tag: "Customer" as const,
  },
] as const

const SIMULATED_ALERTS = [
  {
    title: "Milestone completed in KVA-01",
    description: "Claire Moreau verified keyboard focus states across all dialogs.",
    category: "project" as const,
    href: "/demo/projects/",
  },
  {
    title: "Task moved to In Review",
    description: "Tomasz Zielinski flagged KVA-102 for final accessibility check.",
    category: "task" as const,
    href: "/demo/tasks/",
  },
  {
    title: "Weekly digest preview ready",
    description: "Cycle time improved 14% across active Kova workspace sprints.",
    category: "system" as const,
    href: "/demo/",
  },
] as const

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, undefined, createInitialDemoState)
  const [toasts, setToasts] = useState<DemoToast[]>([])
  const [commandOpen, setCommandOpen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>("msg-01")

  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const toastTimersRef = useRef<Map<string, number>>(new Map())
  const replyTimersRef = useRef<Set<number>>(new Set())
  const incomingIndexRef = useRef(0)
  const alertIndexRef = useRef(0)
  const replyIndexRef = useRef(0)
  const completedInSessionRef = useRef(0)

  const clearPendingTimers = useCallback(() => {
    for (const timer of toastTimersRef.current.values()) {
      window.clearTimeout(timer)
    }
    toastTimersRef.current.clear()
    for (const timer of replyTimersRef.current) {
      window.clearTimeout(timer)
    }
    replyTimersRef.current.clear()
  }, [])

  useEffect(() => clearPendingTimers, [clearPendingTimers])

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      toastTimersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback((toast: Omit<DemoToast, "id">) => {
    const id = nextId("toast")
    const entry: DemoToast = { ...toast, id }
    setToasts((prev) => [...prev.slice(-3), entry])
    const isSticky = toast.sticky || toast.tone === "error"
    if (!isSticky) {
      const timer = window.setTimeout(() => {
        toastTimersRef.current.delete(id)
        setToasts((prev) => prev.filter((item) => item.id !== id))
      }, 4200)
      toastTimersRef.current.set(id, timer)
    }
  }, [])

  const resetDemo = useCallback(() => {
    clearPendingTimers()
    clearDemoSoundTelemetry()
    completedInSessionRef.current = 0
    setSelectedProjectId(null)
    setSelectedMessageId("msg-01")
    setToasts([])
    dispatch({ type: "RESET_DEMO" })
    pushToast({
      title: "Demo data restored",
      description:
        "All projects, tasks, team members, messages, and preferences reset to seed state.",
      tone: "success",
      soundId: "success",
    })
  }, [clearPendingTimers, pushToast])

  const createProject = useCallback((input: CreateProjectInput) => {
    const project: DemoProject = {
      id: nextId("p"),
      code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      description: input.description.trim(),
      status: input.status,
      priority: input.priority,
      leadId: input.leadId,
      memberIds: Array.from(new Set([input.leadId, DEMO_CURRENT_USER_ID])),
      dueDate: input.dueDate,
      updatedAt: formatTodayIso(),
      category: input.category.trim() || "Product",
      favorite: false,
      tags: input.tags,
      milestones: [
        {
          id: nextId("ms"),
          title: "Kickoff brief and scope alignment",
          completed: true,
          dueDate: formatTodayIso(),
        },
        {
          id: nextId("ms"),
          title: "Deliver first review build",
          completed: false,
          dueDate: input.dueDate,
        },
      ],
      notes: [],
    }
    dispatch({ type: "CREATE_PROJECT", project })
    return project
  }, [])

  const updateProject = useCallback((id: string, patch: Partial<DemoProject>) => {
    dispatch({ type: "UPDATE_PROJECT", id, patch })
  }, [])

  const toggleProjectFavorite = useCallback((id: string) => {
    const current = stateRef.current.projects.find((p) => p.id === id)
    const nextFavorite = !(current?.favorite ?? false)
    dispatch({ type: "TOGGLE_PROJECT_FAVORITE", id })
    return nextFavorite
  }, [])

  const archiveProject = useCallback((id: string) => {
    dispatch({ type: "ARCHIVE_PROJECT", id })
  }, [])

  const restoreProject = useCallback((id: string) => {
    dispatch({ type: "RESTORE_PROJECT", id })
  }, [])

  const deleteProject = useCallback((id: string) => {
    setSelectedProjectId((current) => (current === id ? null : current))
    dispatch({ type: "DELETE_PROJECT", id })
  }, [])

  const toggleProjectMilestone = useCallback((projectId: string, milestoneId: string) => {
    const project = stateRef.current.projects.find((p) => p.id === projectId)
    const target = project?.milestones.find((m) => m.id === milestoneId)
    const nextCompleted = !(target?.completed ?? false)
    dispatch({ type: "TOGGLE_PROJECT_MILESTONE", projectId, milestoneId })
    return nextCompleted
  }, [])

  const addProjectNote = useCallback((projectId: string, body: string) => {
    dispatch({ type: "ADD_PROJECT_NOTE", projectId, body: body.trim() })
  }, [])

  const createTask = useCallback((input: CreateTaskInput) => {
    const currentCount = stateRef.current.tasks.length + 101 + uidSeq
    const task: DemoTask = {
      id: nextId("t"),
      key: `KVA-${currentCount}`,
      title: input.title.trim(),
      description: input.description.trim(),
      projectId: input.projectId,
      status: input.status,
      priority: input.priority,
      assigneeId: input.assigneeId,
      dueDate: input.dueDate,
      createdAt: formatTodayIso(),
      tags: input.tags,
      comments: [],
    }
    dispatch({ type: "CREATE_TASK", task })
    return task
  }, [])

  const updateTask = useCallback((id: string, patch: Partial<DemoTask>) => {
    const current = stateRef.current.tasks.find((t) => t.id === id)
    const wasDone = current?.status === "Done"
    const nowDone = (patch.status ?? current?.status) === "Done"
    dispatch({ type: "UPDATE_TASK", id, patch })

    if (!wasDone && nowDone && current) {
      completedInSessionRef.current += 1
      const projectTasks = stateRef.current.tasks.filter((t) => t.projectId === current.projectId)
      const otherAllDone = projectTasks.filter((t) => t.id !== id).every((t) => t.status === "Done")
      const projectCompleted = projectTasks.length > 0 && otherAllDone
      const milestoneReached = completedInSessionRef.current === 3
      return { projectCompleted, milestoneReached }
    }
    return {}
  }, [])

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: "DELETE_TASK", id })
  }, [])

  const bulkCompleteTasks = useCallback((ids: string[]) => {
    dispatch({ type: "BULK_COMPLETE_TASKS", ids })
  }, [])

  const bulkDeleteTasks = useCallback((ids: string[]) => {
    dispatch({ type: "BULK_DELETE_TASKS", ids })
  }, [])

  const addTaskComment = useCallback((taskId: string, body: string) => {
    dispatch({ type: "ADD_TASK_COMMENT", taskId, body: body.trim() })
  }, [])

  const inviteMember = useCallback((input: InviteMemberInput) => {
    const member: DemoMember = {
      id: nextId("m"),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      role: input.role,
      status: "Invited",
      department: input.department.trim() || "Product",
      location: input.location.trim() || "Remote",
      initials: initialsFromName(input.name),
      joinedAt: formatTodayIso(),
      bio: input.bio.trim() || "Invited during local interactive demo session.",
    }
    dispatch({ type: "INVITE_MEMBER", member })
    return member
  }, [])

  const updateMember = useCallback((id: string, patch: Partial<DemoMember>) => {
    dispatch({ type: "UPDATE_MEMBER", id, patch })
  }, [])

  const removeMember = useCallback((id: string) => {
    dispatch({ type: "REMOVE_MEMBER", id })
  }, [])

  const markMessageRead = useCallback((id: string, read: boolean) => {
    dispatch({ type: "MARK_MESSAGE_READ", id, read })
  }, [])

  const markAllMessagesRead = useCallback(() => {
    dispatch({ type: "MARK_ALL_MESSAGES_READ" })
  }, [])

  const toggleMessageStar = useCallback((id: string) => {
    const msg = stateRef.current.messages.find((m) => m.id === id)
    const nextStarred = !(msg?.starred ?? false)
    dispatch({ type: "TOGGLE_MESSAGE_STAR", id })
    return nextStarred
  }, [])

  const archiveMessage = useCallback((id: string) => {
    dispatch({ type: "ARCHIVE_MESSAGE", id })
  }, [])

  const restoreMessage = useCallback((id: string) => {
    dispatch({ type: "RESTORE_MESSAGE", id })
  }, [])

  const deleteMessage = useCallback((id: string) => {
    setSelectedMessageId((current) => (current === id ? null : current))
    dispatch({ type: "DELETE_MESSAGE", id })
  }, [])

  const scheduleSimulatedReply = useCallback(
    (
      messageId: string,
      responderName: string,
      responderInitials: string,
      onSimulatedReply?: () => void,
    ) => {
      if (!stateRef.current.preferences.inboxAutoReply) return
      const timer = window.setTimeout(() => {
        replyTimersRef.current.delete(timer)
        const replyText =
          SIMULATED_REPLIES[replyIndexRef.current % SIMULATED_REPLIES.length] ??
          SIMULATED_REPLIES[0]
        replyIndexRef.current += 1
        dispatch({
          type: "ADD_MESSAGE_REPLY",
          id: messageId,
          reply: {
            id: nextId("r"),
            senderName: responderName,
            senderInitials: responderInitials,
            body: replyText,
            timestamp: "Just now · Simulated reply",
          },
        })
        onSimulatedReply?.()
      }, 950)
      replyTimersRef.current.add(timer)
    },
    [],
  )

  const sendMessage = useCallback(
    (input: ComposeMessageInput, onSimulatedReply?: () => void) => {
      const recipient =
        stateRef.current.members.find((m) => m.id === input.recipientId) ??
        stateRef.current.members[1]
      const currentUserName = stateRef.current.preferences.profileName
      const currentUserEmail = stateRef.current.preferences.profileEmail
      const message: DemoMessage = {
        id: nextId("msg"),
        subject: input.subject.trim(),
        senderId: DEMO_CURRENT_USER_ID,
        senderName: currentUserName,
        senderEmail: currentUserEmail,
        senderInitials: initialsFromName(currentUserName),
        recipientName: recipient?.name ?? "Workspace Team",
        folder: "Sent",
        read: true,
        starred: false,
        preview: input.body.trim(),
        timestamp: "Just now",
        tag: input.tag,
        replies: [
          {
            id: nextId("r"),
            senderName: currentUserName,
            senderInitials: initialsFromName(currentUserName),
            body: input.body.trim(),
            timestamp: "Just now",
            fromCurrentUser: true,
          },
        ],
      }
      dispatch({ type: "SEND_MESSAGE", message })
      if (recipient) {
        scheduleSimulatedReply(message.id, recipient.name, recipient.initials, onSimulatedReply)
      }
      return message
    },
    [scheduleSimulatedReply],
  )

  const sendReply = useCallback(
    (messageId: string, body: string, onSimulatedReply?: () => void) => {
      const currentUserName = stateRef.current.preferences.profileName
      const existing = stateRef.current.messages.find((m) => m.id === messageId)
      dispatch({
        type: "ADD_MESSAGE_REPLY",
        id: messageId,
        reply: {
          id: nextId("r"),
          senderName: currentUserName,
          senderInitials: initialsFromName(currentUserName),
          body: body.trim(),
          timestamp: "Just now",
          fromCurrentUser: true,
        },
      })
      if (existing && existing.senderId !== DEMO_CURRENT_USER_ID) {
        scheduleSimulatedReply(
          messageId,
          existing.senderName,
          existing.senderInitials,
          onSimulatedReply,
        )
      }
    },
    [scheduleSimulatedReply],
  )

  const simulateIncomingMessage = useCallback(() => {
    const sample =
      SIMULATED_INCOMING_MESSAGES[incomingIndexRef.current % SIMULATED_INCOMING_MESSAGES.length] ??
      SIMULATED_INCOMING_MESSAGES[0]
    incomingIndexRef.current += 1
    const message: DemoMessage = {
      id: nextId("msg"),
      subject: sample.subject,
      senderId: sample.senderId,
      senderName: sample.senderName,
      senderEmail: sample.senderEmail,
      senderInitials: sample.senderInitials,
      recipientName: stateRef.current.preferences.profileName,
      folder: "Inbox",
      read: false,
      starred: false,
      preview: sample.body,
      timestamp: "Just now",
      tag: sample.tag,
      replies: [
        {
          id: nextId("r"),
          senderName: sample.senderName,
          senderInitials: sample.senderInitials,
          body: sample.body,
          timestamp: "Just now · Simulated",
        },
      ],
    }
    dispatch({ type: "RECEIVE_MESSAGE", message })
    return message
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    dispatch({ type: "MARK_NOTIFICATION_READ", id })
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    dispatch({ type: "MARK_ALL_NOTIFICATIONS_READ" })
  }, [])

  const dismissNotification = useCallback((id: string) => {
    dispatch({ type: "DISMISS_NOTIFICATION", id })
  }, [])

  const simulateNotification = useCallback(() => {
    const sample =
      SIMULATED_ALERTS[alertIndexRef.current % SIMULATED_ALERTS.length] ?? SIMULATED_ALERTS[0]
    alertIndexRef.current += 1
    const notification: DemoNotification = {
      id: nextId("n"),
      title: sample.title,
      description: sample.description,
      timeLabel: "Just now",
      read: false,
      category: sample.category,
      href: sample.href,
    }
    dispatch({ type: "PUSH_NOTIFICATION", notification })
    return notification
  }, [])

  const toggleActivityKudos = useCallback((id: string) => {
    const target = stateRef.current.activities.find((a) => a.id === id)
    const nextGiven = !(target?.kudosGiven ?? false)
    dispatch({ type: "TOGGLE_ACTIVITY_KUDOS", id })
    return nextGiven
  }, [])

  const updatePreferences = useCallback((patch: Partial<DemoPreferences>) => {
    dispatch({ type: "UPDATE_PREFERENCES", patch })
  }, [])

  const resetPreferences = useCallback(() => {
    dispatch({ type: "RESET_PREFERENCES" })
  }, [])

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      toasts,
      commandOpen,
      setCommandOpen,
      inspectorOpen,
      setInspectorOpen,
      selectedProjectId,
      setSelectedProjectId,
      selectedMessageId,
      setSelectedMessageId,
      pushToast,
      dismissToast,
      resetDemo,
      createProject,
      updateProject,
      toggleProjectFavorite,
      archiveProject,
      restoreProject,
      deleteProject,
      toggleProjectMilestone,
      addProjectNote,
      createTask,
      updateTask,
      deleteTask,
      bulkCompleteTasks,
      bulkDeleteTasks,
      addTaskComment,
      inviteMember,
      updateMember,
      removeMember,
      markMessageRead,
      markAllMessagesRead,
      toggleMessageStar,
      archiveMessage,
      restoreMessage,
      deleteMessage,
      sendMessage,
      sendReply,
      simulateIncomingMessage,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
      simulateNotification,
      toggleActivityKudos,
      updatePreferences,
      resetPreferences,
    }),
    [
      state,
      toasts,
      commandOpen,
      inspectorOpen,
      selectedProjectId,
      selectedMessageId,
      pushToast,
      dismissToast,
      resetDemo,
      createProject,
      updateProject,
      toggleProjectFavorite,
      archiveProject,
      restoreProject,
      deleteProject,
      toggleProjectMilestone,
      addProjectNote,
      createTask,
      updateTask,
      deleteTask,
      bulkCompleteTasks,
      bulkDeleteTasks,
      addTaskComment,
      inviteMember,
      updateMember,
      removeMember,
      markMessageRead,
      markAllMessagesRead,
      toggleMessageStar,
      archiveMessage,
      restoreMessage,
      deleteMessage,
      sendMessage,
      sendReply,
      simulateIncomingMessage,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
      simulateNotification,
      toggleActivityKudos,
      updatePreferences,
      resetPreferences,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider")
  return ctx
}

export type DemoSoundId = SoundId
