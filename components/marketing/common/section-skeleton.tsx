/**
 * =============================================================================
 * SECTION SKELETON
 * =============================================================================
 *
 * Lightweight loading placeholder for dynamically-loaded below-fold marketing
 * sections. Renders a minimal shimmer UI to avoid layout shift while keeping
 * the DOM footprint tiny (~10 elements vs 200+ in a real section).
 *
 * Used as the `loading` fallback for `next/dynamic` with `ssr: false`.
 *
 * =============================================================================
 */

export function SectionSkeleton() {
  return (
    <div className="py-24 w-full">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl flex flex-col items-center gap-6">
        {/* Pill shimmer */}
        <div className="h-8 w-40 rounded-full bg-muted/50 animate-pulse" />
        {/* Title shimmer */}
        <div className="h-10 w-80 max-w-full rounded-xl bg-muted/40 animate-pulse" />
        {/* Description shimmer */}
        <div className="h-6 w-96 max-w-full rounded-lg bg-muted/30 animate-pulse" />
        {/* Content block shimmer */}
        <div className="mt-8 w-full max-w-4xl h-48 rounded-3xl bg-muted/20 animate-pulse" />
      </div>
    </div>
  );
}
