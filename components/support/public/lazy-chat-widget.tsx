/**
 * =============================================================================
 * CHAT WIDGET — LAZY LOADER
 * =============================================================================
 *
 * Client Component wrapper that lazy-loads the full ChatWidget with ssr: false.
 * Imported by the root layout (Server Component) to keep the ~38KB+ widget
 * out of the critical initial bundle.
 *
 * @module components/support/chat-widget-lazy
 * =============================================================================
 */

"use client";

import dynamic from "next/dynamic";

const ChatWidget = dynamic(
  () =>
    import("@/components/support/public/chat-widget").then(
      (mod) => mod.ChatWidget,
    ),
  { ssr: false },
);

interface LazyChatWidgetProps {
  voiceEnabled?: boolean;
  sttEnabled?: boolean;
}

export function LazyChatWidget({ voiceEnabled, sttEnabled }: LazyChatWidgetProps) {
  return <ChatWidget voiceEnabled={voiceEnabled} sttEnabled={sttEnabled} />;
}
