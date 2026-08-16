/**
 * @component Spinner
 * @description A loading spinner component based on Lucide's Loader2.
 *
 * @example
 * <Spinner className="size-6 text-primary" />
 */
import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const t = useTranslations("Common");
  return (
    <Loader2Icon
      role="status"
      aria-label={t("loading")}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
