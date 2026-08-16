/**
 * =============================================================================
 * USE CHAT HOOK
 * =============================================================================
 *
 * Custom hook that encapsulates all chat widget state, effects, and handlers.
 * Extracted from ChatWidget to separate business logic from presentation.
 *
 * Features:
 * - AI-powered message sending (guest + authenticated)
 * - localStorage persistence for guest conversations
 * - Supabase Realtime subscription for authenticated users
 * - Voice recording (MediaRecorder API) and transcription
 * - Voice playback (Web Audio API / ElevenLabs TTS)
 * - Escalation and offline ticket state management
 *
 * @see components/support/chat-widget.tsx — UI consumer
 * =============================================================================
 */

"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import type { Message } from "@/components/support/public/chat-messages";
import { createClient } from "@/lib/supabase/client";
import { deleteAiConversation } from "@/app/actions/support-tickets";
import { toast } from "sonner";
import { API_ROUTES } from "@/lib/constants/api-routes";
import { STORAGE_KEYS } from "@/lib/constants/storage";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";
import { useOptionalCSRF } from "@/components/providers/csrf-provider";

// =============================================================================
// GUEST CHAT LOCALSTORAGE TYPES & HELPERS
// =============================================================================

const GUEST_SESSION_KEY = STORAGE_KEYS.CHAT_GUEST_SESSION;
const GUEST_CONVERSATION_KEY = STORAGE_KEYS.CHAT_GUEST_CONVERSATION;

interface GuestConversation {
  id: string;
  messages: Message[];
  updatedAt: string;
  preview: string;
}

function saveGuestConversation(sessionId: string, messages: Message[]): void {
  if (typeof window === "undefined" || messages.length === 0) return;
  const nonWelcome = messages.filter((m) => m.id !== "welcome");
  if (nonWelcome.length === 0) return;

  const preview = nonWelcome[0]?.content?.slice(0, 50) || "Guest conversation";
  const conversation: GuestConversation = {
    id: sessionId,
    messages,
    updatedAt: new Date().toISOString(),
    preview,
  };
  localStorage.setItem(GUEST_CONVERSATION_KEY, JSON.stringify(conversation));
}

function loadGuestConversationFromStorage(): GuestConversation | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(GUEST_CONVERSATION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as GuestConversation;
  } catch {
    return null;
  }
}

function clearGuestConversation(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GUEST_CONVERSATION_KEY);
  localStorage.removeItem(GUEST_SESSION_KEY);
}

// =============================================================================
// RECENT CONVERSATION TYPE
// =============================================================================

export interface RecentConversation {
  id: string;
  preview: string;
  status: "open" | "resolved" | "pending";
  date: string;
}

// =============================================================================
// HOOK RETURN TYPE
// =============================================================================

export interface UseChatReturn {
  // UI state
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  view: "home" | "chat";
  setView: React.Dispatch<React.SetStateAction<"home" | "chat">>;
  isAdminPage: boolean;

  // Chat state
  messages: Message[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  isEscalated: boolean;
  isChatReady: boolean;
  conversationId: string | null;
  isGuest: boolean;
  userName: string | null;
  recentConversations: RecentConversation[];

  // Voice playback state
  speakingMessageId: string | null;
  isGeneratingAudio: boolean;

  // Voice recording state
  isRecording: boolean;
  isTranscribing: boolean;

  // Handlers
  handleSend: (content: string, isVoiceInput?: boolean) => Promise<void>;
  handleClose: () => void;
  handleStartNewChat: () => void;
  handleResumeChat: (existingConversationId: string) => void;
  handleDeleteChat: (conversationIdToDelete: string) => Promise<void>;
  handleSpeak: (messageId: string, content: string) => Promise<void>;
  handleStartRecording: () => Promise<void>;
  handleStopRecording: () => void;

  // Helpers
  formatRelativeDate: (date: Date) => string;

  // i18n
  t: ReturnType<typeof useTranslations>;
  tCommon: ReturnType<typeof useTranslations>;
}

// =============================================================================
// HOOK IMPLEMENTATION
// =============================================================================

export function useChat(): UseChatReturn {
  const pathname = usePathname();
  const t = useTranslations("Support.chat");
  const tCommon = useTranslations("Common");
  const tError = useTranslations("Support.chat.error");
  const { csrfFetch } = useOptionalCSRF();

  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------

  const [isOpen, setIsOpen] = React.useState(false);
  const [view, setView] = React.useState<"home" | "chat">("home");
  const [conversationId, setConversationId] = React.useState<string | null>(
    null,
  );
  const [guestSessionId, setGuestSessionId] = React.useState<string | null>(
    null,
  );
  const [isGuest, setIsGuest] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isEscalated, setIsEscalated] = React.useState(false);
  const [pendingEscalation, setPendingEscalation] = React.useState(false);
  const [pendingOfflineTicket, setPendingOfflineTicket] = React.useState(false);
  const [recentConversations, setRecentConversations] = React.useState<
    RecentConversation[]
  >([]);
  const [userName, setUserName] = React.useState<string | null>(null);

  // Voice Playback State
  const [speakingMessageId, setSpeakingMessageId] = React.useState<
    string | null
  >(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  // Voice Recording State
  const [isRecording, setIsRecording] = React.useState(false);
  const [isTranscribing, setIsTranscribing] = React.useState(false);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);

  // ---------------------------------------------------------------------------
  // DERIVED
  // ---------------------------------------------------------------------------

  const isAdminPage = pathname?.startsWith("/super-admin") ?? false;
  const isChatReady = true;

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  const formatRelativeDate = React.useCallback(
    (date: Date): string => {
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMinutes < 1) return t("date.justNow");
      if (diffHours < 1) return t("date.minutesAgo", { minutes: diffMinutes });
      if (diffHours < 24) return t("date.hoursAgo", { hours: diffHours });
      if (diffDays === 1) return t("date.yesterday");
      if (diffDays < 7) return t("date.daysAgo", { days: diffDays });
      return date.toLocaleDateString();
    },
    [t],
  );

  // ---------------------------------------------------------------------------
  // FETCH RECENT CONVERSATIONS
  // ---------------------------------------------------------------------------

  const fetchRecentConversations = React.useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: user } = await supabase.auth.getUser();

      if (!user.user) {
        setIsGuest(true);
        const guestConv = loadGuestConversationFromStorage();
        if (guestConv && guestConv.messages.length > 1) {
          setRecentConversations([
            {
              id: `guest-${guestConv.id}`,
              preview: guestConv.preview,
              status: "open",
              date: formatRelativeDate(new Date(guestConv.updatedAt)),
            },
          ]);
        } else {
          setRecentConversations([]);
        }
        return;
      }

      setIsGuest(false);

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.user.id)
        .single();

      if (profile?.full_name) {
        setUserName(profile.full_name);
      }

      const { data: conversations } = await supabase
        .from("ai_conversations")
        .select("id, title, status, updated_at")
        .eq("user_id", user.user.id)
        .order("updated_at", { ascending: false })
        .limit(2);

      if (conversations) {
        setRecentConversations(
          conversations.map((c) => ({
            id: c.id,
            preview: c.title || t("defaultTitle"),
            status: (c.status as "open" | "resolved" | "pending") || "open",
            date: c.updated_at
              ? formatRelativeDate(new Date(c.updated_at))
              : "",
          })),
        );
      }
    } catch {
      // Silently fail
    }
  }, [t, formatRelativeDate]);

  // ---------------------------------------------------------------------------
  // LOAD CONVERSATIONS
  // ---------------------------------------------------------------------------

  const loadExistingConversation = React.useCallback(
    async (existingConversationId: string) => {
      setIsLoading(true);
      setError(null);
      setIsEscalated(false);
      try {
        const supabase = createClient();

        const { data: existingMessages } = await supabase
          .from("ai_messages")
          .select("id, role, content, created_at, metadata")
          .eq("conversation_id", existingConversationId)
          .order("created_at", { ascending: true });

        setIsGuest(false);
        setConversationId(existingConversationId);

        const firstName = userName?.split(" ")[0];
        const welcomeMessage: Message = {
          id: "welcome",
          role: "agent",
          content: firstName
            ? t("welcomeUser", { name: firstName })
            : t("welcomeUserGeneric"),
          timestamp: "",
        };

        if (existingMessages && existingMessages.length > 0) {
          const filteredMessages = existingMessages.filter(
            (m) => m.content !== "__INIT__",
          );
          setMessages([
            welcomeMessage,
            ...filteredMessages.map((m) => {
              let isHuman = false;
              if (m.metadata) {
                try {
                  const meta =
                    typeof m.metadata === "string"
                      ? JSON.parse(m.metadata)
                      : m.metadata;
                  isHuman = meta?.isStaffReply === true;
                } catch {
                  // Ignore parse errors
                }
              }
              return {
                id: m.id,
                role: m.role === "assistant" ? "agent" : "user",
                content: m.content,
                timestamp: m.created_at
                  ? new Date(m.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "",
                isHuman,
                _createdAt: m.created_at,
              } as Message & { _createdAt?: string };
            }),
          ]);
        } else {
          setMessages([welcomeMessage]);
        }

        const { data: conv } = await supabase
          .from("ai_conversations")
          .select("status")
          .eq("id", existingConversationId)
          .single();

        if (conv?.status === "escalated") {
          setIsEscalated(true);
        }
      } catch (err) {
        console.error("[useChat] Load existing error:", err);
        setError(tError("loadFailed"));
      }
      setIsLoading(false);
    },
    [t, tError, userName],
  );

  const loadNewConversation = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsEscalated(false);
    setMessages([]);
    setConversationId(null);
    setGuestSessionId(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setIsGuest(!user);

      if (!user) {
        clearGuestConversation();
      }

      const firstName = userName?.split(" ")[0];
      setMessages([
        {
          id: "welcome",
          role: "agent",
          content: firstName
            ? t("welcomeUser", { name: firstName })
            : t("welcomeGuest", { app_name: config.app.name }),
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      console.error("[useChat] Load error:", err);
      setError(tError("connectFailed"));
    }
    setIsLoading(false);
  }, [userName, t, tError]);

  const loadGuestConversationCb = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    setIsEscalated(false);
    setIsGuest(true);
    setConversationId(null);

    const guestConv = loadGuestConversationFromStorage();
    if (guestConv) {
      setGuestSessionId(guestConv.id);
      const hasWelcome = guestConv.messages.some((m) => m.id === "welcome");
      if (!hasWelcome) {
        setMessages([
          {
            id: "welcome",
            role: "agent",
            content: t("welcomeGuest", { app_name: config.app.name }),
            timestamp: "",
          },
          ...guestConv.messages,
        ]);
      } else {
        setMessages(guestConv.messages);
      }
    } else {
      setMessages([
        {
          id: "welcome",
          role: "agent",
          content: t("welcomeGuest", { app_name: config.app.name }),
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
    setIsLoading(false);
  }, [t]);

  // ---------------------------------------------------------------------------
  // EFFECTS
  // ---------------------------------------------------------------------------

  // Load recent conversations when widget opens
  React.useEffect(() => {
    if (isOpen && view === "home") {
      fetchRecentConversations();
    }
  }, [isOpen, view, fetchRecentConversations]);

  // Persist guest messages to localStorage
  React.useEffect(() => {
    if (isGuest && guestSessionId && messages.length > 1) {
      saveGuestConversation(guestSessionId, messages);
    }
  }, [isGuest, guestSessionId, messages]);

  // Supabase Realtime subscription (authenticated users only)
  React.useEffect(() => {
    if (!conversationId || isGuest) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`ai-messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "ai_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as {
            id: string;
            role: string;
            content: string;
            created_at: string;
            metadata?: string | Record<string, unknown>;
          };

          if (newMsg.content === "__INIT__") return;

          let isHuman = false;
          if (newMsg.metadata) {
            try {
              const meta =
                typeof newMsg.metadata === "string"
                  ? JSON.parse(newMsg.metadata)
                  : newMsg.metadata;
              isHuman = meta?.isStaffReply === true;
            } catch {
              // Ignore parse errors
            }
          }

          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;

            const recentMessages = prev.slice(-5);
            const isDuplicate = recentMessages.some(
              (m) =>
                m.content === newMsg.content &&
                ((m.role === "user" && newMsg.role === "user") ||
                  (m.role === "agent" && newMsg.role === "assistant")),
            );
            if (isDuplicate) return prev;

            const newMessage = {
              id: newMsg.id,
              role: (newMsg.role === "assistant" ? "agent" : "user") as
                | "agent"
                | "user",
              content: newMsg.content,
              timestamp: newMsg.created_at
                ? new Date(newMsg.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "",
              isHuman,
              _createdAt: newMsg.created_at,
            };

            const allMessages = [...prev, newMessage];

            const welcomeMsg = allMessages.find((m) => m.id === "welcome");
            const otherMsgs = allMessages
              .filter((m) => m.id !== "welcome")
              .sort((a, b) => {
                const aTime =
                  (a as Message & { _createdAt?: string })._createdAt || "";
                const bTime =
                  (b as Message & { _createdAt?: string })._createdAt || "";
                return aTime.localeCompare(bTime);
              });

            return welcomeMsg ? [welcomeMsg, ...otherMsgs] : otherMsgs;
          });
        },
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [conversationId, isGuest]);

  // Cleanup audio on unmount
  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // ---------------------------------------------------------------------------
  // VOICE HANDLERS
  // ---------------------------------------------------------------------------

  // Ref to break forward-reference cycle (handleSend is declared below)
  const handleSendRef = React.useRef<
    (content: string, isVoiceInput?: boolean) => Promise<void>
  >(null!);

  const handleTranscribeAudio = React.useCallback(
    async (audioBlob: Blob) => {
      setIsTranscribing(true);
      try {
        const formData = new FormData();
        const extension = audioBlob.type.includes("webm") ? "webm" : "mp4";
        formData.append("file", audioBlob, `recording.${extension}`);

        const response = await fetch(API_ROUTES.SUPPORT_TRANSCRIBE, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || tError("transcriptionFailed"));
        }

        const { text } = await response.json();

        if (text && text.trim()) {
          await handleSendRef.current(text.trim(), true);
        }
      } catch (err) {
        console.error("[Voice] Transcription error:", err);
      } finally {
        setIsTranscribing(false);
      }
    },
    [tError],
  );

  const handleStartRecording = React.useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error(tError("recordingNotSupported"));
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/mp4",
      });

      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType,
        });

        await handleTranscribeAudio(audioBlob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("[Voice] Failed to start recording:", err);

      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          toast.error(tError("micAccessDenied"));
        } else if (err.name === "NotFoundError") {
          toast.error(tError("noMicFound"));
        } else if (err.name === "NotSupportedError") {
          toast.error(tError("httpsRequired"));
        } else {
          toast.error(`${tError("startRecordingFailed")}: ${err.message}`);
        }
      }
    }
  }, [tError, handleTranscribeAudio]);

  const handleStopRecording = React.useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const handleSpeak = React.useCallback(
    async (messageId: string, content: string) => {
      if (speakingMessageId === messageId) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        setSpeakingMessageId(null);
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      try {
        setSpeakingMessageId(messageId);
        setIsGeneratingAudio(true);

        const response = await fetch(API_ROUTES.SUPPORT_VOICE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: content, format: "mp3" }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error("[Voice] API error:", response.status, errorData);
          throw new Error(errorData.error || tError("generateVoiceFailed"));
        }

        const arrayBuffer = await response.arrayBuffer();

        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const audioContext = new AudioContextClass();

        try {
          const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

          const source = audioContext.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(audioContext.destination);

          source.onended = () => {
            setSpeakingMessageId(null);
            audioContext.close();
          };

          source.start(0);
        } catch (decodeError) {
          console.error("[Voice] Audio decode error:", decodeError);
          audioContext.close();
          throw decodeError;
        }
      } catch (err) {
        console.error("[Voice] Generation error:", err);
        setSpeakingMessageId(null);
      } finally {
        setIsGeneratingAudio(false);
      }
    },
    [speakingMessageId, tError],
  );

  // ---------------------------------------------------------------------------
  // SEND MESSAGE
  // ---------------------------------------------------------------------------

  // We define handleSend with useCallback but need handleSpeak inside it.
  // Since handleSpeak is also a useCallback, we use a ref to break the cycle.
  const handleSpeakRef = React.useRef(handleSpeak);
  React.useEffect(() => {
    handleSpeakRef.current = handleSpeak;
  }, [handleSpeak]);

  const handleSend = React.useCallback(
    async (content: string, isVoiceInput = false) => {
      if (!content.trim()) return;

      if (speakingMessageId && audioRef.current) {
        audioRef.current.pause();
        setSpeakingMessageId(null);
      }

      setIsSending(true);

      const trimmedContent = content.trim();
      const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const userMessageId = `temp-${Date.now()}`;
      const newMessage: Message = {
        id: userMessageId,
        role: "user",
        content: trimmedContent,
        timestamp,
      };
      setMessages((prev) => [...prev, newMessage]);

      try {
        const requestBody: Record<string, unknown> = {
          message: content.trim(),
          history: messages
            .filter((m) => m.id !== "welcome")
            .map((m) => ({
              role: m.role === "agent" ? "assistant" : "user",
              content: m.content,
            })),
          stream: !isEscalated && !pendingOfflineTicket,
          skipAiResponse: isEscalated,
          pendingEscalation: pendingEscalation,
          pendingOfflineTicket: pendingOfflineTicket,
        };

        if (isGuest) {
          requestBody.guestSessionId = guestSessionId;
        } else if (conversationId) {
          requestBody.conversationId = conversationId;
        } else {
          requestBody.forceNew = true;
        }

        const supportChatFetch = isGuest ? fetch : csrfFetch;
        const response = await supportChatFetch(API_ROUTES.SUPPORT_CHAT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const serverMessage =
            (errorData as Record<string, string>)?.error ||
            `HTTP ${response.status}`;
          console.error(
            "[useChat] Server error:",
            response.status,
            serverMessage,
          );
          throw new Error(serverMessage);
        }

        const contentType = response.headers.get("Content-Type") || "";

        if (contentType.includes("text/event-stream")) {
          const newConvId = response.headers.get("X-Conversation-Id");
          const newGuestId = response.headers.get("X-Guest-Session");

          if (newConvId && !conversationId) setConversationId(newConvId);

          if (newGuestId && !guestSessionId) {
            setGuestSessionId(newGuestId);
            if (typeof window !== "undefined") {
              localStorage.setItem(STORAGE_KEYS.CHAT_GUEST_SESSION, newGuestId);
            }
          }

          const agentMessageId = `agent-${Date.now()}`;
          setMessages((prev) => {
            const updatedMessages = prev.map((m) =>
              m.id === userMessageId ? { ...m, id: `user-${Date.now()}` } : m,
            );
            return [
              ...updatedMessages,
              {
                id: agentMessageId,
                role: "agent" as const,
                content: "",
                timestamp: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ];
          });

          if (!response.body) throw new Error("No readable stream in response");

          const reader = response.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let fullResponseText = "";
          let done = false;

          while (!done) {
            const { value, done: readerDone } = await reader.read();
            done = readerDone;
            if (value) {
              const chunk = decoder.decode(value, { stream: true });
              const lines = chunk.split("\n");

              for (const line of lines) {
                if (line.startsWith("data: ")) {
                  const dataStr = line.slice(6).trim();
                  if (dataStr === "[DONE]") {
                    done = true;
                    break;
                  }
                  if (!dataStr) continue;

                  try {
                    const parsed = JSON.parse(dataStr);
                    if (parsed.chunk) {
                      fullResponseText += parsed.chunk;
                      setMessages((prev) =>
                        prev.map((m) =>
                          m.id === agentMessageId
                            ? { ...m, content: fullResponseText }
                            : m,
                        ),
                      );
                    }
                  } catch {
                    // Ignore parse errors for incomplete chunks
                  }
                }
              }
            }
          }

          if (isVoiceInput && fullResponseText) {
            setTimeout(() => {
              handleSpeakRef.current(agentMessageId, fullResponseText);
            }, 100);
          }
        } else {
          // Fallback parsing (for escalations, offline tickets, errors)
          const data = await response.json();

          if (data.conversationId && !conversationId) {
            setConversationId(data.conversationId);
          }

          if (data.guestSessionId && !guestSessionId) {
            setGuestSessionId(data.guestSessionId);
            if (typeof window !== "undefined") {
              localStorage.setItem(
                STORAGE_KEYS.CHAT_GUEST_SESSION,
                data.guestSessionId,
              );
            }
          }

          if (data.escalated) {
            setIsEscalated(true);
            setPendingEscalation(false);
            setPendingOfflineTicket(false);
          } else if (data.pendingEscalation !== undefined) {
            setPendingEscalation(data.pendingEscalation);
          }

          if (data.pendingOfflineTicket !== undefined) {
            setPendingOfflineTicket(data.pendingOfflineTicket);
          }
          if (data.ticketCreated) {
            setPendingOfflineTicket(false);
          }

          if (data.response) {
            const agentMessageId = `agent-${Date.now()}`;

            setMessages((prev) => {
              const responseAlreadyExists = prev.some(
                (m) => m.role === "agent" && m.content === data.response,
              );
              if (responseAlreadyExists) return prev;

              const updatedMessages = prev.map((m) =>
                m.id === userMessageId ? { ...m, id: `user-${Date.now()}` } : m,
              );

              return [
                ...updatedMessages,
                {
                  id: agentMessageId,
                  role: "agent" as const,
                  content: data.response,
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                },
              ];
            });

            if (isVoiceInput && data.response) {
              setTimeout(() => {
                handleSpeakRef.current(agentMessageId, data.response);
              }, 100);
            }
          }
        }
      } catch (err) {
        console.error("[useChat] Send error:", err);
        const errorMessage =
          err instanceof Error ? err.message : tError("sendFailed");
        toast.error(errorMessage);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === userMessageId ? { ...m, id: `error-${Date.now()}` } : m,
          ),
        );
      }
      setIsSending(false);
    },
    [
      messages,
      conversationId,
      guestSessionId,
      isGuest,
      isEscalated,
      pendingEscalation,
      pendingOfflineTicket,
      speakingMessageId,
      csrfFetch,
      tError,
    ],
  );

  // Keep handleSendRef in sync (used by handleTranscribeAudio above)
  React.useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  // ---------------------------------------------------------------------------
  // CONVERSATION MANAGEMENT HANDLERS
  // ---------------------------------------------------------------------------

  const handleClose = React.useCallback(() => {
    setIsOpen(false);
    setView("home");
  }, []);

  const handleStartNewChat = React.useCallback(() => {
    setMessages([]);
    setConversationId(null);
    setGuestSessionId(null);
    setIsEscalated(false);
    setError(null);
    setView("chat");
    loadNewConversation();
  }, [loadNewConversation]);

  const handleResumeChat = React.useCallback(
    (existingConversationId: string) => {
      setView("chat");
      if (existingConversationId.startsWith("guest-")) {
        loadGuestConversationCb();
      } else {
        loadExistingConversation(existingConversationId);
      }
    },
    [loadGuestConversationCb, loadExistingConversation],
  );

  const handleDeleteChat = React.useCallback(
    async (conversationIdToDelete: string) => {
      if (isGuest) {
        clearGuestConversation();
        setMessages([]);
        setConversationId(null);
        setGuestSessionId(null);
        return;
      }

      if (!conversationIdToDelete) return;

      try {
        setRecentConversations((prev) =>
          prev.filter((c) => c.id !== conversationIdToDelete),
        );

        if (conversationId === conversationIdToDelete) {
          setConversationId(null);
          setMessages([]);
          setView("home");
        }

        await deleteAiConversation(conversationIdToDelete);
      } catch (err) {
        console.error("Failed to delete conversation:", err);
      }
    },
    [isGuest, conversationId],
  );

  // ---------------------------------------------------------------------------
  // RETURN
  // ---------------------------------------------------------------------------

  return {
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
    conversationId,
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
    formatRelativeDate,
    t,
    tCommon,
  };
}
