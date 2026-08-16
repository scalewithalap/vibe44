/**
 * @component AspectRatio
 * @description Displays content within a desired ratio.
 * Wraps @radix-ui/react-aspect-ratio.
 *
 * @example
 * <div className="w-[450px]">
 *   <AspectRatio ratio={16 / 9}>
 *     <img src="..." alt="Image" className="rounded-md object-cover" />
 *   </AspectRatio>
 * </div>
 */
"use client";

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

function AspectRatio({
  ...props
}: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}

export { AspectRatio };
