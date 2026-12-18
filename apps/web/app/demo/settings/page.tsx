import { SettingsPage } from "../../../components/demo/settings-page"
import { createPageMetadata } from "../../../lib/site"

export const metadata = createPageMetadata({
  title: "Settings · Live Demo",
  description:
    "Profile, notifications, workspace defaults, and live Pipiu sound and spatial audio preferences in the Live Demo.",
  path: "/demo/settings/",
})

export default function Page() {
  return <SettingsPage />
}
