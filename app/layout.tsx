/**
 * =============================================================================
 * APP
 * =============================================================================
 *
 * Layout component for this route.
 *
 * =============================================================================
 */

import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans, Fragment_Mono } from "next/font/google";
import { cookies, headers } from "next/headers";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Toaster } from "sonner";
import { AnalyticsProvider } from "@/components/providers/analytics-provider";
import { MotionProvider } from "@/components/providers/motion-provider";
import { RootProvider } from "fumadocs-ui/provider/next";
import { LazyChatWidget as ChatWidget } from "@/components/support/public/lazy-chat-widget";
import { CSRFProvider } from "@/components/providers/csrf-provider";
import { config } from "@/lib/config";
import { isAiChatEnabled, isVoiceEnabled, isSTTEnabled } from "@/lib/config";
import "./globals.css";

// =============================================================================
// FONTS
// =============================================================================

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const fragmentMono = Fragment_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});

// =============================================================================
// METADATA
// =============================================================================

/**
 * Root metadata config using the central config object.
 * Override in individual pages using generateMetadata or metadata export.
 */
export const metadata: Metadata = {
  title: {
    default: config.app.name,
    template: `%s - ${config.app.name}`,
  },
  description: config.app.description,
  keywords: config.app.seo.keywords,
  authors: [{ name: config.app.author.name }],
  creator: config.app.author.name,
  metadataBase: new URL(config.app.url),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: config.app.name,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
  generator: `${config.app.shortName} ${config.app.version}`,
  applicationName: config.app.name,
};

// =============================================================================
// ROOT LAYOUT
// =============================================================================

/**
 * Force dynamic rendering for all routes.
 *
 * WHY: We use `localePrefix: 'never'` with cookie-based locale detection.
 * This means page content depends on the NEXT_LOCALE cookie, which is only
 * available at request time — not at build time. Static generation is
 * incompatible with this strategy because a single pre-rendered HTML file
 * cannot serve multiple languages on the same URL.
 *
 * TRADE-OFF: All pages are SSR'd on every request. This is correct behavior
 * for cookie-based i18n but means we rely on CDN caching (Vercel Edge) for
 * performance rather than static HTML files.
 */
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const csrfToken = (await cookies()).get("__csrf_token")?.value ?? "";
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${fragmentMono.variable}`}
    >
      <head>
        <AnalyticsProvider nonce={nonce} />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        {/*
          ========================================================================
          THEME & PROVIDERS
          ========================================================================
          - ThemeProvider: Manages light/dark mode (next-themes)
          - Toaster: Global notification toast system (sonner)
          - AnalyticsProvider: Client-side analytics wrapper
        */}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={true}
          nonce={nonce}
          disableTransitionOnChange
          storageKey="theme"
        >
          <NextIntlClientProvider locale={locale} messages={messages}>
            <CSRFProvider token={csrfToken}>
              <MotionProvider>
                <RootProvider search={{ options: { api: "/api/docs-search" } }}>
                  {children}
                </RootProvider>
              </MotionProvider>

              {/* Toast notifications */}
              <Toaster
                position="bottom-right"
                toastOptions={{
                  duration: 4000,
                  classNames: {
                    toast: "group border-border bg-background text-foreground",
                    description: "text-muted-foreground",
                    actionButton: "bg-primary text-primary-foreground",
                    cancelButton: "bg-muted text-muted-foreground",
                  },
                }}
              />
              {isAiChatEnabled() && (
                <ChatWidget
                  voiceEnabled={isVoiceEnabled()}
                  sttEnabled={isSTTEnabled()}
                />
              )}
            </CSRFProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
