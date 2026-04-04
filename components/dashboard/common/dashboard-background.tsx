"use client";

/**
 * @component DashboardBackground
 * @description Fixed background with an "Aurora Mesh Gradient" effect.
 * Uses overlapping CSS radial gradients and heavy blur to create soft,
 * organic color blobs that evoke a premium SaaS aesthetic.
 *
 * DESIGN SYSTEM:
 * - **Position**: Fixed inset-0 with z-index -1 (behind all content).
 * - **Palette**: Violet → Indigo → Rose → Amber (modern SaaS aurora).
 * - **Blending**: `mix-blend-multiply` for natural color interaction.
 * - **Performance**: Static gradients, no animations (low GPU cost).
 *
 * This background will only be visible in light mode.
 */
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function DashboardBackground() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || resolvedTheme === "dark") {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[-1] overflow-hidden">
      {/* Primary Aurora Blob - Top Right (Violet → Transparent) */}
      <div
        className="absolute top-[-15%] right-[-10%] w-[75%] h-[75%] rounded-full blur-[140px] opacity-30 mix-blend-multiply"
        style={{
          background:
            "radial-gradient(circle, rgba(221, 214, 254, 0.5) 0%, rgba(221, 214, 254, 0) 70%)",
        }}
      />

      {/* Secondary Glow - Indigo accent for depth */}
      <div
        className="absolute top-[0%] right-[10%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-30 mix-blend-multiply"
        style={{ background: "#C7D2FE" }}
      />

      {/* Tertiary Drift - Rose/Pink for warmth, drifting center-right */}
      <div
        className="absolute top-[20%] right-[30%] w-[450px] h-[450px] rounded-full blur-[130px] opacity-30 mix-blend-multiply"
        style={{ background: "#FBCFE8" }}
      />

      {/* Warm Balance - Amber/Gold haze on top-left to prevent cold feel */}
      <div
        className="absolute top-[-25%] left-[-15%] w-[650px] h-[650px] rounded-full blur-[160px] opacity-30 mix-blend-multiply"
        style={{ background: "#FDE68A" }}
      />

      {/* Subtle Bottom Glow - Soft teal for grounding */}
      <div
        className="absolute bottom-[-10%] left-[20%] w-[500px] h-[500px] rounded-full blur-[150px] opacity-30 mix-blend-multiply"
        style={{ background: "#99F6E4" }}
      />
    </div>
  );
}
