import { TasksPage } from "../../../components/demo/tasks-page"
import { createPageMetadata } from "../../../lib/site"

export const metadata = createPageMetadata({
  title: "Tasks · Live Demo",
  description:
    "Interactive Task table and drag-and-drop Kanban board inside the Pipiu Live Demo with spatial swipe and completion cues.",
  path: "/demo/tasks/",
})

export default function Page() {
  return <TasksPage />
}
