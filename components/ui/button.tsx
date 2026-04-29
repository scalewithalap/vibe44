/**
 * @component Button
 * @description The primary interactive element for user actions. Built on top of Radix UI Slot for polymorphic rendering.
 *
 * Features:
 * - Polymorphic: Can render as `button`, `a`, or any other element using `asChild`.
 * - Variants: Supports multiple visual styles (default, destructive, outline, etc.).
 * - Sizes: Supports multiple sizes (default, sm, lg, icon).
 * - Accessibility: Fully accessible with keyboard navigation and focus states.
 *
 * @example
 * <Button variant="outline" size="sm" onClick={handler}>
 *   Click Me
 * </Button>
 *
 * @example
 * // Render as a Link
 * <Button asChild>
 *   <Link href="/login">Login</Link>
 * </Button>
 */

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Style configuration for Button variants using CVA.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        /** Primary action color (Brand/Theme Primary). Used for the main call-to-action. */
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        /** Destructive action color (Error/Danger). Used for deletions or dangerous actions. */
        destructive:
          "bg-destructive text-white hover:bg-transparent hover:text-destructive border-2 border-destructive hover:border-2 hover:border-destructive",
        /** Destructive action color in Outline variant (Error/Danger). Used for deletions or dangerous actions. */
        destructiveOutline:
          "border border-destructive text-destructive bg-background/50 hover:bg-background focus-visible:ring-destructive/50",
        /** Outline style with border. Used for secondary actions that need less emphasis. */
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        /** Secondary action color. Subtle background, no border. */
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        /** Ghost style. No background/border until hovered. Used for icons or subtle buttons. */
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        /** Visual link style. Appears as text but behaves as a button. */
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-4 py-2 has-[>svg]:px-3",
        xs: "min-h-11 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-11 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "min-h-11 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-11",
        "icon-xs": "size-11 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-11",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/**
 * Button component interface.
 * Extends standard button attributes and CVA variants.
 */
interface ButtonProps
  extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /**
   * If true, renders the child component instead of a button element.
   * Useful for polymorphic rendering (e.g. as a Link).
   * @default false
   */
  asChild?: boolean;
}

/**
 * Button component.
 *
 * @param {ButtonProps} props - Component properties
 * @returns {JSX.Element} The rendered button
 */
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
