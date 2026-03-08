/**
 * =============================================================================
 * AI LEGAL DOCUMENT GENERATOR
 * =============================================================================
 *
 * Uses Gemini to generate legally-structured markdown documents
 * (Privacy Policy, Terms of Service, Cookie Policy, Refund Policy).
 *
 * Leverages structured output (responseSchema) for deterministic results.
 * Locale-aware — generates in the requested language.
 *
 * @example
 * ```ts
 * import { generateLegalDocument } from "@/lib/ai/legal";
 *
 * const result = await generateLegalDocument("privacy_policy", "en", {
 *   companyName: "Acme Inc.",
 *   companyUrl: "https://acme.com",
 *   supportEmail: "support@acme.com",
 *   jurisdiction: "United States",
 * });
 * // result.title  → "Privacy Policy"
 * // result.content → "# Privacy Policy\n\n..."
 * ```
 *
 * @module lib/ai/legal
 */

import { Type } from "@google/genai";
import { getGeminiClient } from "./client";
import type { LegalDocType } from "@/lib/db/schema/legal";

// -----------------------------------------------------------------------------
// CONFIGURATION
// -----------------------------------------------------------------------------

const MODEL_ID = "gemini-3.1-flash-lite-preview";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Context data passed to the AI for document personalization.
 */
export interface LegalDocContext {
  /** Company or product name */
  companyName: string;
  /** Company website URL */
  companyUrl: string;
  /** Support email address */
  supportEmail: string;
  /** Legal jurisdiction (e.g., "United States", "European Union") */
  jurisdiction?: string;
  /** Additional context or requirements */
  additionalContext?: string;
}

/**
 * Result from AI legal document generation.
 */
export interface LegalDocResult {
  /** Document title (e.g., "Privacy Policy") */
  title: string;
  /** Full markdown content */
  content: string;
}

// -----------------------------------------------------------------------------
// DOCUMENT TYPE METADATA
// -----------------------------------------------------------------------------

const DOC_TYPE_META: Record<
  LegalDocType,
  { label: string; description: string }
> = {
  privacy_policy: {
    label: "Privacy Policy",
    description:
      "A comprehensive privacy policy covering data collection, usage, storage, sharing, user rights, and GDPR/CCPA compliance.",
  },
  terms_of_service: {
    label: "Terms of Service",
    description:
      "Terms and conditions for using the service, covering acceptable use, liability limitations, intellectual property, termination, and dispute resolution.",
  },
  cookie_policy: {
    label: "Cookie Policy",
    description:
      "A cookie policy explaining what cookies are used, their purpose, categories (essential, analytics, marketing), and how users can manage preferences.",
  },
  refund_policy: {
    label: "Refund Policy",
    description:
      "A refund and cancellation policy covering eligibility, timeframes, process, exceptions, and subscription cancellation terms.",
  },
};

// -----------------------------------------------------------------------------
// LOCALE LABELS
// -----------------------------------------------------------------------------

const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  pt: "Portuguese",
  it: "Italian",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese",
  ar: "Arabic",
};

// -----------------------------------------------------------------------------
// SYSTEM PROMPT
// -----------------------------------------------------------------------------

function buildLegalSystemPrompt(
  type: LegalDocType,
  locale: string,
  context: LegalDocContext,
): string {
  const meta = DOC_TYPE_META[type];
  const languageName = LOCALE_LABELS[locale] || locale;
  const jurisdiction = context.jurisdiction || "United States";

  return `You are an expert legal document writer specializing in SaaS and technology companies.

TASK: Generate a ${meta.label} for "${context.companyName}".

DOCUMENT REQUIREMENTS:
- ${meta.description}
- Written for a SaaS / web application context.
- Must be legally sound for the jurisdiction: ${jurisdiction}.
- Must include standard legal clauses appropriate for the document type.
- Include the current date as the "Last Updated" date in YYYY-MM-DD format.

COMPANY DETAILS:
- Name: ${context.companyName}
- Website: ${context.companyUrl}
- Contact: ${context.supportEmail}
${context.additionalContext ? `- Additional: ${context.additionalContext}` : ""}

FORMAT:
- Output in clean Markdown format.
- Use proper headings (##), numbered lists, and bold text for emphasis.
- Title should be the document type name (e.g., "${meta.label}").

LANGUAGE: Write the ENTIRE document in ${languageName}. Every heading, paragraph, and clause must be in ${languageName}.

CRITICAL: This must be a complete, production-ready document — not a template with placeholders.`;
}

// -----------------------------------------------------------------------------
// GENERATOR
// -----------------------------------------------------------------------------

/**
 * Generate a legal document using Gemini AI.
 *
 * @param type - The type of legal document to generate
 * @param locale - ISO 639-1 locale code for the document language
 * @param context - Company context for personalization
 * @returns Generated document with title and markdown content
 * @throws Error if Gemini API call fails
 */
export async function generateLegalDocument(
  type: LegalDocType,
  locale: string,
  context: LegalDocContext,
): Promise<LegalDocResult> {
  const client = getGeminiClient();

  const systemInstruction = buildLegalSystemPrompt(type, locale, context);

  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Generate the ${DOC_TYPE_META[type].label} document now.`,
          },
        ],
      },
    ],
    config: {
      systemInstruction,
      temperature: 0.3, // Low creativity — legal docs need precision
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description:
              "The document title (e.g., 'Privacy Policy', 'Terms of Service')",
          },
          content: {
            type: Type.STRING,
            description:
              "The full markdown content of the legal document",
          },
        },
        required: ["title", "content"],
      },
    },
  });

  const raw = response.text?.trim();
  if (!raw) {
    throw new Error(
      `[AI Legal] Gemini returned empty response for ${type} (${locale})`,
    );
  }

  const parsed = JSON.parse(raw) as { title: string; content: string };

  if (!parsed.title || !parsed.content) {
    throw new Error(
      `[AI Legal] Gemini returned incomplete response for ${type} (${locale})`,
    );
  }

  return {
    title: parsed.title,
    content: parsed.content,
  };
}
