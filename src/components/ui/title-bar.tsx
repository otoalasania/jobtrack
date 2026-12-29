import * as React from "react"
import { cn } from "cn"
import { MinusIcon, SquareIcon, XIcon } from "lucide-react"

// The purple bar on top of every "window".
const titleBarClass =
  "flex min-h-12 items-center gap-3 border-b bg-title-bar px-4 py-1.5 font-heading text-xl leading-tight font-semibold text-title-bar-foreground"

function TitleBar({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="title-bar" className={cn(titleBarClass, className)} {...props}>
      <div className="min-w-0 flex-1">{children}</div>
      <WindowButtons />
    </div>
  )
}

// Decoration only: they don't do anything, so screen readers skip them.
function WindowButtons({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex shrink-0 gap-1.5", className)}>
      {[MinusIcon, SquareIcon, XIcon].map((Icon, index) => (
        <span
          key={index}
          className="flex size-5 items-center justify-center border bg-secondary text-secondary-foreground"
        >
          <Icon className="size-3" strokeWidth={3} />
        </span>
      ))}
    </span>
  )
}

// For the real Close button of panels and dialogs, which sits on the title bar.
const titleBarCloseClass =
  "absolute top-1.5 right-2 size-8 focus-visible:outline-title-bar-foreground touch:top-0.5 touch:right-1 touch:size-11"

export { TitleBar, WindowButtons, titleBarClass, titleBarCloseClass }
