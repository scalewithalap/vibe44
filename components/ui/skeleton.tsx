/**
 * @component Skeleton
 * @description Use to show a placeholder while content is loading.
 *
 * @example
 * <Skeleton className="w-[100px] h-[20px] rounded-full" />
 */
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
