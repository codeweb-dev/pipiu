"use client"

import { useMemo, useRef, useState } from "react"
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CheckCheck,
  Chip,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Heart,
  IconButton,
  Inbox,
  Input,
  Mail,
  MailOpen,
  Plus,
  Reply,
  Search,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Send,
  Surface,
  Textarea,
  Trash2,
  X,
  cn,
} from "@pipiu/ui"
import { DEMO_CURRENT_USER_ID } from "../../lib/demo/seed"
import type { DemoMessage } from "../../lib/demo/types"
import { useDemo } from "./demo-context"
import { ConfirmDialog, DemoEmptyState, DemoPagination } from "./demo-helpers"
import { useDemoSound } from "./use-demo-sound"

type InboxFilter = "Inbox" | "Unread" | "Starred" | "Sent" | "Archived"
const TAG_OPTIONS: readonly DemoMessage["tag"][] = [
  "Product",
  "Design",
  "Engineering",
  "Operations",
  "Customer",
]
const PAGE_SIZE = 8

export function InboxPage() {
  const {
    state,
    selectedMessageId,
    setSelectedMessageId,
    markMessageRead,
    markAllMessagesRead,
    toggleMessageStar,
    archiveMessage,
    restoreMessage,
    deleteMessage,
    sendMessage,
    sendReply,
    simulateIncomingMessage,
    pushToast,
  } = useDemo()

  const { playSound } = useDemoSound({
    hoverEnabled: state.preferences.soundHoverCues,
    celebrationsEnabled: state.preferences.soundCelebrations,
  })

  const [folderFilter, setFolderFilter] = useState<InboxFilter>("Inbox")
  const [tagFilter, setTagFilter] = useState<"All" | DemoMessage["tag"]>("All")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  // Reply state
  const [replyDraft, setReplyDraft] = useState("")
  const [replyError, setReplyError] = useState("")

  // Compose modal state
  const [composeOpen, setComposeOpen] = useState(false)
  const [recipientId, setRecipientId] = useState(
    state.members.find((m) => m.id !== DEMO_CURRENT_USER_ID)?.id ?? "m-02",
  )
  const [composeSubject, setComposeSubject] = useState("")
  const [composeTag, setComposeTag] = useState<DemoMessage["tag"]>("Product")
  const [composeBody, setComposeBody] = useState("")
  const [composeErrors, setComposeErrors] = useState<{ subject?: string; body?: string }>({})
  const subjectInputRef = useRef<HTMLInputElement>(null)
  const bodyInputRef = useRef<HTMLTextAreaElement>(null)

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<DemoMessage | null>(null)

  const unreadCount = useMemo(
    () => state.messages.filter((m) => m.folder === "Inbox" && !m.read).length,
    [state.messages],
  )

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.messages.filter((msg) => {
      if (folderFilter === "Inbox" && msg.folder !== "Inbox") return false
      if (folderFilter === "Unread" && (msg.folder !== "Inbox" || msg.read)) return false
      if (folderFilter === "Starred" && !msg.starred) return false
      if (folderFilter === "Sent" && msg.folder !== "Sent") return false
      if (folderFilter === "Archived" && msg.folder !== "Archived") return false
      if (tagFilter !== "All" && msg.tag !== tagFilter) return false
      if (!q) return true
      return (
        msg.subject.toLowerCase().includes(q) ||
        msg.senderName.toLowerCase().includes(q) ||
        msg.preview.toLowerCase().includes(q)
      )
    })
  }, [folderFilter, search, state.messages, tagFilter])

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedMessages = useMemo(
    () => filteredMessages.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMessages, safePage],
  )

  const activeMessage = useMemo(
    () =>
      selectedMessageId ? (state.messages.find((m) => m.id === selectedMessageId) ?? null) : null,
    [selectedMessageId, state.messages],
  )

  function openMessage(msg: DemoMessage, event: React.MouseEvent<HTMLElement>) {
    const wasUnread = !msg.read
    setSelectedMessageId(msg.id)
    setReplyDraft("")
    setReplyError("")
    if (wasUnread) {
      markMessageRead(msg.id, true)
    }
    playSound("message", event, {
      label: wasUnread
        ? `Opened unread thread: ${msg.subject}`
        : `Opened conversation: ${msg.subject}`,
    })
  }

  function handleSendReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeMessage) return
    if (!replyDraft.trim()) {
      setReplyError("Write a reply before sending.")
      playSound("warning", event.currentTarget, { label: "Empty reply validation" })
      return
    }
    const targetName = activeMessage.senderName
    sendReply(activeMessage.id, replyDraft, () => {
      playSound("receive", undefined, { label: `Simulated reply from ${targetName}` })
      pushToast({
        title: `Reply from ${targetName}`,
        description: "Simulated local teammate response received.",
        tone: "default",
        soundId: "receive",
      })
    })
    setReplyDraft("")
    setReplyError("")
    playSound("send", event.currentTarget, { label: "Sent simulated reply" })
  }

  function handleComposeSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: { subject?: string; body?: string } = {}
    if (composeSubject.trim().length < 2) nextErrors.subject = "Add a subject line."
    if (composeBody.trim().length < 4) nextErrors.body = "Enter a message body."

    if (Object.keys(nextErrors).length > 0) {
      setComposeErrors(nextErrors)
      playSound("warning", event.currentTarget, { label: "Compose validation failed" })
      if (nextErrors.subject) subjectInputRef.current?.focus()
      else if (nextErrors.body) bodyInputRef.current?.focus()
      return
    }

    const recipient = state.members.find((m) => m.id === recipientId)
    const sent = sendMessage(
      {
        recipientId,
        subject: composeSubject,
        body: composeBody,
        tag: composeTag,
      },
      () => {
        playSound("receive", undefined, {
          label: `Simulated reply from ${recipient?.name ?? "teammate"}`,
        })
        pushToast({
          title: `Reply from ${recipient?.name ?? "teammate"}`,
          description: `Re: ${composeSubject.trim()}`,
          tone: "default",
          soundId: "receive",
        })
      },
    )

    setComposeOpen(false)
    setComposeSubject("")
    setComposeBody("")
    setComposeErrors({})
    setFolderFilter("Sent")
    setSelectedMessageId(sent.id)
    playSound("send", event.currentTarget, { label: `Sent message to ${sent.recipientName}` })
    pushToast({
      title: "Message sent locally",
      description: state.preferences.inboxAutoReply
        ? `Sent to ${sent.recipientName}. Simulated reply arriving shortly.`
        : `Saved in Sent folder (local demo only).`,
      tone: "success",
      soundId: "send",
    })
  }

  return (
    <div className="grid gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 tabIndex={-1} className="font-semibold text-foreground">
            Inbox
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            {unreadCount} unread · all messages stay strictly inside local demo state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            shape="rounded"
            onClick={(event) => {
              const incoming = simulateIncomingMessage()
              setFolderFilter("Inbox")
              setPage(1)
              playSound("receive", event, { label: `Received message from ${incoming.senderName}` })
              pushToast({
                title: `New message from ${incoming.senderName}`,
                description: incoming.subject,
                tone: "default",
                soundId: "receive",
              })
            }}
          >
            <Mail className="size-4" aria-hidden="true" />
            Simulate incoming
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              shape="rounded"
              onClick={(event) => {
                markAllMessagesRead()
                playSound("sparkle", event, { label: "Inbox zero: all marked read" })
                pushToast({
                  title: "Inbox zero",
                  description: "All inbox threads marked as read.",
                  tone: "achievement",
                  soundId: "sparkle",
                })
              }}
            >
              <CheckCheck className="size-4" aria-hidden="true" />
              Mark all read
            </Button>
          )}
          <Button
            variant="default"
            size="sm"
            shape="rounded"
            onClick={(event) => {
              setComposeErrors({})
              playSound("pop", event, { label: "Open compose dialog" })
              setComposeOpen(true)
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Compose
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <Surface variant="default" padding="sm" className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              size="sm"
              surface="subtle"
              value={search}
              aria-label="Search inbox messages"
              placeholder="Search messages by subject, sender, or preview…"
              className="pr-9 pl-9"
              onChange={(event) => {
                setSearch(event.currentTarget.value)
                setPage(1)
              }}
            />
            {search && (
              <button
                type="button"
                aria-label="Clear inbox search"
                onClick={(event) => {
                  setSearch("")
                  setPage(1)
                  playSound("deselect", event, { label: "Cleared inbox search" })
                }}
                className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-[#EAEAEA] hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="w-full sm:w-44">
            <Select
              value={tagFilter}
              onValueChange={(value) => {
                setTagFilter(value as "All" | DemoMessage["tag"])
                setPage(1)
                playSound("select", undefined, { label: `Inbox tag ${value}` })
              }}
            >
              <SelectTrigger size="sm" aria-label="Filter by topic">
                <SelectValue placeholder="Topic" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All topics</SelectItem>
                {TAG_OPTIONS.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Inbox folder">
          {(["Inbox", "Unread", "Starred", "Sent", "Archived"] as const).map((tab) => (
            <Chip
              key={tab}
              size="sm"
              active={folderFilter === tab}
              onClick={(event) => {
                setFolderFilter(tab)
                setPage(1)
                playSound("tap", event, { label: `Inbox view: ${tab}` })
              }}
            >
              <span>{tab}</span>
              {tab === "Unread" && unreadCount > 0 && (
                <span className="font-code text-[12px] opacity-80">{unreadCount}</span>
              )}
            </Chip>
          ))}
        </div>
      </Surface>

      {/* Split Pane Inbox + Conversation Detail */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Message List */}
        <Surface
          variant="default"
          padding="none"
          className={cn(
            "overflow-hidden lg:col-span-5",
            activeMessage ? "hidden lg:block" : "block",
          )}
        >
          {paginatedMessages.length === 0 ? (
            <div className="p-6">
              <DemoEmptyState
                icon={<Inbox className="size-5" aria-hidden="true" />}
                title="No messages in this view"
                description="Switch folders, clear filters, or simulate an incoming message."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    shape="rounded"
                    onClick={(event) => {
                      setFolderFilter("Inbox")
                      setTagFilter("All")
                      setSearch("")
                      setPage(1)
                      playSound("back", event, { label: "Reset inbox filters" })
                    }}
                  >
                    Show Inbox
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <div className="divide-y divide-black/[0.06]">
                {paginatedMessages.map((msg) => {
                  const isSelected = activeMessage?.id === msg.id
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex items-start gap-2 px-3.5 py-3 transition-colors",
                        isSelected ? "bg-[#F2F2F2]" : "hover:bg-[#FAFAFA]",
                      )}
                    >
                      <button
                        type="button"
                        onClick={(event) => openMessage(msg, event)}
                        className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                      >
                        <Avatar className="mt-0.5 size-8 shrink-0">
                          <AvatarFallback className="text-[11px] font-semibold">
                            {msg.senderInitials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="inline-flex min-w-0 items-center gap-1.5">
                              {!msg.read && (
                                <span
                                  aria-label="Unread"
                                  className="size-2 shrink-0 rounded-full bg-foreground"
                                />
                              )}
                              <span
                                className={cn(
                                  "truncate text-[15px] leading-5",
                                  !msg.read
                                    ? "font-semibold text-foreground"
                                    : "font-medium text-secondary-text",
                                )}
                              >
                                {msg.folder === "Sent"
                                  ? `To: ${msg.recipientName}`
                                  : msg.senderName}
                              </span>
                            </span>
                            <span className="shrink-0 font-code text-[12px] text-muted-foreground">
                              {msg.timestamp}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "mt-0.5 block truncate text-[15px] leading-5",
                              !msg.read
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground",
                            )}
                          >
                            {msg.subject}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-[14px] leading-5 text-muted-foreground">
                            {msg.preview}
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={msg.starred ? "Remove star" : "Star conversation"}
                        aria-pressed={msg.starred}
                        onClick={(event) => {
                          const nextStar = toggleMessageStar(msg.id)
                          playSound(nextStar ? "heart" : "deselect", event, {
                            label: nextStar ? "Starred conversation" : "Unstarred conversation",
                          })
                        }}
                        className="mt-0.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#EAEAEA] hover:text-foreground"
                      >
                        <Heart
                          className={cn(
                            "size-3.5",
                            msg.starred && "fill-foreground text-foreground",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  )
                })}
              </div>
              <DemoPagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredMessages.length}
                pageSize={PAGE_SIZE}
                itemLabel="messages"
                onPageChange={(nextPage, event) => {
                  const directionCue = nextPage < safePage ? "back" : "swipe"
                  setPage(nextPage)
                  playSound(directionCue, event, { label: `Inbox page ${nextPage}` })
                }}
              />
            </>
          )}
        </Surface>

        {/* Conversation Detail Pane */}
        <Surface
          variant="default"
          padding="none"
          className={cn(
            "flex min-h-[460px] flex-col overflow-hidden lg:col-span-7",
            activeMessage ? "flex" : "hidden lg:flex",
          )}
        >
          {activeMessage ? (
            <>
              {/* Conversation Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <IconButton
                    size="sm"
                    variant="ghost"
                    aria-label="Close conversation"
                    onClick={(event) => {
                      playSound("close", event, { label: "Closed conversation" })
                      setSelectedMessageId(null)
                    }}
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </IconButton>
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-foreground">
                      {activeMessage.subject}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-[14px] text-muted-foreground">
                      <span>{activeMessage.senderName}</span>
                      <Badge variant="subtle" size="sm">
                        {activeMessage.tag}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <IconButton
                    size="sm"
                    variant="ghost"
                    aria-label={activeMessage.read ? "Mark as unread" : "Mark as read"}
                    onClick={(event) => {
                      const nextRead = !activeMessage.read
                      markMessageRead(activeMessage.id, nextRead)
                      playSound(nextRead ? "select" : "deselect", event, {
                        label: nextRead ? "Marked thread read" : "Marked thread unread",
                      })
                    }}
                  >
                    {activeMessage.read ? (
                      <Mail className="size-4" aria-hidden="true" />
                    ) : (
                      <MailOpen className="size-4" aria-hidden="true" />
                    )}
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    aria-label={activeMessage.starred ? "Remove star" : "Star conversation"}
                    aria-pressed={activeMessage.starred}
                    onClick={(event) => {
                      const nextStar = toggleMessageStar(activeMessage.id)
                      playSound(nextStar ? "heart" : "deselect", event, {
                        label: nextStar ? "Starred thread" : "Unstarred thread",
                      })
                    }}
                  >
                    <Heart
                      className={cn(
                        "size-4",
                        activeMessage.starred && "fill-foreground text-foreground",
                      )}
                      aria-hidden="true"
                    />
                  </IconButton>
                  {activeMessage.folder === "Archived" ? (
                    <IconButton
                      size="sm"
                      variant="ghost"
                      aria-label="Restore to Inbox"
                      onClick={(event) => {
                        restoreMessage(activeMessage.id)
                        playSound("swipe", event, { label: "Restored message to Inbox" })
                        pushToast({
                          title: "Moved back to Inbox",
                          tone: "default",
                          soundId: "swipe",
                        })
                      }}
                    >
                      <ArchiveRestore className="size-4" aria-hidden="true" />
                    </IconButton>
                  ) : (
                    <IconButton
                      size="sm"
                      variant="ghost"
                      aria-label="Archive conversation"
                      onClick={(event) => {
                        archiveMessage(activeMessage.id)
                        playSound("swipe", event, { label: "Archived message" })
                        pushToast({
                          title: "Conversation archived",
                          tone: "default",
                          soundId: "swipe",
                        })
                      }}
                    >
                      <Archive className="size-4" aria-hidden="true" />
                    </IconButton>
                  )}
                  <IconButton
                    size="sm"
                    variant="ghost"
                    aria-label="Delete conversation"
                    onClick={(event) => {
                      playSound("warning", event, { label: "Confirm delete message" })
                      setDeleteTarget(activeMessage)
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </IconButton>
                </div>
              </div>

              {/* Replies Thread */}
              <div className="grid flex-1 content-start gap-3 overflow-y-auto overscroll-contain p-5">
                {activeMessage.replies.map((reply) => (
                  <div
                    key={reply.id}
                    className={cn(
                      "rounded-2xl border p-4",
                      reply.fromCurrentUser
                        ? "ml-6 border-black/[0.1] bg-[#FAFAFA]"
                        : "mr-6 border-black/[0.06] bg-background",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarFallback className="text-[10px] font-semibold">
                            {reply.senderInitials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold text-foreground">{reply.senderName}</span>
                      </div>
                      <span className="font-code text-[12px] text-muted-foreground">
                        {reply.timestamp}
                      </span>
                    </div>
                    <p className="mt-2 text-secondary-text">{reply.body}</p>
                  </div>
                ))}
              </div>

              {/* Reply Composer */}
              <form
                onSubmit={handleSendReply}
                noValidate
                className="grid gap-2.5 border-t border-black/[0.06] bg-[#FAFAFA] p-4"
              >
                <label htmlFor="inbox-reply-input" className="sr-only">
                  Reply to conversation
                </label>
                <Textarea
                  id="inbox-reply-input"
                  size="sm"
                  value={replyDraft}
                  placeholder={`Reply to ${activeMessage.senderName}…`}
                  invalid={Boolean(replyError)}
                  onChange={(event) => {
                    setReplyDraft(event.currentTarget.value)
                    if (replyError) setReplyError("")
                  }}
                />
                {replyError && (
                  <p role="alert" className="text-[14px] text-foreground">
                    {replyError}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] text-muted-foreground">
                    Local simulation ·{" "}
                    {state.preferences.inboxAutoReply
                      ? "auto-reply enabled in Settings"
                      : "auto-reply off"}
                  </span>
                  <Button type="submit" variant="default" size="sm" shape="rounded">
                    <Reply className="size-4" aria-hidden="true" />
                    Send reply
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8">
              <DemoEmptyState
                icon={<MailOpen className="size-5" aria-hidden="true" />}
                title="Select a conversation"
                description="Choose a message from the left list to inspect the thread, mark read/unread, or send a simulated reply."
              />
            </div>
          )}
        </Surface>
      </div>

      {/* Compose Message Dialog */}
      <Dialog
        open={composeOpen}
        onOpenChange={(next) => {
          if (!next) playSound("close", undefined, { label: "Close compose dialog" })
          setComposeOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New message</DialogTitle>
            <DialogDescription>
              Simulated local message · stays inside this browser tab and never sends email.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleComposeSubmit} noValidate>
            <DialogBody className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor="compose-recipient" className="font-semibold text-foreground">
                    To
                  </label>
                  <Select
                    value={recipientId}
                    onValueChange={(value) => {
                      setRecipientId(value)
                      playSound("select", undefined, { label: "Selected recipient" })
                    }}
                  >
                    <SelectTrigger id="compose-recipient">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {state.members
                        .filter((m) => m.id !== DEMO_CURRENT_USER_ID)
                        .map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="compose-tag" className="font-semibold text-foreground">
                    Topic
                  </label>
                  <Select
                    value={composeTag}
                    onValueChange={(value) => {
                      setComposeTag(value as DemoMessage["tag"])
                      playSound("select", undefined, { label: `Topic ${value}` })
                    }}
                  >
                    <SelectTrigger id="compose-tag">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TAG_OPTIONS.map((tag) => (
                        <SelectItem key={tag} value={tag}>
                          {tag}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="compose-subject" className="font-semibold text-foreground">
                  Subject
                </label>
                <Input
                  ref={subjectInputRef}
                  id="compose-subject"
                  value={composeSubject}
                  placeholder="e.g., Release checklist ready for Friday"
                  aria-invalid={Boolean(composeErrors.subject)}
                  onChange={(event) => {
                    setComposeSubject(event.currentTarget.value)
                    if (composeErrors.subject)
                      setComposeErrors((p) => ({ ...p, subject: undefined }))
                  }}
                />
                {composeErrors.subject && (
                  <p role="alert" className="text-[14px] text-foreground">
                    {composeErrors.subject}
                  </p>
                )}
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="compose-body" className="font-semibold text-foreground">
                  Message
                </label>
                <Textarea
                  ref={bodyInputRef}
                  id="compose-body"
                  size="md"
                  value={composeBody}
                  placeholder="Write your update…"
                  invalid={Boolean(composeErrors.body)}
                  onChange={(event) => {
                    setComposeBody(event.currentTarget.value)
                    if (composeErrors.body) setComposeErrors((p) => ({ ...p, body: undefined }))
                  }}
                />
                {composeErrors.body && (
                  <p role="alert" className="text-[14px] text-foreground">
                    {composeErrors.body}
                  </p>
                )}
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                shape="rounded"
                onClick={() => {
                  playSound("close", undefined, { label: "Cancel compose" })
                  setComposeOpen(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="sm" shape="rounded">
                <Send className="size-4" aria-hidden="true" />
                Send message
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => {
          if (!next) {
            playSound("close", undefined, { label: "Cancel delete message" })
            setDeleteTarget(null)
          }
        }}
        title="Delete conversation?"
        description="This removes the conversation from your local demo inbox."
        confirmLabel="Delete message"
        onConfirm={(event) => {
          if (!deleteTarget) return
          deleteMessage(deleteTarget.id)
          setDeleteTarget(null)
          playSound("success", event, { label: "Deleted message" })
          pushToast({
            title: "Conversation deleted",
            tone: "warning",
            soundId: "success",
          })
        }}
      />
    </div>
  )
}
