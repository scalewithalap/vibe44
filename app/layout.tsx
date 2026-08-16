/**
 * =============================================================================
 * APP ROOT LAYOUT
 * =============================================================================
 *
 * Root layout component with typography, providers, internationalization,
 * OpenGraph / Twitter metadata, and theme management.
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
 * Configured with OpenGraph, Twitter, canonical URLs, and Googlebot directives.
 */
export const metadata: Metadata = {
  title: {
    default: `${config.app.shortName} - ${config.app.tagline}`,
    template: `%s - ${config.app.shortName}`,
  },
  description: config.app.description,
  keywords: config.app.seo.keywords,
  authors: [{ name: config.app.author.name, url: config.app.author.url }],
  creator: config.app.author.name,
  publisher: config.app.author.name,
  metadataBase: new URL(config.app.url),
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/?lang=en",
      "es-ES": "/?lang=es",
      "fr-FR": "/?lang=fr",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: config.app.url,
    title: `${config.app.shortName} - ${config.app.tagline}`,
    description: config.app.description,
    siteName: config.app.name,
    images: [
      {
        url: "/opengraph.webp",
        width: 1200,
        height: 630,
        alt: `${config.app.name} - ${config.app.tagline}`,
        type: "image/webp",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${config.app.shortName} - ${config.app.tagline}`,
    description: config.app.description,
    images: ["/opengraph.webp"],
    creator: config.app.seo.twitterHandle,
    site: config.app.seo.twitterHandle,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  generator: `${config.app.shortName} ${config.app.version}`,
  applicationName: config.app.name,
  category: "technology",
};

// =============================================================================
// ROOT LAYOUT
// =============================================================================

/**
 * Force dynamic rendering for all routes.
 *
 * WHY: We use `localePrefix: 'never'` with cookie-based locale detection.
 * This means page content depends on the NEXT_LOCALE cookie, which is only
 * available at request time — not at build time.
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
      <head />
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
              <AnalyticsProvider nonce={nonce} />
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
