import { TeamPage } from "../../../components/demo/team-page"
import { createPageMetadata } from "../../../lib/site"

export const metadata = createPageMetadata({
  title: "Team · Live Demo",
  description:
    "Interactive team directory, role controls, and simulated member invitations inside the Pipiu Live Demo.",
  path: "/demo/team/",
})

export default function Page() {
  return <TeamPage />
}
