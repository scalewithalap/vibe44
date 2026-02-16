/**
 * =============================================================================
 * CODE BROWSER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Copy, Check } from "lucide-react";
import { useTranslations } from "next-intl";

interface CodeBrowserProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * @component CodeBrowser
 * @description A mock browser window container for displaying code or content.
 *
 * @prop {string} title - Window title (default: "Untitled")
 * @prop {React.ReactNode} children - Content to display inside the window
 * @prop {string} className - Optional className
 */
export function CodeBrowser({
  title = "Untitled",
  children,
  className,
}: CodeBrowserProps) {
  return (
    <div
      className={cn(
        "rounded-xl overflow-hidden border border-border bg-zinc-950 shadow-2xl w-full",
        className,
      )}
    >
      {/* Title Bar */}
      <div className="flex items-center gap-4 px-4 py-3 bg-zinc-900/50 border-b border-white/5">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
        <div className="text-xs font-mono text-muted-foreground/50 select-none flex-1 text-center pr-12">
          {title}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 text-sm font-mono overflow-x-auto text-zinc-300 selection:bg-primary/30">
        {children}
      </div>
    </div>
  );
}

interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
}

/**
 * @component CodeBlock
 * @description A code block component with syntax highlighting (basic) and copy functionality.
 *
 * @prop {string} code - Code string to display
 * @prop {string} language - Language for syntax highlighting (unused currently)
 * @prop {boolean} showLineNumbers - Whether to show line numbers (default: true)
 */

export function CodeBlock({ code, showLineNumbers = true }: CodeBlockProps) {
  const t = useTranslations("Common");
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <button
        onClick={copyToClipboard}
        className="absolute right-0 top-0 p-2 rounded-lg bg-zinc-800/50 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-white"
        aria-label={t("copyCode")}
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </button>
      <pre className="grid">
        {code.split("\n").map((line, i) => (
          <div key={i} className="flex">
            {showLineNumbers && (
              <span className="select-none text-zinc-600 w-8 text-right mr-4 shrink-0">
                {i + 1}
              </span>
            )}
            <span className="whitespace-pre">{line}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}
