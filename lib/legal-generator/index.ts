/**
 * =============================================================================
 * LEGAL DOCUMENT GENERATOR
 * =============================================================================
 *
 * AI-powered generator for Privacy Policy, Terms of Service, and other legal
 * documents using the Universal AI Provider Adapter. Generates documents
 * based on app configuration.
 *
 * USAGE:
 * ```ts
 * import { generateLegalDocument, publishLegalDocument } from '@/lib/legal-generator';
 *
 * const doc = await generateLegalDocument('privacy_policy');
 * await publishLegalDocument(doc.id);
 * ```
 * =============================================================================
 */

import { generateLegalDocument as generateLegalDocumentAI } from "@/lib/ai/legal";
import { config } from "@/lib/config";
import { db } from "@/lib/db";
import { generatedLegalDocs, type LegalDocType } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";

// =============================================================================
// APP CONTEXT GATHERING
// =============================================================================

interface AppContext {
  appName: string;
  appUrl: string;
  companyEmail: string;
  paymentProvider: string;
  features: string[];
  hasAnalytics: boolean;
  hasNewsletter: boolean;
  hasCookies: boolean;
}

/**
 * Shared projection for legal-document reads. Keep this explicit so callers do
 * not accidentally inherit future internal columns from the table.
 */
const legalDocumentProjection = {
  id: generatedLegalDocs.id,
  type: generatedLegalDocs.type,
  locale: generatedLegalDocs.locale,
  title: generatedLegalDocs.title,
  content: generatedLegalDocs.content,
  version: generatedLegalDocs.version,
  isPublished: generatedLegalDocs.isPublished,
  metadata: generatedLegalDocs.metadata,
  generatedAt: generatedLegalDocs.generatedAt,
  publishedAt: generatedLegalDocs.publishedAt,
  createdAt: generatedLegalDocs.createdAt,
  updatedAt: generatedLegalDocs.updatedAt,
};

/**
 * Gathers app configuration for generating personalized legal documents.
 */
function getAppContext(): AppContext {
  return {
    appName: config.app.name,
    appUrl: config.app.url,
    companyEmail: config.app.supportEmail,
    paymentProvider: config.billing.paymentProvider,
    features: [
      "User authentication and account management",
      "Subscription billing and payments",
      "Email communications",
      "AI-powered features",
    ],
    hasAnalytics: true,
    hasNewsletter: true,
    hasCookies: true,
  };
}

// =============================================================================
// DOCUMENT PROMPTS
// =============================================================================

const DOCUMENT_PROMPTS: Record<LegalDocType, (ctx: AppContext) => string> = {
  privacy_policy: (
    ctx,
  ) => `Generate a comprehensive Privacy Policy for "${ctx.appName}" (${ctx.appUrl}).

COMPANY INFORMATION:
- Company/App Name: ${ctx.appName}
- Website URL: ${ctx.appUrl}
- Contact Email: ${ctx.companyEmail}
- Payment Provider: ${ctx.paymentProvider}

FEATURES THAT COLLECT DATA:
${ctx.features.map((f) => `- ${f}`).join("\n")}
- Analytics: ${ctx.hasAnalytics ? "Yes (privacy-first analytics)" : "No"}
- Newsletter: ${ctx.hasNewsletter ? "Yes (email collection)" : "No"}
- Cookies: ${ctx.hasCookies ? "Yes (essential and functional)" : "No"}

REQUIREMENTS:
1. Write in clear, professional language that's easy to understand
2. Cover all standard privacy policy sections (data collection, usage, sharing, rights, etc.)
3. Be GDPR and CCPA compliant
4. Include sections about third-party services (payment processors, analytics)
5. Include user rights (access, deletion, opt-out)
6. Format using Markdown with proper headings (##, ###)
7. Include a "Last Updated" placeholder at the top
8. Make it comprehensive but not overly verbose

OUTPUT: Return ONLY the Markdown content, no additional commentary.`,

  terms_of_service: (
    ctx,
  ) => `Generate comprehensive Terms of Service for "${ctx.appName}" (${ctx.appUrl}).

COMPANY INFORMATION:
- Company/App Name: ${ctx.appName}
- Website URL: ${ctx.appUrl}
- Contact Email: ${ctx.companyEmail}
- Payment Provider: ${ctx.paymentProvider}

SERVICE FEATURES:
${ctx.features.map((f) => `- ${f}`).join("\n")}

REQUIREMENTS:
1. Write in clear, professional legal language
2. Cover: acceptance of terms, user accounts, acceptable use, payments/subscriptions
3. Include intellectual property, disclaimers, limitation of liability
4. Include termination, governing law, and dispute resolution
5. Format using Markdown with proper headings (##, ###)
6. Include a "Last Updated" placeholder at the top
7. Be comprehensive but readable

OUTPUT: Return ONLY the Markdown content, no additional commentary.`,

  cookie_policy: (
    ctx,
  ) => `Generate a Cookie Policy for "${ctx.appName}" (${ctx.appUrl}).

COMPANY INFORMATION:
- Company/App Name: ${ctx.appName}
- Website URL: ${ctx.appUrl}
- Contact Email: ${ctx.companyEmail}

COOKIE USAGE:
- Essential cookies: Yes (authentication, security)
- Functional cookies: Yes (preferences)
- Analytics cookies: ${ctx.hasAnalytics ? "Yes" : "No"}
- Marketing cookies: No

REQUIREMENTS:
1. Explain what cookies are and how we use them
2. List types of cookies with purposes
3. Explain how users can manage cookies
4. Be GDPR compliant
5. Format using Markdown with proper headings
6. Include "Last Updated" placeholder

OUTPUT: Return ONLY the Markdown content, no additional commentary.`,

  refund_policy: (
    ctx,
  ) => `Generate a Refund/Cancellation Policy for "${ctx.appName}" (${ctx.appUrl}).

COMPANY INFORMATION:
- Company/App Name: ${ctx.appName}
- Website URL: ${ctx.appUrl}
- Contact Email: ${ctx.companyEmail}
- Payment Provider: ${ctx.paymentProvider}

BUSINESS MODEL:
- Subscription-based SaaS product
- Monthly and annual billing options
- Self-service cancellation available

REQUIREMENTS:
1. Clear refund eligibility criteria
2. Cancellation process explanation
3. Prorated refund policy (if applicable)
4. How to request refunds
5. Format using Markdown with proper headings
6. Include "Last Updated" placeholder
7. Be fair but protect the business

OUTPUT: Return ONLY the Markdown content, no additional commentary.`,
};

const DOCUMENT_TITLES: Record<LegalDocType, string> = {
  privacy_policy: "Privacy Policy",
  terms_of_service: "Terms of Service",
  cookie_policy: "Cookie Policy",
  refund_policy: "Refund Policy",
};

// =============================================================================
// GENERATION FUNCTIONS
// =============================================================================

/**
 * Generates a legal document using the Universal AI Provider.
 */
export async function generateLegalDocument(type: LegalDocType) {
  const appContext = getAppContext();
  const prompt = DOCUMENT_PROMPTS[type](appContext);

  // Generate structured document via AI provider adapter
  const result = await generateLegalDocumentAI(type, "en", {
    companyName: appContext.appName,
    companyUrl: appContext.appUrl,
    supportEmail: appContext.companyEmail,
    jurisdiction: "United States",
    additionalContext: prompt,
  });

  const content = result.content;
  const title = result.title || DOCUMENT_TITLES[type];

  if (!content) {
    throw new Error("Failed to generate document content");
  }

  // Get current version for this type
  const existing = await db
    .select({ version: generatedLegalDocs.version })
    .from(generatedLegalDocs)
    .where(
      and(
        eq(generatedLegalDocs.type, type),
        eq(generatedLegalDocs.locale, "en"),
      ),
    )
    .orderBy(desc(generatedLegalDocs.version))
    .limit(1);

  const nextVersion = existing.length > 0 ? (existing[0].version || 0) + 1 : 1;

  // Save to database
  const [doc] = await db
    .insert(generatedLegalDocs)
    .values({
      type,
      title,
      content,
      locale: "en",
      version: nextVersion,
      isPublished: false,
      metadata: appContext,
    })
    .returning(legalDocumentProjection);

  return doc;
}

/**
 * Gets all legal documents (all versions).
 */
export async function getAllLegalDocuments() {
  return db
    .select(legalDocumentProjection)
    .from(generatedLegalDocs)
    .orderBy(desc(generatedLegalDocs.createdAt));
}

/**
 * Gets documents by type, ordered by version.
 */
export async function getLegalDocumentsByType(type: LegalDocType) {
  return db
    .select(legalDocumentProjection)
    .from(generatedLegalDocs)
    .where(eq(generatedLegalDocs.type, type))
    .orderBy(desc(generatedLegalDocs.version));
}

/**
 * Gets the currently published document for a type and locale.
 * Falls back to English if no localized version exists.
 *
 * @param type - Legal document type
 * @param locale - ISO 639-1 locale code (default: "en")
 */
export async function getPublishedLegalDocument(
  type: LegalDocType,
  locale: string = "en",
) {
  const [doc] = await db
    .select(legalDocumentProjection)
    .from(generatedLegalDocs)
    .where(
      and(
        eq(generatedLegalDocs.type, type),
        eq(generatedLegalDocs.isPublished, true),
        eq(generatedLegalDocs.locale, locale),
      ),
    )
    .limit(1);

  // Fallback to English if localized version not found
  if (!doc && locale !== "en") {
    return getPublishedLegalDocument(type, "en");
  }

  return doc || null;
}

/**
 * Gets a specific document by ID.
 */
export async function getLegalDocumentById(id: string) {
  const [doc] = await db
    .select(legalDocumentProjection)
    .from(generatedLegalDocs)
    .where(eq(generatedLegalDocs.id, id))
    .limit(1);

  return doc || null;
}

/**
 * Updates a document's content.
 */
export async function updateLegalDocument(id: string, content: string) {
  const [doc] = await db
    .update(generatedLegalDocs)
    .set({
      content,
      updatedAt: new Date(),
    })
    .where(eq(generatedLegalDocs.id, id))
    .returning(legalDocumentProjection);

  return doc;
}

/**
 * Publishes a document (unpublishes any existing published version of same type).
 */
export async function publishLegalDocument(id: string) {
  // Get the document to find its type
  const doc = await getLegalDocumentById(id);
  if (!doc) {
    throw new Error("Document not found");
  }

  // Atomic transaction: unpublish old → publish new (prevents TOCTOU race)
  return db.transaction(async (tx) => {
    // Unpublish any currently published doc of same type and locale
    await tx
      .update(generatedLegalDocs)
      .set({ isPublished: false, publishedAt: null })
      .where(
        and(
          eq(generatedLegalDocs.type, doc.type as LegalDocType),
          eq(generatedLegalDocs.locale, doc.locale),
          eq(generatedLegalDocs.isPublished, true),
        ),
      );

    // Publish the new one
    const [published] = await tx
      .update(generatedLegalDocs)
      .set({
        isPublished: true,
        publishedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(generatedLegalDocs.id, id))
      .returning(legalDocumentProjection);

    return published;
  });
}

/**
 * Unpublishes a document.
 */
export async function unpublishLegalDocument(id: string) {
  const [doc] = await db
    .update(generatedLegalDocs)
    .set({
      isPublished: false,
      publishedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(generatedLegalDocs.id, id))
    .returning(legalDocumentProjection);

  return doc;
}

/**
 * Deletes a document (cannot delete published documents).
 */
export async function deleteLegalDocument(id: string) {
  const doc = await getLegalDocumentById(id);
  if (!doc) {
    throw new Error("Document not found");
  }

  if (doc.isPublished) {
    throw new Error("Cannot delete a published document. Unpublish it first.");
  }

  await db.delete(generatedLegalDocs).where(eq(generatedLegalDocs.id, id));
}
