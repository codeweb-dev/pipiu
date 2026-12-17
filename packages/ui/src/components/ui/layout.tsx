import type { ComponentProps, ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const pageContainerVariants = cva("mx-auto w-full px-5 sm:px-6", {
  variants: {
    size: {
      md: "max-w-[640px]",
      lg: "max-w-[960px]",
    },
  },
  defaultVariants: {
    size: "md",
  },
})

type PageContainerProps = ComponentProps<"div"> & VariantProps<typeof pageContainerVariants>

function PageContainer({ className, size = "md", ...props }: PageContainerProps) {
  return (
    <div
      data-slot="page-container"
      data-size={size}
      className={cn(pageContainerVariants({ size, className }))}
      {...props}
    />
  )
}

const pageSectionVariants = cva("min-w-0", {
  variants: {
    spacing: {
      none: "",
      sm: "mt-10",
      md: "mt-14 sm:mt-16",
      lg: "mt-20 sm:mt-24",
    },
  },
  defaultVariants: {
    spacing: "lg",
  },
})

type PageSectionProps = ComponentProps<"section"> & VariantProps<typeof pageSectionVariants>

function PageSection({ className, spacing = "lg", ...props }: PageSectionProps) {
  return (
    <section
      data-slot="page-section"
      className={cn(pageSectionVariants({ spacing, className }))}
      {...props}
    />
  )
}

function SectionHeader({
  headingId,
  title,
  description,
  titleAdornment,
  action,
  className,
}: {
  headingId?: string
  title: ReactNode
  description?: ReactNode
  titleAdornment?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 id={headingId} className="text-foreground">
            {title}
          </h2>
          {titleAdornment}
        </div>
        {action}
      </div>
      {description && <p className="mt-1.5 text-secondary-text">{description}</p>}
    </div>
  )
}

export {
  PageContainer,
  PageSection,
  SectionHeader,
  pageContainerVariants,
  pageSectionVariants,
  type PageContainerProps,
  type PageSectionProps,
}
