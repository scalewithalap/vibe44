/**
 * =============================================================================
 * CHAT WIDGET
 * =============================================================================
 *
 * UI Component — Presentation-only.
 * All state and logic is managed by the `useChat` hook.
 *
 * =============================================================================
 */

"use client";

import { MessageCircle, X, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChatMessages } from "./chat-messages";
import { ChatInput } from "./chat-input";
import { ChatHome } from "./chat-home";
import { m } from "motion/react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useEffect } from "react";
import { useChat } from "../../../hooks/use-chat";

/**
 * @component ChatWidget
 * @description AI-first floating support chat widget.
 * Routes all conversations through AI first, with option to escalate to human support.
 * Features:
 * - AI-powered responses via Gemini
 * - Works for both guests and authenticated users
 * - localStorage persistence for guest conversations
 * - Supabase Realtime for instant message sync (authenticated only)
 * - Manual + automatic escalation to human support (authenticated only)
 */
export function ChatWidget({
  voiceEnabled = false,
  sttEnabled = false,
  initialOpen = false,
}: {
  voiceEnabled?: boolean;
  sttEnabled?: boolean;
  initialOpen?: boolean;
}) {
  const chatProps = useChat();
  const {
    isOpen,
    setIsOpen,
    view,
    setView,
    isAdminPage,
    messages,
    isLoading,
    isSending,
    error,
    isEscalated,
    isChatReady,
    isGuest,
    userName,
    recentConversations,
    speakingMessageId,
    isGeneratingAudio,
    isRecording,
    isTranscribing,
    handleSend,
    handleClose,
    handleStartNewChat,
    handleResumeChat,
    handleDeleteChat,
    handleSpeak,
    handleStartRecording,
    handleStopRecording,
    t,
    tCommon,
  } = chatProps;

  useEffect(() => {
    if (initialOpen) {
      setIsOpen(true);
    }
  }, [initialOpen, setIsOpen]);

  // Don't render anything on admin pages
  if (isAdminPage) {
    return null;
  }

  return (
    <>
      {/* Widget Container */}
      <div className="fixed bottom-4 right-4 z-9999 flex flex-col items-end gap-4 text-foreground max-h-[calc(100vh-2rem)]">
        {isOpen && (
          <Card className="w-[420px] max-w-[calc(100vw-2rem)] py-0 h-[600px] max-h-[calc(100vh-6rem)] border-border/40 bg-background/95 backdrop-blur-2xl shadow-2xl overflow-hidden rounded-3xl ring-1 ring-white/10 dark:ring-white/5 animate-in fade-in slide-in-from-bottom-4 zoom-in-95 duration-300">
            {view === "home" ? (
              <div className="h-full relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-4 right-4 z-20 h-8 w-8 rounded-full bg-background/20 backdrop-blur-md border border-white/10 hover:bg-white/20 shadow-sm text-foreground"
                  onClick={handleClose}
                >
                  <X className="h-4 w-4" />
                </Button>
                <ChatHome
                  onStartNewChat={handleStartNewChat}
                  onResumeChat={handleResumeChat}
                  onDeleteChat={handleDeleteChat}
                  userName={userName}
                  recentConversations={recentConversations}
                />
              </div>
            ) : (
              <div className="h-full flex flex-col">
                {/* Chat Header */}
                <div className="flex items-center justify-between p-3 border-b border-border/30 bg-background/80 backdrop-blur-sm shrink-0">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full hover:bg-muted/80"
                      onClick={() => setView("home")}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <div className="h-2 w-2 rounded-full bg-green-500 absolute right-0 bottom-0.5 z-10" />
                        <Avatar className="w-7 h-7 border border-primary/50">
                          <AvatarImage src="/bot-avatar.png" />
                          <AvatarFallback className="text-[10px] bg-primary/10">
                            AI
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div>
                        <span className="text-sm font-semibold">
                          {isEscalated ? t("humanRole") : t("agentRole")}
                        </span>
                        <p className="text-[10px] text-muted-foreground">
                          {isEscalated
                            ? t("statusInfo.escalated")
                            : isGuest
                              ? t("statusInfo.guest")
                              : t("statusInfo.online")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                      onClick={handleClose}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Guest Mode Banner */}
                {isGuest && (
                  <div className="px-3 py-2 bg-blue-500/10 border-b border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs text-center">
                    {t("banners.guest")}
                  </div>
                )}

                {/* Escalation Banner */}
                {isEscalated && (
                  <div className="px-3 py-2 bg-amber-500/10 border-b border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs text-center">
                    {t("banners.escalated")}
                  </div>
                )}

                {/* Chat Content */}
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                  {isLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          {t("connecting")}
                        </span>
                        <span className="ml-0.5 animate-spin text-3xl">⏳</span>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="flex-1 flex items-center justify-center p-6">
                      <div className="text-center">
                        <p className="text-sm text-destructive mb-2">{error}</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleStartNewChat}
                        >
                          {tCommon("tryAgain")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <ChatMessages
                      messages={messages}
                      onSpeak={voiceEnabled ? handleSpeak : undefined}
                      speakingMessageId={speakingMessageId}
                      isGeneratingAudio={isGeneratingAudio}
                    />
                  )}
                </div>

                {/* Chat Input */}
                {isChatReady && (
                  <div className="shrink-0">
                    <ChatInput
                      onSend={handleSend}
                      isSending={isSending}
                      isRecording={isRecording}
                      isTranscribing={isTranscribing}
                      onStartRecording={sttEnabled ? handleStartRecording : undefined}
                      onStopRecording={sttEnabled ? handleStopRecording : undefined}
                    />
                  </div>
                )}
              </div>
            )}
          </Card>
        )}

        {/* Launcher Button */}
        <m.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "h-14 w-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-500 ease-out border shrink-0",
            isOpen
              ? "bg-background text-foreground border-border rotate-90"
              : "bg-primary text-primary-foreground border-transparent hover:shadow-primary/25 rotate-0",
          )}
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageCircle className="h-6 w-6" />
          )}
          <span className="sr-only">{t("toggleChat")}</span>
        </m.button>
      </div>
    </>
  );
}
