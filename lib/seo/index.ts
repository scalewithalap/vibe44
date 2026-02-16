/**
 * =============================================================================
 * SEO UTILITIES
 * =============================================================================
 *
 * Helpers for generating SEO metadata, OpenGraph tags, and JSON-LD.
 *
 * USAGE:
 * ```ts
 * import { generatePageMetadata } from '@/lib/seo';
 *
 * /**
 * Metadata.
 */
export const metadata = generatePageMetadata({
 *   title: 'About Us',
 *   description: 'Learn about our company...',
 * });
 * ```
 * =============================================================================
 */

import type { Metadata } from "next";
import { config } from "@/lib/config";

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Site-wide SEO configuration.
 * Derived from the central config for Single Source of Truth.
 */
export const siteConfig = {
  name: config.app.name,
  shortName: config.app.shortName,
  description: config.app.description,
  url: config.app.url,
  ogImage: config.app.seo.ogImage,
  twitterHandle: config.app.seo.twitterHandle,
  creator: config.app.author.name,
};

// =============================================================================
// TYPES
// =============================================================================

interface PageMetadataOptions {
  /** Page title (will be appended with site name) */
  title: string;
  /** Page description */
  description?: string;
  /** OpenGraph image URL (absolute or relative) */
  ogImage?: string;
  /** Additional keywords */
  keywords?: string[];
  /** Should search engines index this page? */
  noIndex?: boolean;
  /** Canonical URL override */
  canonical?: string;
}

interface ArticleMetadataOptions extends PageMetadataOptions {
  /** Article publish date */
  publishedTime: string;
  /** Article modification date */
  modifiedTime?: string;
  /** Article authors */
  authors?: string[];
  /** Article tags */
  tags?: string[];
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Generates page metadata with sensible defaults.
 *
 * @param options - Page metadata options
 * @returns Next.js Metadata object
 */
export function generatePageMetadata(options: PageMetadataOptions): Metadata {
  const {
    title,
    description = siteConfig.description,
    ogImage = siteConfig.ogImage,
    keywords = [],
    noIndex = false,
    canonical,
  } = options;

  const fullTitle = `${title} | ${siteConfig.shortName}`;
  const imageUrl = ogImage.startsWith("http")
    ? ogImage
    : `${siteConfig.url}${ogImage}`;

  return {
    title,
    description,
    keywords: ["SaaS", "boilerplate", "Next.js", "indie hacker", ...keywords],
    authors: [{ name: siteConfig.creator }],
    creator: siteConfig.creator,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: canonical || undefined,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: siteConfig.url,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
      creator: siteConfig.twitterHandle,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

/**
 * Generates article metadata for blog posts.
 *
 * @param options - Article metadata options
 * @returns Next.js Metadata object
 */
export function generateArticleMetadata(
  options: ArticleMetadataOptions,
): Metadata {
  const baseMetadata = generatePageMetadata(options);
  const {
    publishedTime,
    modifiedTime,
    authors = [siteConfig.creator],
    tags = [],
  } = options;

  return {
    ...baseMetadata,
    openGraph: {
      ...baseMetadata.openGraph,
      type: "article",
      publishedTime,
      modifiedTime,
      authors,
      tags,
    },
  };
}

// =============================================================================
// JSON-LD HELPERS
// =============================================================================

/**
 * Generates Organization JSON-LD schema.
 */
export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    sameAs: [
      `https://twitter.com/${siteConfig.twitterHandle.replace("@", "")}`,
    ],
  };
}

/**
 * Generates Article JSON-LD schema.
 */
export function generateArticleSchema(options: {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  publishedTime: string;
  modifiedTime?: string;
  authorName: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: options.title,
    description: options.description,
    image: options.imageUrl,
    datePublished: options.publishedTime,
    dateModified: options.modifiedTime || options.publishedTime,
    author: {
      "@type": "Person",
      name: options.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": options.url,
    },
  };
}

/**
 * Generates Product JSON-LD schema (for pricing pages).
 */
export function generateProductSchema(options: {
  name: string;
  description: string;
  price: number;
  currency?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: options.name,
    description: options.description,
    offers: {
      "@type": "Offer",
      price: options.price,
      priceCurrency: options.currency || "USD",
      availability: "https://schema.org/InStock",
    },
  };
}
