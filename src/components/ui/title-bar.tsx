import * as React from "react"
import { cn } from "cn"

const titleBarClass =
  "flex min-h-12 items-center gap-3 border-b bg-title-bar px-4 py-1.5 font-heading text-base sm:text-lg leading-tight font-bold text-title-bar-foreground"

function TitleBar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="title-bar" className={cn(titleBarClass, className)} {...props} />
}

const titleBarCloseClass =
  "absolute top-1.5 right-2 size-8 focus-visible:outline-title-bar-foreground touch:top-0.5 touch:right-1 touch:size-11"

export { TitleBar, titleBarClass, titleBarCloseClass }
