import * as React from "react";
import { cn } from "@/lib/utils";

const Radio = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<"input">, "type">
>(({ className, ...props }, ref) => {
  return (
    <input
      type="radio"
      className={cn(
        "h-5 w-5 rounded-full border border-input bg-background text-primary shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Radio.displayName = "Radio";

export { Radio };
