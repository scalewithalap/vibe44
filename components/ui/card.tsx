/**
 * @component Card System
 * @description A flexible container for grouping related content and actions. Follows the "Glassmorphism 2.0" aesthetic.
 *
 * Components:
 * - `Card`: Main container.
 * - `CardHeader`: Wrapper for title and description.
 * - `CardTitle`: The primary headline.
 * - `CardDescription`: Subtext/muted text.
 * - `CardContent`: The main body content.
 * - `CardFooter`: Footer area for actions (buttons).
 *
 * @example
 * <Card>
 *   <CardHeader>
 *     <CardTitle>Notifications</CardTitle>
 *     <CardDescription>You have 3 unread messages.</CardDescription>
 *   </CardHeader>
 *   <CardContent>
 *     <p>Content goes here...</p>
 *   </CardContent>
 *   <CardFooter>
 *     <Button>Mark all as read</Button>
 *   </CardFooter>
 * </Card>
 */

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Main Card container.
 * Features rounded corners, border, and background color.
 */
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground py-6 flex flex-col gap-6 rounded-xl border shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Header section of the card.
 * Typically contains the Title and Description.
 */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The primary headline of the card.
 */
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  );
}

/**
 * Muted subtext or description for the card.
 */
function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

/**
 * Action area within the header (optional).
 */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The main body content of the card.
 */
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  );
}

/**
 * Footer section of the card.
 * Typically used for action buttons.
 */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
