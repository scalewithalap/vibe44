/**
 * =============================================================================
 * CHAT WIDGET
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X, ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChatMessages, type Message } from "./chat-messages";
import { ChatInput } from "./chat-input";
import { ChatHome } from "./chat-home";
import { m } from "motion/react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { deleteAiConversation } from "@/app/actions/support-tickets";
import { toast } from "sonner";
import { API_ROUTES } from "@/lib/constants/api-routes";
import { STORAGE_KEYS } from "@/lib/constants/storage";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";

// -----------------------------------------------------------------------------
// GUEST CHAT LOCALSTORAGE KEYS & TYPES
// -----------------------------------------------------------------------------
const GUEST_SESSION_KEY = STORAGE_KEYS.CHAT_GUEST_SESSION;
const GUEST_CONVERSATION_KEY = STORAGE_KEYS.CHAT_GUEST_CONVERSATION;

interface GuestConversation {
  id: string;
  messages: Message[];
  updatedAt: string;
  preview: string;
}

// Helper: Save guest conversation to localStorage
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

// Helper: Load guest conversation from localStorage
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

// Helper: Clear guest conversation from localStorage
function clearGuestConversation(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GUEST_CONVERSATION_KEY);
  localStorage.removeItem(GUEST_SESSION_KEY);
}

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
export function ChatWidget() {
  const pathname = usePathname();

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
    Array<{
      id: string;
      preview: string;
      status: "open" | "resolved" | "pending";
      date: string;
    }>
  >([]);
  const [userName, setUserName] = React.useState<string | null>(null);
  const t = useTranslations("Support.Chat");
  const tError = useTranslations("Support.chat.error");

  // Format date as relative string
  const formatRelativeDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return t("date.justNow");
    if (diffHours < 24) return t("date.hoursAgo", { hours: diffHours });
    if (diffDays === 1) return t("date.yesterday");
    if (diffDays < 7) return t("date.daysAgo", { days: diffDays });
    return date.toLocaleDateString();
  };

  // Fetch recent AI conversations for the home view (authenticated users + guests)
  const fetchRecentConversations = React.useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: user } = await supabase.auth.getUser();

      // For guests, check localStorage for saved conversation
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

      // Fetch user's name from profile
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
        .limit(3);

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
  }, []);

  // Load recent conversations when widget opens
  React.useEffect(() => {
    if (isOpen && view === "home") {
      fetchRecentConversations();
    }
  }, [isOpen, view, fetchRecentConversations]);

  // Load a specific conversation by ID (for resuming)
  const loadExistingConversation = React.useCallback(
    async (existingConversationId: string) => {
      setIsLoading(true);
      setError(null);
      setIsEscalated(false);
      try {
        const supabase = createClient();

        // Fetch messages for this conversation (including metadata for staff replies)
        const { data: existingMessages } = await supabase
          .from("ai_messages")
          .select("id, role, content, created_at, metadata")
          .eq("conversation_id", existingConversationId)
          .order("created_at", { ascending: true });

        setIsGuest(false);
        setConversationId(existingConversationId);

        // Welcome message to prepend to all conversations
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
              // Parse metadata to check if it's a staff reply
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
                // Store raw created_at for sorting with new Realtime messages
                _createdAt: m.created_at,
              } as Message & { _createdAt?: string };
            }),
          ]);
        } else {
          setMessages([welcomeMessage]);
        }

        // Check if conversation is already escalated
        const { data: conv } = await supabase
          .from("ai_conversations")
          .select("status")
          .eq("id", existingConversationId)
          .single();

        if (conv?.status === "escalated") {
          setIsEscalated(true);
        }
      } catch (err) {
        console.error("[ChatWidget] Load existing error:", err);
        setError(tError("loadFailed"));
      }
      setIsLoading(false);
    },
    [],
  );

  // Initialize a NEW AI conversation UI (does NOT create DB record yet - lazy creation on first message)
  const loadNewConversation = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsEscalated(false);
    setMessages([]);
    setConversationId(null);
    setGuestSessionId(null);

    try {
      // Check if user is authenticated
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setIsGuest(!user);

      // For guests, clear old conversation and start fresh
      if (!user) {
        clearGuestConversation();
      }

      // Add welcome message for all new chats (no DB record created yet)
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
      console.error("[ChatWidget] Load error:", err);
      setError(tError("connectFailed"));
    }
    setIsLoading(false);
  }, [userName]);

  // Load guest conversation from localStorage
  const loadGuestConversation = React.useCallback(() => {
    setIsLoading(true);
    setError(null);
    setIsEscalated(false);
    setIsGuest(true);
    setConversationId(null);

    const guestConv = loadGuestConversationFromStorage();
    if (guestConv) {
      setGuestSessionId(guestConv.id);
      // Prepend welcome message if not present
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
      // No guest conversation found, start fresh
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
  }, []);

  // Persist guest messages to localStorage whenever they change
  React.useEffect(() => {
    if (isGuest && guestSessionId && messages.length > 1) {
      saveGuestConversation(guestSessionId, messages);
    }
  }, [isGuest, guestSessionId, messages]);

  // Supabase Realtime subscription for instant message sync (authenticated users only)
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

          // Skip init messages and duplicates
          if (newMsg.content === "__INIT__") return;

          // Parse metadata to check if it's a staff reply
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
            // Check if message already exists by ID
            if (prev.some((m) => m.id === newMsg.id)) return prev;

            // Also check by content + role to prevent duplicates from optimistic updates
            // Only check recent messages (last 5) to avoid false positives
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
              // Store raw created_at for sorting
              _createdAt: newMsg.created_at,
            };

            // Insert and sort by created_at to handle out-of-order Realtime events
            const allMessages = [...prev, newMessage];

            // Sort non-welcome messages by created_at, keeping welcome at the top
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

  // Note: Auto-load removed - now handled by explicit handleStartNewChat/handleResumeChat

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

  React.useEffect(() => {
    // Cleanup audio on unmount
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

  // Start voice recording
  const handleStartRecording = async () => {
    try {
      // Check if getUserMedia is supported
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
        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType,
        });

        // Transcribe the audio
        await handleTranscribeAudio(audioBlob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("[Voice] Failed to start recording:", error);

      // Provide user-friendly error messages
      if (error instanceof Error) {
        if (error.name === "NotAllowedError") {
          toast.error(tError("micAccessDenied"));
        } else if (error.name === "NotFoundError") {
          toast.error(tError("noMicFound"));
        } else if (error.name === "NotSupportedError") {
          toast.error(tError("httpsRequired"));
        } else {
          toast.error(`${tError("startRecordingFailed")}: ${error.message}`);
        }
      }
    }
  };

  // Stop voice recording
  const handleStopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Transcribe audio and send as message
  const handleTranscribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      const response = await fetch(API_ROUTES.SUPPORT_TRANSCRIBE, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || tError("transcriptionFailed"));
      }

      const { text } = await response.json();

      if (text && text.trim()) {
        // Send with voice flag for auto-speak response
        await handleSend(text.trim(), true);
      }
    } catch (error) {
      console.error("[Voice] Transcription error:", error);
    } finally {
      setIsTranscribing(false);
    }
  };

  // Handle sending a message to AI
  const handleSend = async (content: string, isVoiceInput = false) => {
    if (!content.trim()) return;
    // For guests, we need a session ID (or we'll get one)
    // For authenticated users, conversationId can be null for first message (lazy creation)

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

    // Add optimistic message for ALL users (not just guests)
    // This ensures immediate feedback while API processes the request
    const userMessageId = `temp-${Date.now()}`;
    const newMessage: Message = {
      id: userMessageId,
      role: "user",
      content: trimmedContent,
      timestamp,
    };
    setMessages((prev) => [...prev, newMessage]);
    setIsSending(true);

    try {
      // Build request body
      const requestBody: Record<string, unknown> = {
        message: content.trim(),
        history: messages
          .filter((m) => m.id !== "welcome")
          .map((m) => ({
            role: m.role === "agent" ? "assistant" : "user",
            content: m.content,
          })),
        skipAiResponse: isEscalated, // Skip AI response when escalated to human
        pendingEscalation: pendingEscalation, // Track if waiting for escalation confirmation
        pendingOfflineTicket: pendingOfflineTicket, // Track if waiting for issue description outside office hours
      };

      if (isGuest) {
        requestBody.guestSessionId = guestSessionId;
      } else if (conversationId) {
        // Existing conversation
        requestBody.conversationId = conversationId;
      } else {
        // First message - tell API to create a new conversation
        requestBody.forceNew = true;
      }

      // Send to AI chat API
      const response = await fetch(API_ROUTES.SUPPORT_CHAT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(tError("sendFailed"));
      }

      const data = await response.json();

      // Handle newly created conversation (lazy creation)
      if (data.conversationId && !conversationId) {
        setConversationId(data.conversationId);
      }

      // Handle guest session
      if (data.guestSessionId && !guestSessionId) {
        setGuestSessionId(data.guestSessionId);
        if (typeof window !== "undefined") {
          localStorage.setItem(
            STORAGE_KEYS.CHAT_GUEST_SESSION,
            data.guestSessionId,
          );
        }
      }

      // Handle escalation states
      if (data.escalated) {
        setIsEscalated(true);
        setPendingEscalation(false);
        setPendingOfflineTicket(false);
      } else if (data.pendingEscalation !== undefined) {
        setPendingEscalation(data.pendingEscalation);
      }

      // Handle offline ticket flow
      if (data.pendingOfflineTicket !== undefined) {
        setPendingOfflineTicket(data.pendingOfflineTicket);
      }
      if (data.ticketCreated) {
        // Ticket was created, reset the flag
        setPendingOfflineTicket(false);
      }

      // Add AI response to UI for all users
      if (data.response) {
        const agentMessageId = `agent-${Date.now()}`;

        setMessages((prev) => {
          // Check if this exact response content already exists (prevent duplicates)
          const responseAlreadyExists = prev.some(
            (m) => m.role === "agent" && m.content === data.response,
          );
          if (responseAlreadyExists) {
            return prev;
          }

          // Update the temp user message ID and add the AI response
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

        // Auto-speak AI response if this was a voice input
        if (isVoiceInput && data.response) {
          // Small delay to let the UI update
          setTimeout(() => {
            handleSpeak(agentMessageId, data.response);
          }, 100);
        }
      }
    } catch (err) {
      console.error("[ChatWidget] Send error:", err);
      // Keep the message visible even on error
      setMessages((prev) =>
        prev.map((m) =>
          m.id === userMessageId ? { ...m, id: `error-${Date.now()}` } : m,
        ),
      );
    }
    setIsSending(false);
  };

  const handleClose = () => {
    setIsOpen(false);
    setView("home");
  };

  // Start a brand new chat (clears state and creates new conversation)
  const handleStartNewChat = () => {
    // Reset all chat state
    setMessages([]);
    setConversationId(null);
    setGuestSessionId(null);
    setIsEscalated(false);
    setError(null);
    setView("chat");
    loadNewConversation();
  };

  // Resume an existing conversation (handles both authenticated and guest)
  const handleResumeChat = (existingConversationId: string) => {
    setView("chat");
    // Check if this is a guest conversation (prefixed with 'guest-')
    if (existingConversationId.startsWith("guest-")) {
      loadGuestConversation();
    } else {
      loadExistingConversation(existingConversationId);
    }
  };

  // Delete a conversation (handles both authenticated and guest)
  const handleDeleteChat = async (conversationIdToDelete: string) => {
    if (isGuest) {
      clearGuestConversation();
      setMessages([]);
      setConversationId(null);
      setGuestSessionId(null);
      return;
    }

    if (!conversationIdToDelete) return;

    try {
      // Optimistic update
      setRecentConversations((prev) =>
        prev.filter((c) => c.id !== conversationIdToDelete),
      );

      if (conversationId === conversationIdToDelete) {
        setConversationId(null);
        setMessages([]);
        setView("home");
      }

      await deleteAiConversation(conversationIdToDelete);
    } catch (error) {
      console.error("Failed to delete conversation:", error);
      // Revert would be complex here, usually acceptable to just log
    }
  };

  const handleSpeak = async (messageId: string, content: string) => {
    // If clicking the same message that is currently speaking, stop it
    if (speakingMessageId === messageId) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setSpeakingMessageId(null);
      return;
    }

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      setSpeakingMessageId(messageId);
      setIsGeneratingAudio(true);

      // Fetch binary audio directly for Web Audio API
      const response = await fetch(API_ROUTES.SUPPORT_VOICE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: content,
          format: "mp3",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("[Voice] API error:", response.status, errorData);
        throw new Error(errorData.error || tError("generateVoiceFailed"));
      }

      // Get binary data
      const arrayBuffer = await response.arrayBuffer();
      console.log(
        "[Voice] Received audio buffer:",
        arrayBuffer.byteLength,
        "bytes",
      );

      // Use Web Audio API for more reliable playback
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const audioContext = new AudioContextClass();

      try {
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        console.log("[Voice] Decoded audio:", {
          duration: audioBuffer.duration,
          sampleRate: audioBuffer.sampleRate,
          channels: audioBuffer.numberOfChannels,
        });

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);

        source.onended = () => {
          console.log("[Voice] Audio playback ended");
          setSpeakingMessageId(null);
          audioContext.close();
        };

        source.start(0);
        console.log("[Voice] Audio playing via Web Audio API");
      } catch (decodeError) {
        console.error("[Voice] Audio decode error:", decodeError);
        audioContext.close();
        throw decodeError;
      }
    } catch (error) {
      console.error("[Voice] Generation error:", error);
      setSpeakingMessageId(null);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // Chat is always ready - guests get session ID on first message, authenticated users use lazy conversation creation
  const isChatReady = true;

  // Hide widget on admin pages - admins have their own conversation panel
  const isAdminPage = pathname?.startsWith("/super-admin");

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
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">
                          {t("connecting")}
                        </span>
                      </div>
                    </div>
                  ) : error ? (
                    <div className="flex-1 flex items-center justify-center p-6">
                      <div className="text-center">
                        <p className="text-sm text-destructive mb-2">{error}</p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={loadNewConversation}
                        >
                          {t("tryAgain")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <ChatMessages
                      messages={messages}
                      onSpeak={handleSpeak}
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
                      onStartRecording={handleStartRecording}
                      onStopRecording={handleStopRecording}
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
