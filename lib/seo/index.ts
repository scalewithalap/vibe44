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
 *
 * export const metadata = generatePageMetadata({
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
  keywords: config.app.seo.keywords,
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
  const normalizedOgImage = ogImage.startsWith("http")
    ? ogImage
    : `${siteConfig.url}${ogImage.startsWith("/") ? ogImage : `/${ogImage}`}`;

  const imageType = ogImage.endsWith(".webp")
    ? "image/webp"
    : ogImage.endsWith(".png")
      ? "image/png"
      : ogImage.endsWith(".jpg") || ogImage.endsWith(".jpeg")
        ? "image/jpeg"
        : undefined;

  return {
    title,
    description,
    keywords: [...siteConfig.keywords, ...keywords],
    authors: [{ name: siteConfig.creator }],
    creator: siteConfig.creator,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: canonical || undefined,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonical || siteConfig.url,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      images: [
        {
          url: normalizedOgImage,
          width: 1200,
          height: 630,
          alt: `${title} - ${siteConfig.shortName}`,
          ...(imageType && { type: imageType }),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [normalizedOgImage],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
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
// JSON-LD & AEO SCHEMAS
// =============================================================================

/**
 * Generates WebSite JSON-LD schema for search and answer engines.
 */
export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: ["en-US", "es-ES", "fr-FR"],
  };
}

/**
 * Generates SoftwareApplication JSON-LD schema for software discovery & AI engines.
 */
export function generateSoftwareApplicationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    operatingSystem: "All",
    applicationCategory: "DeveloperApplication",
    description: siteConfig.description,
    url: siteConfig.url,
    image: `${siteConfig.url}/opengraph.webp`,
    offers: {
      "@type": "Offer",
      price: "197.00",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    author: {
      "@type": "Organization",
      name: siteConfig.creator,
      url: config.app.author.url,
    },
  };
}

/**
 * Generates Organization JSON-LD schema.
 */
export function generateOrganizationSchema() {
  const socialLinks = [
    config.app.social.github,
    config.app.social.x,
    config.app.social.youtube,
    config.app.social.linkedin,
    config.app.social.instagram,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    image: `${siteConfig.url}/opengraph.webp`,
    description: siteConfig.description,
    email: config.app.supportEmail,
    sameAs: socialLinks.length > 0
      ? socialLinks
      : [`https://twitter.com/${siteConfig.twitterHandle.replace("@", "")}`],
  };
}

/**
 * Generates FAQPage JSON-LD schema for rich snippets and AI Answer Engine Optimization.
 */
export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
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
