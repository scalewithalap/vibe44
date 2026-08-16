/**
 * @component Label
 * @description Renders an accessible label associated with controls.
 * Wraps @radix-ui/react-label.
 *
 * Features:
 * - Accessibility: Automatically matched with inputs via htmlFor.
 * - Styling: Unified typography and alignment.
 *
 * @example
 * <Label htmlFor="email">Email</Label>
 */
"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";

import { cn } from "@/lib/utils";

/**
 * Label component.
 *
 * @param {React.ComponentProps<typeof LabelPrimitive.Root>} props - Radix Label primitives
 */
function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-1 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
