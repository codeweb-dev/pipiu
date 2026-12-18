import { ProjectsPage } from "../../../components/demo/projects-page"
import { createPageMetadata } from "../../../lib/site"

export const metadata = createPageMetadata({
  title: "Projects · Live Demo",
  description:
    "Interactive Projects workspace inside the Pipiu Live Demo with list and grid layouts, favorites, detail views, and spatial UI sounds.",
  path: "/demo/projects/",
})

export default function Page() {
  return <ProjectsPage />
}
