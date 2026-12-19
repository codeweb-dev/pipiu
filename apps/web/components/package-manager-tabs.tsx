"use client"

import { useRef } from "react"
import { CodeFrame, Tabs, TabsContent, TabsList, TabsTrigger, cn } from "@pipiu/ui"
import {
  PACKAGE_MANAGERS,
  formatInstallCommand,
  usePackageManager,
  type PackageManager,
} from "../hooks/use-package-manager"
import { useUiSound } from "../hooks/use-ui-sound"
import { HighlightedCodeBlock } from "./docs/code-card"
import { SiteCopy } from "./site-copy"

export function PackageManagerTabs({
  packages,
  ariaLabel,
  className,
}: {
  packages: readonly string[]
  ariaLabel?: string
  className?: string
}) {
  const { manager, setManager } = usePackageManager()
  const listRef = useRef<HTMLDivElement>(null)
  const { playUi, onIconHover } = useUiSound()

  const activeCommand = formatInstallCommand(manager, packages)

  function handleChange(nextValue: string) {
    if (!(PACKAGE_MANAGERS as readonly string[]).includes(nextValue)) return
    const nextManager = nextValue as PackageManager
    setManager(nextManager)
    const index = PACKAGE_MANAGERS.indexOf(nextManager)
    const trigger =
      index >= 0 ? (listRef.current?.children.item(index) as HTMLElement | null) : null
    playUi("select", trigger ?? listRef.current)
  }

  return (
    <Tabs value={manager} onValueChange={handleChange} className={className}>
      <CodeFrame
        header={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList
              ref={listRef}
              aria-label={ariaLabel ?? `Install ${packages.join(" ")} with package manager`}
              variant="pill"
            >
              {PACKAGE_MANAGERS.map((pm) => (
                <TabsTrigger
                  key={pm}
                  value={pm}
                  variant="pill"
                  onPointerEnter={onIconHover}
                  className="font-code text-code"
                >
                  {pm}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="docs-copy flex shrink-0 flex-col items-end gap-1">
              <SiteCopy key={activeCommand} text={activeCommand} label="Copy" />
            </div>
          </div>
        }
      >
        {PACKAGE_MANAGERS.map((pm) => (
          <TabsContent key={pm} value={pm}>
            {pm === manager && (
              <HighlightedCodeBlock
                code={activeCommand}
                language="sh"
                label={`${pm} install command for ${packages.join(" ")}`}
                className={cn("py-3.5")}
              />
            )}
          </TabsContent>
        ))}
      </CodeFrame>
    </Tabs>
  )
}
