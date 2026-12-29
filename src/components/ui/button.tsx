import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border text-sm font-bold whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Lime is for the main button of a page or panel only.
        default: "raised bg-primary text-primary-foreground",
        outline: "raised bg-secondary text-secondary-foreground",
        secondary: "raised bg-secondary text-secondary-foreground",
        ghost:
          "border-transparent hover:border-border hover:bg-secondary hover:text-secondary-foreground aria-expanded:border-border aria-expanded:bg-secondary",
        destructive: "raised bg-card text-destructive",
        link: "border-transparent text-link underline underline-offset-4 hover:no-underline",
      },
      size: {
        default: "h-10 gap-2 px-4 touch:h-11",
        xs: "h-7 gap-1 px-2 text-xs touch:h-11 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-3 touch:h-11",
        lg: "h-12 gap-2 px-6",
        icon: "size-10 touch:size-11",
        "icon-xs": "size-7 touch:size-11 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 touch:size-11",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
