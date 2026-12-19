import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

// Touch-first: every size clears 44 px, one 14 px radius, press feedback on :active (no hover on a phone); scale, transitions, focus and disabled live in phone.css.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] font-semibold select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground font-bold active:bg-[#00d957]",
        destructive: "bg-destructive text-destructive-foreground font-bold active:bg-destructive/85",
        secondary: "bg-primary/10 text-primary active:bg-primary/20",
        outline: "border border-white/15 text-foreground active:bg-white/10",
        ghost: "text-muted-foreground active:bg-white/10 active:text-foreground",
        link: "text-primary !px-1 active:opacity-70",
      },
      size: {
        default: "h-12 px-5 text-[15px]",
        sm: "h-11 px-4 text-sm",
        lg: "h-14 px-6 text-base",
        icon: "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props} />
  );
})
Button.displayName = "Button"

export { Button }
