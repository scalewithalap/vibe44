/**
 * @component Spinner
 * @description A loading spinner component based on Lucide's Loader2.
 *
 * @example
 * <Spinner className="size-6 text-primary" />
 */
import { Loader2Icon } from "lucide-react";

import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
