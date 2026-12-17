"use client"

import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex min-w-0 flex-col gap-0", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva("inline-flex max-w-full items-center text-muted-foreground", {
  variants: {
    variant: {
      default: "min-h-10 w-fit justify-center rounded-lg bg-muted p-[3px]",
      pill: "min-h-9 w-fit flex-nowrap justify-start rounded-full bg-[#F3F3F3] p-0.5",
      rail: "min-h-9 w-max max-w-none flex-nowrap justify-start rounded-none bg-transparent p-0",
      minimal: "h-auto w-fit flex-wrap gap-3.5 bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

function TabsList({
  className,
  variant = "default",
  ...props
}: ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant, className }))}
      {...props}
    />
  )
}

const tabsTriggerVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-1.5 text-base leading-6 font-medium tracking-normal whitespace-nowrap text-muted-foreground transition-[color,background-color,box-shadow,transform] duration-150 hover:text-foreground active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100",
  {
    variants: {
      variant: {
        default:
          "h-[calc(100%-1px)] flex-1 rounded-md border border-transparent px-2.5 py-1 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm",
        pill: "flex-none shrink-0 rounded-full border border-transparent px-3 py-1 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs",
        minimal:
          "h-auto flex-none rounded-none border-0 bg-transparent p-0 shadow-none data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

function TabsTrigger({
  className,
  variant = "default",
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger> & VariantProps<typeof tabsTriggerVariants>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-variant={variant}
      className={cn(tabsTriggerVariants({ variant, className }))}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("min-w-0", className)}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants, tabsTriggerVariants }
