import type { ReactNode } from "react"
import { DemoProvider } from "../../components/demo/demo-context"
import { DemoShell } from "../../components/demo/demo-shell"

export default function DemoLayout({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <DemoShell>{children}</DemoShell>
    </DemoProvider>
  )
}
