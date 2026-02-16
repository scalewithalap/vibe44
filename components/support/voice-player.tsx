/**
 * =============================================================================
 * VOICE PLAYER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VoicePlayerProps {
  src?: string;
  duration?: string;
  className?: string;
}

/**
 * @component VoicePlayer
 * @description Audio player component with waveform visualization for support messages. Simulates playback progress and interactions.
 *
 * @prop {string} [duration="0:30"] - Duration string to display
 * @prop {string} [className] - Additional classes
 */
export function VoicePlayer({
  src,
  duration = "0:30",
  className,
}: VoicePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [heights, setHeights] = useState<number[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof Audio !== "undefined" && src) {
      audioRef.current = new Audio(src);
    }
    // Cleanup function to ensure the audio instance is properly released
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = ""; // Clear src to release resources
        audioRef.current.load(); // Load empty src to stop any pending network requests
        audioRef.current = null; // Nullify the ref
      }
    };
  }, [src]);

  useEffect(() => {
    setHeights(
      Array.from({ length: 20 }, () => Math.max(20, Math.random() * 100)),
    );
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio && src) {
      // The audio.src is already set in the previous useEffect when audioRef.current is initialized
      // audio.src = src; // No longer needed here
      audio.load();

      const handleEnded = () => {
        setIsPlaying(false);
        setProgress(0);
      };

      const handleTimeUpdate = () => {
        if (audio.duration) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      audio.addEventListener("ended", handleEnded);
      audio.addEventListener("timeupdate", handleTimeUpdate);

      return () => {
        audio.removeEventListener("ended", handleEnded);
        audio.removeEventListener("timeupdate", handleTimeUpdate);
        audio.pause(); // Pause on cleanup
      };
    }
  }, [src]); // Depend only on src, as audioRef.current is stable or re-initialized by its own useEffect

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !src) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-full border border-white/10 bg-white/5 p-2 pr-4 w-full max-w-sm",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full bg-primary/10 text-primary hover:bg-primary/20"
        onClick={togglePlay}
        disabled={!src}
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4 ml-0.5" />
        )}
      </Button>

      <div className="flex-1 space-y-1">
        {/* Fake waveform visualization */}
        <div className="flex items-center justify-between gap-0.5 h-6">
          {heights.map((height, i) => (
            <div
              key={i}
              className={cn(
                "w-1 rounded-full transition-all duration-300",
                i < progress / 5 ? "bg-primary" : "bg-white/20",
              )}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>

      <span className="text-xs font-medium font-mono text-muted-foreground">
        {duration}
      </span>
    </div>
  );
}
