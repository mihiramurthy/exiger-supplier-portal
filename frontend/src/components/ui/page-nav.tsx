import * as React from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function PreviousButton({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        "size-8 rounded-full",
        className
      )}
      {...props}
    >
      <ArrowLeft />
      <span className="sr-only">Previous</span>
    </Button>
  )
}

function NextButton({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        "size-8 rounded-full",
        className
      )}
      {...props}
    >
      <ArrowRight />
      <span className="sr-only">Next</span>
    </Button>
  )
}

export {
  PreviousButton,
  NextButton,
}
