import type { SoundId } from "@pipiu/core"

export type DemoSectionId = "overview" | "projects" | "tasks" | "team" | "inbox" | "settings"

export type MemberRole = "Owner" | "Admin" | "Designer" | "Engineer" | "Operations"
export type MemberStatus = "Active" | "Invited" | "Away"

export interface DemoMember {
  id: string
  name: string
  email: string
  role: MemberRole
  status: MemberStatus
  department: string
  location: string
  initials: string
  joinedAt: string
  bio: string
}

export type ProjectStatus = "Active" | "Planning" | "Review" | "Completed" | "Archived"
export type ProjectPriority = "High" | "Medium" | "Low"

export interface ProjectMilestone {
  id: string
  title: string
  completed: boolean
  dueDate: string
}

export interface ProjectNote {
  id: string
  authorId: string
  body: string
  createdAt: string
}

export interface DemoProject {
  id: string
  code: string
  name: string
  description: string
  status: ProjectStatus
  priority: ProjectPriority
  leadId: string
  memberIds: string[]
  dueDate: string
  updatedAt: string
  category: string
  favorite: boolean
  tags: string[]
  milestones: ProjectMilestone[]
  notes: ProjectNote[]
}

export type TaskStatus = "Todo" | "In Progress" | "In Review" | "Done"
export type TaskPriority = "Urgent" | "High" | "Medium" | "Low"

export interface TaskComment {
  id: string
  authorId: string
  body: string
  createdAt: string
}

export interface DemoTask {
  id: string
  key: string
  title: string
  description: string
  projectId: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: string
  dueDate: string
  createdAt: string
  tags: string[]
  comments: TaskComment[]
}

export type MessageFolder = "Inbox" | "Sent" | "Archived"

export interface MessageReply {
  id: string
  senderName: string
  senderInitials: string
  body: string
  timestamp: string
  fromCurrentUser?: boolean
}

export interface DemoMessage {
  id: string
  subject: string
  senderId?: string
  senderName: string
  senderEmail: string
  senderInitials: string
  recipientName: string
  folder: MessageFolder
  read: boolean
  starred: boolean
  preview: string
  timestamp: string
  tag: "Product" | "Design" | "Engineering" | "Operations" | "Customer"
  replies: MessageReply[]
}

export type NotificationCategory = "task" | "project" | "team" | "message" | "system"

export interface DemoNotification {
  id: string
  title: string
  description: string
  timeLabel: string
  read: boolean
  category: NotificationCategory
  href: string
}

export type DateRangePreset = "7d" | "30d" | "90d"

export interface DemoActivityItem {
  id: string
  actorId: string
  action: string
  target: string
  timestamp: string
  range: DateRangePreset
  kudos: number
  kudosGiven: boolean
}

export interface DemoChartPoint {
  label: string
  completed: number
  created: number
  focusHours: number
}

export interface DemoPreferences {
  profileName: string
  profileEmail: string
  profileRole: string
  profileTimezone: string
  profileBio: string
  workspaceName: string
  workspaceSlug: string
  defaultSection: DemoSectionId
  density: "comfortable" | "compact"
  dateFormat: "MMM d, yyyy" | "yyyy-MM-dd"
  notifyTaskAssigned: boolean
  notifyMilestones: boolean
  notifyDirectMessages: boolean
  notifyWeeklyDigest: boolean
  soundHoverCues: boolean
  soundCelebrations: boolean
  inboxAutoReply: boolean
}

export interface DemoToast {
  id: string
  title: string
  description?: string
  tone: "default" | "success" | "warning" | "error" | "achievement"
  soundId?: SoundId
  sticky?: boolean
}

export interface DemoSoundTelemetry {
  soundId: SoundId
  label: string
  x: number
  y: number
  at: number
}

export interface DemoState {
  projects: DemoProject[]
  tasks: DemoTask[]
  members: DemoMember[]
  messages: DemoMessage[]
  notifications: DemoNotification[]
  activities: DemoActivityItem[]
  preferences: DemoPreferences
  sessionCompletedDelta: number
  sessionCreatedDelta: number
  resetVersion: number
}
