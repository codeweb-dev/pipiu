import { InboxPage } from "../../../components/demo/inbox-page"
import { createPageMetadata } from "../../../lib/site"

export const metadata = createPageMetadata({
  title: "Inbox · Live Demo",
  description:
    "Simulated workspace Inbox inside the Pipiu Live Demo showcasing send, receive, message, and notification cues.",
  path: "/demo/inbox/",
})

export default function Page() {
  return <InboxPage />
}
