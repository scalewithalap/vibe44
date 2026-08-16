/**
 * =============================================================================
 * CHAT WIDGET — LAZY LOADER
 * =============================================================================
 *
 * Client Component wrapper that lazy-loads the full ChatWidget with ssr: false.
 * Renders a lightweight launcher button first and defers full component booting
 * until the first user interaction (scroll, movement, touch) or click.
 *
 * @module components/support/chat-widget-lazy
 * =============================================================================
 */

"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { MessageCircle } from "lucide-react";

// Dynamic import the real chat widget, ssr: false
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
  const [shouldLoad, setShouldLoad] = React.useState(false);
  const [forceOpen, setForceOpen] = React.useState(false);

  React.useEffect(() => {
    if (shouldLoad) return;

    const loadChat = () => {
      setShouldLoad(true);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener("scroll", loadChat);
      window.removeEventListener("mousemove", loadChat);
      window.removeEventListener("touchstart", loadChat);
      window.removeEventListener("focus", loadChat);
    };

    window.addEventListener("scroll", loadChat, { passive: true });
    window.addEventListener("mousemove", loadChat, { passive: true });
    window.addEventListener("touchstart", loadChat, { passive: true });
    window.addEventListener("focus", loadChat, { passive: true });

    // Fallback: load after 4 seconds to avoid breaking slow connections
    const timer = setTimeout(loadChat, 4000);

    return () => {
      cleanup();
      clearTimeout(timer);
    };
  }, [shouldLoad]);

  const handleMockClick = () => {
    setForceOpen(true);
    setShouldLoad(true);
  };

  if (!shouldLoad) {
    return (
      <div className="fixed bottom-4 right-4 z-9999 flex flex-col items-end gap-4 shrink-0">
        <button
          onClick={handleMockClick}
          className="h-14 w-14 rounded-full shadow-2xl flex items-center justify-center border shrink-0 bg-primary text-primary-foreground border-transparent hover:shadow-primary/25 cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300"
          aria-label="Open support chat"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      </div>
    );
  }

  return (
    <ChatWidget
      voiceEnabled={voiceEnabled}
      sttEnabled={sttEnabled}
      initialOpen={forceOpen}
    />
  );
}
