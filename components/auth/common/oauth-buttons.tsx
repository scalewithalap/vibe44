/**
 * =============================================================================
 * OAUTH BUTTONS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import { Button } from "@/components/ui/button";
import { useState, ReactNode } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Provider } from "@supabase/supabase-js";
import { useTranslations } from "next-intl";

// =============================================================================
// PROVIDER CONFIGURATION
// =============================================================================

/**
 * @interface OAuthProviderConfig
 * @description Configuration for an OAuth provider. To add a new provider:
 * 1. Add a new entry to `OAUTH_PROVIDERS` below.
 * 2. Enable the provider in your Supabase Dashboard (Authentication > Providers).
 * 3. Configure the provider's OAuth credentials in Supabase.
 *
 * @example
 * ```ts
 * // Add Discord OAuth:
 * {
 *   id: "discord",
 *   label: "Discord",
 *   icon: <MessageCircle className="h-4 w-4" />, // Import from lucide-react
 * }
 * ```
 */
interface OAuthProviderConfig {
  /** Supabase provider ID (must match Supabase's Provider type) */
  id: Provider;
  /** Display label for the button */
  label: string;
  /** Icon element (ReactNode for flexibility: SVG, Lucide, etc.) */
  icon: ReactNode;
}

/**
 * @constant OAUTH_PROVIDERS
 * @description Array of enabled OAuth providers. Add new providers here.
 *
 * **To add a new provider:**
 * 1. Add a new object to this array with `id`, `label`, and `icon`.
 * 2. Ensure the provider is enabled in your Supabase Dashboard.
 * 3. The component will automatically render the button.
 *
 * **Supported Supabase OAuth Providers:**
 * - apple, azure, bitbucket, discord, facebook, figma, github, gitlab,
 *   google, kakao, keycloak, linkedin, linkedin_oidc, notion, slack,
 *   slack_oidc, spotify, twitch, twitter, workos, zoom, fly
 */
const OAUTH_PROVIDERS: OAuthProviderConfig[] = [
  {
    id: "google",
    label: "Google",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    ),
  },
  {
    id: "github",
    label: "GitHub",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  // ─────────────────────────────────────────────────────────────────────────
  // ENABLE POPULAR PROVIDERS
  // Uncomment the provider you want to enable.
  // ─────────────────────────────────────────────────────────────────────────
  // {
  //   id: "discord",
  //   label: "Discord",
  //   icon: (
  //     <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
  //       <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.772-.6083 1.1588a18.2915 18.2915 0 00-5.4882 0 9.016 9.016 0 00-.6172-1.1588.07.07 0 00-.0785-.0371 19.7363 19.7363 0 00-4.8852 1.5152.0696.0696 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286z" />
  //     </svg>
  //   ),
  // },
  // {
  //   id: "twitter",
  //   label: "Twitter",
  //   icon: (
  //     <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
  //       <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  //     </svg>
  //   ),
  // },
  // {
  //   id: "apple",
  //   label: "Apple",
  //   icon: (
  //     <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
  //       <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74s2.57-.99 3.87-.82c.46.02 1.74.2 2.52 1.46-2.22 1.25-1.85 4.35.41 5.46-.35 1.17-1 2.65-1.88 4.13zM12.03 7.25c-.25-2.19 1.62-4.04 3.5-4.25.18 2.27-2.3 4.38-3.5 4.25z" />
  //     </svg>
  //   ),
  // },
  // {
  //   id: "facebook",
  //   label: "Facebook",
  //   icon: (
  //     <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
  //       <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036c-2.148 0-2.971.956-2.971 3.059v.912h5.52l-.866 3.667h-4.654v7.98h-4.843z" />
  //     </svg>
  //   ),
  // },
  // {
  //   id: "linkedin",
  //   label: "LinkedIn",
  //   icon: (
  //     <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
  //       <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  //     </svg>
  //   ),
  // },
];

// =============================================================================
// TYPES
// =============================================================================

interface OAuthButtonsProps {
  /** Optional parent loading state to disable all buttons */
  isLoading?: boolean;
  /** "login" renders "Login with...", "signup" renders "Sign up with..." */
  action: "login" | "signup";
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * @component OAuthButtons
 * @description Extensible OAuth provider buttons. Dynamically renders buttons
 * based on the `OAUTH_PROVIDERS` configuration array.
 *
 * **Adding a new provider is a single-line config change:**
 * 1. Add an entry to `OAUTH_PROVIDERS` above.
 * 2. Enable in Supabase Dashboard.
 * 3. Done.
 *
 * Features:
 * - **Data-Driven**: Providers defined in config, not hardcoded.
 * - **Type-Safe**: Provider IDs validated against Supabase's Provider type.
 * - **Loading States**: Per-button loading indicators.
 * - **Error Handling**: Toast notifications on failure.
 *
 * @prop {boolean} isLoading - Parent loading state disables all buttons.
 * @prop {"login" | "signup"} action - Determines button text ("Login with..." vs "Sign up with...")
 */
export default function OAuthButtons({ isLoading, action }: OAuthButtonsProps) {
  const t = useTranslations("Auth");
  // Track loading state per provider
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);

  /**
   * @function handleOAuthLogin
   * @description Generic OAuth handler for any Supabase-supported provider.
   */
  const handleOAuthLogin = async (provider: Provider) => {
    setLoadingProvider(provider);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        toast.error(t("error"));
      }
    } catch {
      toast.error(t("failedConnect", { provider }));
    } finally {
      setLoadingProvider(null);
    }
  };

  const prefix = action === "signup" ? t("signUpWith") : t("loginWith");

  return (
    <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3">
      {OAUTH_PROVIDERS.map((provider) => {
        const isProviderLoading = loadingProvider === provider.id;
        return (
          <Button
            key={provider.id}
            variant="outline"
            type="button"
            disabled={isLoading || loadingProvider !== null}
            onClick={() => handleOAuthLogin(provider.id)}
            className="w-full h-12 text-base hover:border-primary font-semibold rounded-lg bg-background dark:bg-input/30 hover:bg-accent dark:hover:bg-input/50 text-foreground hover:text-accent-foreground transition-all duration-300 shadow-sm border border-input tracking-tight"
          >
            {!isProviderLoading && (
              <span className="flex h-4 w-4 items-center justify-center">
                {provider.icon}
              </span>
            )}
            {prefix} {provider.label}
            {isProviderLoading && (
              <span className="ml-0.5 animate-spin">⏳</span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
