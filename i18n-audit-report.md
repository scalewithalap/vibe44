# Global Hardcoded String Audit Report

**Date**: 2026-02-16T18:43:23.252Z
**Total Issues**: 627
**Files Affected**: 177

### `app\(marketing)\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 176 | JSX Attribute (title) | db/schema.ts |

### `app\(protected)\billing\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 28 | Potential String Literal | Manage your subscription and billing information. |

### `app\(protected)\dashboard\analytics\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 43 | Potential String Literal | Detailed performance analytics and insights |

### `app\(protected)\dashboard\organization\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 43 | Potential String Literal | Manage your team members and permissions. |

### `app\(protected)\dashboard\settings\organization\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 56 | JSX Text | No Organization Selected |
| 82 | JSX Text | Failed to load organization details |
| 26 | Potential String Literal | Organization Settings |
| 27 | Potential String Literal | Manage your organization settings and members |

### `app\(protected)\dashboard\settings\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 132 | JSX Text | Profile |
| 140 | JSX Text | Notifications |
| 147 | JSX Text | Security |
| 154 | JSX Text | Developer |
| 161 | JSX Text | Activity |

### `app\(protected)\onboarding\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 195 | JSX Attribute (alt) | AgentNative Logo |

### `app\(protected)\super-admin\affiliates\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 28 | Potential String Literal | Affiliate Management - Admin Panel |
| 29 | Potential String Literal | Manage affiliate applications and payouts |

### `app\(protected)\super-admin\contacts\contact-detail-sheet.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 179 | JSX Text | Status |
| 186 | JSX Attribute (placeholder) | Select status |

### `app\(protected)\super-admin\organizations\organizations-table.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 232 | JSX Text | Open menu |

### `app\(protected)\super-admin\webhooks\page.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 357 | JSX Text | Stripe |
| 358 | JSX Text | Polar |
| 359 | JSX Text | Lemon Squeezy |

### `app\actions\admin.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 634 | Potential String Literal | , errorText);
      return {
        success: false,
        error: t( |
| 647 | Potential String Literal | Manually triggered credit usage reset |

### `app\actions\affiliate.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 144 | Potential String Literal | User submitted affiliate application |

### `app\actions\mfa.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 115 | Potential String Literal | , error);
    return { success: false, error: t( |
| 167 | Potential String Literal | , error);
    return { success: false, error: t( |
| 202 | Potential String Literal | , error);
    return { success: false, error: t( |
| 235 | Potential String Literal | , error);
      return null;
    }

    // Get enrolled TOTP factors
    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const totpFactors =
      factorsData?.totp?.filter((f) => f.status ===  |
| 258 | Potential String Literal | , error);
    return null;
  }
}

// =============================================================================
// LIST MFA FACTORS
// =============================================================================

/**
 * List all enrolled MFA factors for the authenticated user.
 */
export async function listMfaFactors(): Promise<MfaFactor[]> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return [];

    const { data, error } = await supabase.auth.mfa.listFactors();

    if (error) {
      captureError(error,  |
| 284 | Potential String Literal | , error);
      return [];
    }

    return (data.totp ?? []).map(
      (f: {
        id: string;
        friendly_name?: string;
        factor_type: string;
        status: string;
        created_at: string;
        updated_at: string;
      }) => ({
        id: f.id,
        friendlyName: f.friendly_name ?? null,
        factorType: f.factor_type,
        status: f.status,
        createdAt: f.created_at,
        updatedAt: f.updated_at,
      }),
    );
  } catch (error) {
    captureError(error,  |
| 307 | Potential String Literal | , error);
    return [];
  }
}

// =============================================================================
// UNENROLL MFA
// =============================================================================

/**
 * Remove an enrolled MFA factor.
 *
 * Requires the user to be at AAL2 (MFA-verified session) to unenroll.
 */
export async function unenrollMfa(factorId: string): Promise<MfaVerifyResult> {
  const t = await getTranslations( |
| 343 | Potential String Literal | , error);
    return { success: false, error: t( |

### `app\actions\onboarding.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 114 | Potential String Literal | User completed onboarding |
| 205 | Potential String Literal | User saved onboarding preferences |

### `app\actions\organization.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 285 | Potential String Literal | Admin access required |
| 334 | Potential String Literal | Organization not found |
| 392 | Potential String Literal | Not a member of this organization |
| 401 | Potential String Literal | Organization not found |
| 563 | Potential String Literal | Not a member of this organization |
| 634 | Potential String Literal | Admin access required |
| 643 | Potential String Literal | Member not found |
| 695 | Potential String Literal | Admin access required |
| 704 | Potential String Literal | Member not found |
| 763 | Potential String Literal | Organization not found |
| 827 | Potential String Literal | Admin access required |
| 840 | Potential String Literal | Organization not found |
| 995 | Potential String Literal | Admin access required |
| 1052 | Potential String Literal | Admin access required |
| 1109 | Potential String Literal | Invitation not found |
| 1177 | Potential String Literal | Invitation not found |
| 285 | Return Error | Admin access required |
| 334 | Return Error | Organization not found |
| 392 | Return Error | Not a member of this organization |
| 401 | Return Error | Organization not found |
| 563 | Return Error | Not a member of this organization |
| 634 | Return Error | Admin access required |
| 643 | Return Error | Member not found |
| 695 | Return Error | Admin access required |
| 704 | Return Error | Member not found |
| 763 | Return Error | Organization not found |
| 827 | Return Error | Admin access required |
| 840 | Return Error | Organization not found |
| 995 | Return Error | Admin access required |
| 1052 | Return Error | Admin access required |
| 1109 | Return Error | Invitation not found |
| 1177 | Return Error | Invitation not found |

### `app\actions\passkeys.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 91 | Potential String Literal | , error);
    return [];
  }
}

// =============================================================================
// RENAME PASSKEY
// =============================================================================

/**
 * Rename a passkey |
| 136 | Potential String Literal | , error);
    return { success: false, error: t( |
| 172 | Potential String Literal | , error);
    return { success: false, error: t( |

### `app\actions\support-tickets.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 726 | Potential String Literal | Started a new support chat from widget |

### `app\actions\user.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 221 | Potential String Literal | User initiated account deletion |

### `app\api\admin\blog-categories\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 46 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 72 | Potential String Literal | Invalid request |
| 90 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\admin\blog-categories\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 48 | Potential String Literal | Invalid request |
| 63 | Potential String Literal | Category not found |
| 70 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 102 | Potential String Literal | Category not found |
| 109 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\admin\conversations\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 43 | Potential String Literal | Failed to fetch conversations |

### `app\api\admin\conversations\[id]\reply\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 70 | Potential String Literal | Failed to send reply |

### `app\api\admin\conversations\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 47 | Potential String Literal | Conversation not found |
| 56 | Potential String Literal | Failed to fetch conversation |
| 84 | Potential String Literal | Invalid status. Must be: active, resolved, or escalated |
| 97 | Potential String Literal | Failed to update conversation |

### `app\api\admin\knowledge-base\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 66 | Potential String Literal | Forbidden: Admin access required |
| 124 | Potential String Literal | , error);
      return NextResponse.json(
        { error:  |
| 140 | Potential String Literal | Internal server error |
| 171 | Potential String Literal | Invalid request |
| 185 | Potential String Literal | , embeddingError);
      // Continue without embedding - can be regenerated later
    }

    // Insert document with embedding
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase
      .from( |
| 206 | Potential String Literal | , error);
      return NextResponse.json(
        { error:  |
| 221 | Potential String Literal | Internal server error |
| 252 | Potential String Literal | Document ID required |
| 260 | Potential String Literal | Invalid document ID |
| 273 | Potential String Literal | , error);
      return NextResponse.json(
        { error:  |
| 284 | Potential String Literal | Internal server error |
| 327 | Potential String Literal | Invalid request |
| 377 | Potential String Literal | ,
          embeddingError,
        );
        // Continue without updating embedding
      }
    }

    // Update document (reuse existing supabase client)
    const { data, error } = await supabase
      .from( |
| 393 | Potential String Literal | , error);
      return NextResponse.json(
        { error:  |
| 407 | Potential String Literal | Internal server error |
| 65 | Return Error | Forbidden: Admin access required |

### `app\api\admin\legal\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 55 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 81 | Potential String Literal | Invalid document type |
| 95 | Potential String Literal | , error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            :  |

### `app\api\admin\legal\[id]\publish\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 46 | Potential String Literal | , error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message :  |
| 81 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\admin\legal\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 46 | Potential String Literal | Document not found |
| 53 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 92 | Potential String Literal | Document not found |
| 102 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 131 | Potential String Literal | , error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message :  |

### `app\api\admin\posts\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 50 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 76 | Potential String Literal | Invalid request |
| 100 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\admin\posts\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 51 | Potential String Literal | Post not found |
| 56 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 86 | Potential String Literal | Invalid request |
| 103 | Potential String Literal | Post not found |
| 108 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 139 | Potential String Literal | Post not found |
| 144 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\admin\support-tickets\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 100 | Potential String Literal | Failed to fetch support tickets |

### `app\api\admin\support-tickets\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 60 | Potential String Literal | Ticket not found |
| 111 | Potential String Literal | Failed to fetch ticket |

### `app\api\admin\users\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 71 | Potential String Literal | Failed to fetch users |

### `app\api\analytics\activity\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 66 | Potential String Literal | Failed to fetch activity |

### `app\api\analytics\overview\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 149 | Potential String Literal | Avg. Order |
| 162 | Potential String Literal | Failed to fetch analytics |

### `app\api\analytics\revenue\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 103 | Potential String Literal | Failed to fetch revenue |

### `app\api\analytics\sales\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 81 | Potential String Literal | Failed to fetch sales |

### `app\api\auth\passkey\authenticate\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 64 | Potential String Literal | Invalid phase |
| 66 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 115 | Potential String Literal | Passkey not found |
| 129 | Potential String Literal | Invalid client data |
| 147 | Potential String Literal | Challenge expired or not found |
| 176 | Potential String Literal | Authentication verification failed |
| 198 | Potential String Literal | User not found |
| 210 | Potential String Literal | , linkError);
    return NextResponse.json(
      { error:  |
| 223 | Potential String Literal | Failed to create session token |

### `app\api\auth\passkey\register\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 62 | Potential String Literal | Not authenticated |
| 74 | Potential String Literal | Invalid phase |
| 76 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 153 | Potential String Literal | Challenge expired or not found |
| 172 | Potential String Literal | Registration verification failed |

### `app\api\auth\reset-password\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 70 | Potential String Literal | Invalid or expired reset link |
| 79 | Potential String Literal | , error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Log activity
    await logActivity({
      userId: user.id,
      action:  |
| 87 | Potential String Literal | Password reset completed |
| 92 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\billing\cancel\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 48 | Potential String Literal | No active subscription |
| 62 | Potential String Literal | Subscription cancelled (at period end) |
| 67 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\billing\checkout\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 58 | Potential String Literal | Invalid request |
| 68 | Potential String Literal | Cannot create checkout for free tier |
| 80 | Potential String Literal | Profile not found |
| 131 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 146 | Potential String Literal | Method not allowed |

### `app\api\billing\guest-checkout\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 70 | Potential String Literal | Invalid input |
| 100 | Potential String Literal | An account with this email already exists. Please log in first. |
| 110 | Potential String Literal | Failed to create account. Please try again. |
| 117 | Potential String Literal | Failed to create account. Please try again. |
| 253 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\billing\portal\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 54 | Potential String Literal | No subscription found |
| 56 | Potential String Literal | You need to subscribe to a plan before accessing the billing portal. |
| 82 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\billing\subscription\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 51 | Potential String Literal | Profile not found |
| 71 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\dashboard\stats\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 72 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\developer\keys\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 75 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 108 | Potential String Literal | Invalid request |
| 123 | Potential String Literal | Maximum 10 API keys allowed |
| 171 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\developer\keys\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 55 | Potential String Literal | API key not found |
| 67 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 101 | Potential String Literal | Invalid request |
| 115 | Potential String Literal | API key not found |
| 127 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\health\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 84 | Potential String Literal | Redis not configured (rate limiting disabled) |
| 152 | Potential String Literal | QStash not configured (cron jobs disabled) |
| 162 | Potential String Literal | QStash signing keys not configured |

### `app\api\invitations\[token]\accept\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 32 | Potential String Literal | Token is required |

### `app\api\invitations\[token]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 32 | Potential String Literal | Token is required |

### `app\api\invoices\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 52 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\invoices\[id]\download\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 45 | Potential String Literal | Invoice not found |
| 102 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\legal\[type]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 40 | Potential String Literal | Invalid document type |
| 52 | Potential String Literal | Document not found |
| 67 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\projects\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 54 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 96 | Potential String Literal | Invalid project data |
| 100 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\projects\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 56 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 95 | Potential String Literal | Project not found |
| 102 | Potential String Literal | Invalid update data |
| 106 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\qstash\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 40 | JSX Text | Promise |
| 71 | Potential String Literal | Invalid JSON payload |
| 77 | Potential String Literal | QStash receiver not configured |
| 87 | Potential String Literal | Unauthorized - Invalid signature |
| 104 | Potential String Literal | Missing task type in payload |
| 134 | Potential String Literal | Task execution failed |

### `app\api\support\chat\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 154 | JSX Text | = 9 && istHours |
| 249 | Potential String Literal | Invalid request |
| 347 | Potential String Literal | , ragError);
      // Continue without RAG context
    }

    // Combine user context with knowledge base context
    const fullContext = [userContext \|\|  |
| 543 | Potential String Literal | , err);
        // Fall through to normal AI response on error
      }
    }

    // Handle escalation confirmation BEFORE generating AI response
    if (pendingEscalation && activeConversationId && user) {
      const confirmation = isConfirmation(message);

      if (confirmation ===  |
| 626 | Potential String Literal | , err);
          }
        } else {
          // Outside official hours - ask user to describe their issue
          const offlineMessage =
             |
| 759 | Potential String Literal | Failed to process message |

### `app\api\support\conversations\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 39 | Potential String Literal | Authentication required |
| 73 | Potential String Literal | Failed to fetch conversations |
| 105 | Potential String Literal | Failed to fetch conversations |
| 121 | Potential String Literal | Invalid request |
| 133 | Potential String Literal | Authentication required |
| 150 | Potential String Literal | Failed to create conversation |
| 159 | Potential String Literal | Failed to create conversation |

### `app\api\support\conversations\[id]\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 47 | Potential String Literal | Authentication required |
| 79 | Potential String Literal | Conversation not found |
| 85 | Potential String Literal | Failed to fetch conversation |
| 117 | Potential String Literal | Failed to fetch conversation |
| 134 | Potential String Literal | Invalid request |
| 146 | Potential String Literal | Authentication required |
| 162 | Potential String Literal | Conversation not found |
| 168 | Potential String Literal | Failed to update conversation |
| 177 | Potential String Literal | Failed to update conversation |
| 197 | Potential String Literal | Authentication required |
| 211 | Potential String Literal | Failed to delete conversation |
| 220 | Potential String Literal | Failed to delete conversation |

### `app\api\support\transcribe\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 40 | Potential String Literal | No audio file provided |
| 59 | Potential String Literal | Invalid audio format. Supported: webm, mp3, wav, ogg, m4a |
| 68 | Potential String Literal | Audio file too large. Maximum 10MB allowed. |
| 78 | Potential String Literal | Could not transcribe audio. Please try again. |
| 90 | Potential String Literal | Failed to transcribe audio |

### `app\api\support\voice\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 61 | Potential String Literal | Invalid request |
| 76 | Potential String Literal | Failed to generate voice stream |
| 116 | Potential String Literal | Failed to generate voice |

### `app\api\upload\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 59 | Potential String Literal | Invalid request. Required: { bucket, filename, contentType, fileSize } |
| 121 | Potential String Literal | , error);
      return NextResponse.json(
        { error:  |
| 140 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\user\activity\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 62 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\user\avatar\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 50 | Potential String Literal | Invalid request. Required: { contentType } |
| 94 | Potential String Literal | , error);
      return NextResponse.json(
        { error:  |
| 112 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 140 | Potential String Literal | Invalid request. Required: { publicUrl } |
| 158 | Potential String Literal | Profile avatar updated |
| 163 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 205 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\user\delete-account\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 53 | Potential String Literal | Email confirmation does not match |
| 62 | Potential String Literal | User requested account deletion |
| 105 | Potential String Literal | , adminError);
      // Continue even if admin deletion fails - data is deleted
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error( |
| 111 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\user\notifications\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 67 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 97 | Potential String Literal | Invalid request |
| 121 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\user\onboarding\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 59 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 89 | Potential String Literal | Invalid request |
| 116 | Potential String Literal | User completed onboarding flow |
| 122 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\user\profile\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 61 | Potential String Literal | Profile not found |
| 73 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 103 | Potential String Literal | Invalid profile data |
| 118 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\waitlist\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 58 | Potential String Literal | Invalid email address |
| 66 | Potential String Literal | Email already registered |
| 71 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |

### `app\api\webhooks\creem\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 35 | Potential String Literal | Missing creem-signature header |
| 55 | Potential String Literal | Webhook handler failed |

### `app\api\webhooks\dodo\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 31 | Potential String Literal | Missing webhook-signature header |
| 51 | Potential String Literal | Webhook handler failed |

### `app\api\webhooks\lemon-squeezy\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 39 | Potential String Literal | Missing signature header |
| 62 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 77 | Potential String Literal | Method not allowed |

### `app\api\webhooks\polar\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 40 | Potential String Literal | Missing signature header |
| 63 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 78 | Potential String Literal | Method not allowed |

### `app\api\webhooks\stripe\route.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 39 | Potential String Literal | Missing signature header |
| 62 | Potential String Literal | , error);
    return NextResponse.json(
      { error:  |
| 77 | Potential String Literal | Method not allowed |

### `app\layout.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 140 | Potential String Literal | group border-border bg-background text-foreground |

### `components\auth\auth-branding.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 95 | JSX Attribute (alt) | Logo |

### `components\dashboard\settings\avatar-upload.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 120 | Potential String Literal | , error);
        toast.error(
          error instanceof Error ? error.message : t( |
| 143 | Potential String Literal | , error);
      toast.error(t( |

### `components\dashboard\settings\passkey-settings.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 354 | JSX Attribute (title) | Rename |
| 361 | JSX Attribute (title) | Delete |

### `components\dashboard\settings\settings-form.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 254 | JSX Attribute (placeholder) | m@example.com |

### `components\i18n\locale-switcher.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 75 | JSX Attribute (aria-label) | Change language |

### `components\marketing\pricing-section.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 109 | Potential String Literal | , error);
        toast.error(t( |

### `components\marketing\unique\code-browser.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 33 | JSX Attribute (title) | Untitled |

### `components\organization\invite-member-dialog.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 43 | JSX Text | Promise |

### `components\organization\team-member-list.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 51 | JSX Text | Promise |
| 52 | JSX Text | Promise |

### `components\seo\json-ld.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 19 | JSX Text | \| Record |

### `components\super-admin\conversations\conversation-viewer.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 57 | JSX Text | Promise |
| 223 | Potential String Literal | , error);
      // Remove optimistic message on error
      setLocalMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInputValue(message);
    } finally {
      setIsSending(false);
    }
  }, [inputValue, isSending, conversationId, onSendMessage]);

  // Handle Enter key to send
  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key ===  |

### `components\super-admin\conversations\conversations-list.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 86 | JSX Text | Inbox |

### `components\super-admin\knowledge-base\category-filter.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 76 | JSX Text | All Documents |

### `components\super-admin\knowledge-base\document-card.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 104 | JSX Text | Actions |

### `components\super-admin\knowledge-base\document-editor-dialog.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 69 | JSX Text | Promise |
| 192 | JSX Text | General |
| 193 | JSX Text | FAQ |
| 194 | JSX Text | Product |
| 195 | JSX Text | Billing |
| 196 | JSX Text | Technical |
| 188 | JSX Attribute (placeholder) | Select one |
| 265 | JSX Attribute (placeholder) | Supports **markdown**, lists, headings, etc. |

### `components\super-admin\layout\nav-admin.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 161 | JSX Text | More |

### `components\super-admin\posts\post-editor.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 246 | JSX Text | Category |
| 255 | JSX Text | No Category |
| 216 | JSX Attribute (placeholder) | post-url-slug |
| 239 | JSX Attribute (placeholder) | https://... |
| 252 | JSX Attribute (placeholder) | Select a category |
| 273 | JSX Attribute (title) | Bold |
| 281 | JSX Attribute (title) | Italic |
| 293 | JSX Attribute (title) | Unordered List |
| 301 | JSX Attribute (title) | Ordered List |
| 313 | JSX Attribute (title) | Link |
| 321 | JSX Attribute (title) | Image |
| 329 | JSX Attribute (title) | Code Block |

### `components\super-admin\users\users-table.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 206 | JSX Text | Open menu |

### `components\support\chat-home.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 190 | JSX Text | AgentNative |

### `components\support\chat-input.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 21 | JSX Text | Promise |

### `components\support\chat-search.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 42 | JSX Attribute (placeholder) | Search help articles... |
| 31 | Potential String Literal | How to setup API keys |
| 32 | Potential String Literal | Billing and subscription tiers |
| 33 | Potential String Literal | Deploying AI Agents |

### `components\support\chat-widget.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 1081 | JSX Text | Toggle Chat |
| 283 | Potential String Literal | , err);
        setError(tError( |
| 330 | Potential String Literal | , err);
      setError(tError( |
| 608 | Potential String Literal | , error);
    } finally {
      setIsTranscribing(false);
    }
  };

  // Handle sending a message to AI
  const handleSend = async (content: string, isVoiceInput = false) => {
    if (!content.trim()) return;
    // For guests, we need a session ID (or we |
| 861 | Potential String Literal | , response.status, errorData);
        throw new Error(errorData.error \|\| tError( |
| 901 | Potential String Literal | , decodeError);
        audioContext.close();
        throw decodeError;
      }
    } catch (error) {
      console.error( |
| 906 | Potential String Literal | , error);
      setSpeakingMessageId(null);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // Chat is always ready - guests get session ID on first message, authenticated users use lazy conversation creation
  const isChatReady = true;

  // Hide widget on admin pages - admins have their own conversation panel
  const isAdminPage = pathname?.startsWith( |

### `components\theme-toggle.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 38 | JSX Text | Toggle theme |
| 68 | JSX Text | Toggle theme |

### `components\ui\accordion.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 13 | JSX Text | Is it accessible? |
| 14 | JSX Text | Yes. |

### `components\ui\alert-dialog.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Delete |
| 11 | JSX Text | Are you sure? |
| 14 | JSX Text | Cancel |
| 15 | JSX Text | Continue |

### `components\ui\alert.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Heads up! |
| 39 | JSX Text | & VariantProps |

### `components\ui\aspect-ratio.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 9 | JSX Attribute (alt) | Image |

### `components\ui\badge.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 10 | JSX Text | Badge |
| 47 | JSX Text | , VariantProps |

### `components\ui\breadcrumb.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 9 | JSX Text | Home |
| 13 | JSX Text | Current Page |
| 113 | JSX Text | More |
| 25 | JSX Attribute (aria-label) | breadcrumb |

### `components\ui\button-group.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 38 | JSX Text | & VariantProps |

### `components\ui\button.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 19 | JSX Text | Login |
| 77 | JSX Text | , VariantProps |

### `components\ui\card.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 16 | JSX Text | Notifications |
| 17 | JSX Text | You have 3 unread messages. |
| 20 | JSX Text | Content goes here... |
| 23 | JSX Text | Mark all as read |

### `components\ui\carousel.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 215 | JSX Text | Previous slide |
| 245 | JSX Text | Next slide |

### `components\ui\checkbox.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 9 | JSX Text | Accept terms |

### `components\ui\collapsible.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Can I use this in my project? |
| 9 | JSX Text | Yes. Free to use. |

### `components\ui\command.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 10 | JSX Text | No results found. |
| 12 | JSX Text | Calendar |
| 13 | JSX Text | Search Emoji |
| 14 | JSX Text | Calculator |
| 8 | JSX Attribute (placeholder) | Type a command or search... |

### `components\ui\context-menu.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Right Click Here |
| 10 | JSX Text | Edit |

### `components\ui\dialog.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 25 | JSX Text | Open |
| 28 | JSX Text | Are you sure? |

### `components\ui\drawer.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Open |
| 11 | JSX Text | Title |

### `components\ui\dropdown-menu.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Open |
| 10 | JSX Text | Item 1 |

### `components\ui\empty.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 60 | JSX Text | & VariantProps |

### `components\ui\field.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 95 | JSX Text | & VariantProps |

### `components\ui\form.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 19 | JSX Text | Username |
| 52 | JSX Text | = FieldPath |
| 67 | JSX Text | = FieldPath |

### `components\ui\hover-card.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Hover |

### `components\ui\input-group.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 74 | JSX Text | & VariantProps |

### `components\ui\input.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 11 | JSX Attribute (placeholder) | name@example.com |

### `components\ui\item.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 105 | JSX Text | & VariantProps |

### `components\ui\label.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 11 | JSX Text | Email |

### `components\ui\menubar.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 9 | JSX Text | File |
| 11 | JSX Text | New Tab |

### `components\ui\navigation-menu.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 10 | JSX Text | Item One |
| 12 | JSX Text | Link |

### `components\ui\pagination.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 37 | JSX Attribute (aria-label) | pagination |

### `components\ui\popover.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Open |
| 9 | JSX Text | Place content for the popover here. |

### `components\ui\radio-group.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 10 | JSX Text | Option One |
| 14 | JSX Text | Option Two |

### `components\ui\resizable.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | One |
| 10 | JSX Text | Two |

### `components\ui\select.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 12 | JSX Text | Light |
| 13 | JSX Text | Dark |
| 14 | JSX Text | System |
| 9 | JSX Attribute (placeholder) | Theme |

### `components\ui\separator.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 8 | JSX Text | Headline |
| 10 | JSX Text | Content |

### `components\ui\sheet.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 24 | JSX Text | Open |
| 25 | JSX Text | Menu Content |

### `components\ui\sidebar.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 17 | JSX Text | Dashboard |
| 23 | JSX Text | Page Content |
| 229 | JSX Text | Sidebar |
| 230 | JSX Text | Displays the mobile sidebar. |
| 307 | JSX Text | Toggle Sidebar |
| 319 | JSX Attribute (aria-label) | Toggle Sidebar |
| 322 | JSX Attribute (title) | Toggle Sidebar |

### `components\ui\sonner.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 12 | Potential String Literal | Sunday, December 03, 2023 at 9:00 AM |

### `components\ui\spinner.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 16 | JSX Attribute (aria-label) | Loading |

### `components\ui\table.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 7 | JSX Text | A list of your recent invoices. |
| 10 | JSX Text | Invoice |
| 11 | JSX Text | Status |
| 12 | JSX Text | Method |
| 13 | JSX Text | Amount |
| 18 | JSX Text | INV001 |
| 19 | JSX Text | Paid |
| 20 | JSX Text | Credit Card |

### `components\ui\tabs.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 9 | JSX Text | Account |
| 10 | JSX Text | Password |
| 12 | JSX Text | Make changes to your account here. |
| 13 | JSX Text | Change your password here. |

### `components\ui\textarea.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 10 | JSX Attribute (placeholder) | Type your message here. |

### `components\ui\toggle.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 7 | JSX Attribute (aria-label) | Toggle italic |

### `components\ui\tooltip.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 9 | JSX Text | Hover me |
| 11 | JSX Text | Add to library |

### `lib\affiliate\internal.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 51 | Potential String Literal | Invalid affiliate code |
| 82 | Potential String Literal | Failed to track click |
| 106 | Potential String Literal | Referral not found |
| 110 | Potential String Literal | Already converted |
| 120 | Potential String Literal | Affiliate not found |
| 154 | Potential String Literal | Failed to convert referral |
| 51 | Return Error | Invalid affiliate code |
| 82 | Return Error | Failed to track click |
| 106 | Return Error | Referral not found |
| 110 | Return Error | Already converted |
| 120 | Return Error | Affiliate not found |
| 154 | Return Error | Failed to convert referral |

### `lib\ai\elevenlabs.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 129 | Potential String Literal | , error);
    throw error;
  }
}

/**
 * Generate voice and return as base64 encoded string.
 * Useful for embedding in JSON responses.
 */
export async function generateVoiceBase64(
  text: string,
  options: VoiceOptions = {},
): Promise<{ audio: string; contentType: string }> {
  const { audioBuffer, contentType } = await generateVoice(text, options);

  // Convert ArrayBuffer to base64 using Node.js Buffer (more reliable than btoa)
  const audio = Buffer.from(audioBuffer).toString( |
| 238 | Potential String Literal | Calm, natural conversational voice |
| 244 | Potential String Literal | Warm and friendly |
| 250 | Potential String Literal | Well-rounded and versatile |
| 256 | Potential String Literal | Emotional range, young |
| 262 | Potential String Literal | Deep, authoritative |
| 268 | Potential String Literal | Crisp and clear |
| 274 | Potential String Literal | Deep, professional |
| 280 | Potential String Literal | Raspy, dynamic |

### `lib\ai\embeddings.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 143 | Potential String Literal | , error);
      return [];
    }

    return (data as KnowledgeDoc[]) \|\| [];
  } catch (error) {
    console.error( |

### `lib\analytics\types.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 212 | JSX Text | Record |

### `lib\api\openapi.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 27 | Potential String Literal | Production server |
| 31 | Potential String Literal | System health and monitoring |
| 32 | Potential String Literal | User profile operations |
| 33 | Potential String Literal | API key management |
| 34 | Potential String Literal | Subscription and invoice operations |
| 35 | Potential String Literal | Support ticket operations |
| 36 | Potential String Literal | Admin-only operations |
| 43 | Potential String Literal | Returns the health status of all critical dependencies (Database, Redis, Payment Provider, QStash). Returns 503 if any dependency is unhealthy. |
| 48 | Potential String Literal | System healthy or degraded |
| 58 | Potential String Literal | System unhealthy |
| 74 | Potential String Literal | Returns the authenticated user |
| 79 | Potential String Literal | Successful response |
| 98 | Potential String Literal | Returns all API keys for the authenticated user. |
| 103 | Potential String Literal | Successful response |
| 120 | Potential String Literal | Creates a new API key for the authenticated user. |
| 130 | Potential String Literal | Key name |
| 133 | Potential String Literal | Comma-separated scopes |
| 143 | Potential String Literal | API key created |
| 159 | Potential String Literal | Revokes an API key, making it unusable. |
| 175 | Potential String Literal | API key revoked |
| 178 | Potential String Literal | API key not found |
| 187 | Potential String Literal | Returns the current user |
| 192 | Potential String Literal | Successful response |
| 208 | Potential String Literal | Creates a checkout session for subscription signup or upgrade. |
| 221 | Potential String Literal | Price ID from payment provider |
| 225 | Potential String Literal | Redirect on success |
| 229 | Potential String Literal | Redirect on cancel |
| 239 | Potential String Literal | Checkout session created |
| 247 | Potential String Literal | Checkout URL to redirect to |
| 261 | Potential String Literal | Creates a billing portal session for subscription management. |
| 267 | Potential String Literal | Portal session created |
| 275 | Potential String Literal | Portal URL to redirect to |
| 289 | Potential String Literal | Returns the current user |
| 295 | Potential String Literal | Usage statistics |
| 311 | Potential String Literal | Returns all invoices for the authenticated user. |
| 316 | Potential String Literal | Invoice list |
| 335 | Potential String Literal | Returns all support tickets for the authenticated user. |
| 340 | Potential String Literal | Ticket list |
| 357 | Potential String Literal | Creates a new support ticket. |
| 391 | Potential String Literal | Ticket created |
| 407 | Potential String Literal | Returns a paginated list of all users. Admin only. |
| 415 | Potential String Literal | Page number |
| 421 | Potential String Literal | Items per page |
| 426 | Potential String Literal | User list |
| 445 | Potential String Literal | Forbidden - Admin only |
| 457 | Potential String Literal | Use your API key or JWT token |
| 470 | Potential String Literal | Uptime in seconds |
| 529 | Potential String Literal | Full API key (shown only once) |
| 562 | Potential String Literal | Amount in cents |

### `lib\auth\csrf.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 258 | JSX Text | Record |
| 22 | Potential String Literal | Invalid CSRF token |
| 236 | Potential String Literal | Invalid CSRF token |
| 237 | Potential String Literal | Please refresh the page and try again. |
| 22 | Return Error | Invalid CSRF token |

### `lib\billing\usage.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 140 | Potential String Literal | You have run out of credits. Please upgrade. |
| 142 | Potential String Literal | Billing error. Please try again. |
| 173 | Potential String Literal | , error);
      return {
        success: false,
        error:  |
| 140 | Return Error | You have run out of credits. Please upgrade. |
| 142 | Return Error | Billing error. Please try again. |

### `lib\config.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 45 | Potential String Literal | The high-leverage Next.js boilerplate for founders & agencies. Ship your first SaaS and hit $10K/month fast. |
| 406 | Potential String Literal | Perfect for getting started |
| 427 | Potential String Literal | For indie hackers and solo founders. |
| 476 | Potential String Literal | For small agencies and teams |

### `lib\constants\mock-data.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 123 | Potential String Literal | Active Now |

### `lib\email\index.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 144 | JSX Text | Hello! |
| 361 | Potential String Literal | Pro Plan - Monthly |
| 451 | Potential String Literal | Hi, I would love to discuss... |

### `lib\email\providers\postmark.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 137 | Potential String Literal | , data);
        return {
          success: false,
          error: data.Message \|\|  |
| 149 | Potential String Literal | , error);
      return {
        success: false,
        error: error instanceof Error ? error.message :  |
| 201 | Potential String Literal | , data);
        return emails.map(() => ({
          success: false,
          error: data.Message \|\|  |
| 218 | Potential String Literal | , error);
      return emails.map(() => ({
        success: false,
        error: error instanceof Error ? error.message :  |

### `lib\email\providers\resend.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 123 | Potential String Literal | , error);
        return {
          success: false,
          error: error.message,
        };
      }

      return {
        success: true,
        id: data?.id,
      };
    } catch (error) {
      console.error( |
| 135 | Potential String Literal | , error);
      return {
        success: false,
        error: error instanceof Error ? error.message :  |
| 169 | Potential String Literal | , error);
        // Return failure for all emails
        return emails.map(() => ({
          success: false,
          error: error.message,
        }));
      }

      // Map results
      return (data?.data \|\| []).map((result) => ({
        success: true,
        id: result.id,
      }));
    } catch (error) {
      console.error( |
| 183 | Potential String Literal | , error);
      // Return failure for all emails
      return emails.map(() => ({
        success: false,
        error: error instanceof Error ? error.message :  |

### `lib\email\templates\contact-notification.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 51 | JSX Text | From: |
| 55 | JSX Text | Phone: |
| 59 | JSX Text | Subject: |
| 62 | JSX Text | Date: |
| 69 | JSX Text | Message: |

### `lib\email\templates\payment-receipt.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 60 | JSX Text | Amount Paid |
| 68 | JSX Text | Date |
| 76 | JSX Text | Description |
| 85 | JSX Text | Invoice # |

### `lib\email\templates\subscription-confirmed.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 56 | JSX Text | Plan: |
| 58 | JSX Text | Amount: |
| 60 | JSX Text | Next billing: |

### `lib\invoices\pdf.tsx`

| Line | Type | Text |
| :--- | :--- | :--- |
| 175 | JSX Text | INVOICE |
| 187 | JSX Text | Bill To |
| 197 | JSX Text | Status: |
| 207 | JSX Text | Qty |
| 208 | JSX Text | Price |
| 209 | JSX Text | Total |
| 228 | JSX Text | Subtotal |
| 232 | JSX Text | Total |

### `lib\payments\providers\creem.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 312 | Potential String Literal | , error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |

### `lib\payments\providers\lemon-squeezy.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 194 | Potential String Literal | ,
        error,
      );
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |
| 238 | Potential String Literal | Customer portal URL not available. Customer may not have an active subscription. |
| 253 | Potential String Literal | ,
        error,
      );
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |
| 307 | Potential String Literal | Invalid webhook signature |
| 403 | Potential String Literal | , error);

      // Log failure if we started tracking
      if (logId) {
        await logWebhookEventComplete(
          logId,
          false,
          error instanceof Error ? error.message :  |
| 849 | Potential String Literal | , error);
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * Lemon Squeezy |
| 887 | Potential String Literal | , error);
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Gets or creates a Lemon Squeezy customer for a user.
   * Note: Lemon Squeezy creates customers automatically during checkout,
   * so this mainly looks up existing customers.
   *
   * @param userId - Internal user ID
   * @param email - User |
| 944 | Potential String Literal | , error);
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // HELPER METHODS
  // ---------------------------------------------------------------------------

  /**
   * Maps Lemon Squeezy subscription status to our status enum.
   */
  private mapLemonSqueezyStatus(status: string): SubscriptionStatus {
    const statusMap: Record<string, SubscriptionStatus> = {
      active:  |

### `lib\payments\providers\polar.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 150 | Potential String Literal | , error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |
| 192 | Potential String Literal | , error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |
| 245 | Potential String Literal | Invalid webhook signature |
| 315 | Potential String Literal | , error);

      // Log failure if we started tracking
      if (logId) {
        await logWebhookEventComplete(
          logId,
          false,
          error instanceof Error ? error.message :  |
| 609 | Potential String Literal | , error);
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * NOTE: Polar |
| 642 | Potential String Literal | , error);
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Gets or creates a Polar customer for a user.
   *
   * @param userId - Internal user ID
   * @param email - User |
| 698 | Potential String Literal | , error);
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // HELPER METHODS
  // ---------------------------------------------------------------------------

  /**
   * Maps Polar subscription status to our status enum.
   */
  private mapPolarStatus(status: string): SubscriptionStatus {
    const statusMap: Record<string, SubscriptionStatus> = {
      active:  |

### `lib\payments\providers\stripe.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 175 | Potential String Literal | , error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |
| 214 | Potential String Literal | ,
        error,
      );
      return {
        success: false,
        error:
          error instanceof Error ? error.message :  |
| 331 | Potential String Literal | , error);

      // Log failure if we started tracking
      if (logId) {
        await logWebhookEventComplete(
          logId,
          false,
          error instanceof Error ? error.message :  |
| 368 | Potential String Literal | Missing userId or customerId in checkout session |
| 385 | Potential String Literal | Missing subscription ID in subscription checkout |
| 756 | Potential String Literal | , error);
      return null;
    }
  }

  /**
   * Cancels a subscription.
   *
   * @param subscriptionId - Stripe subscription ID
   * @param immediate - If true, cancels immediately; otherwise at period end
   */
  async cancelSubscription(
    subscriptionId: string,
    immediate = false,
  ): Promise<void> {
    try {
      const stripe = getStripeClient();

      if (immediate) {
        await stripe.subscriptions.cancel(subscriptionId);
      } else {
        await stripe.subscriptions.update(subscriptionId, {
          cancel_at_period_end: true,
        });
      }
    } catch (error) {
      console.error( |
| 782 | Potential String Literal | , error);
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMER MANAGEMENT
  // ---------------------------------------------------------------------------

  /**
   * Gets or creates a Stripe customer for a user.
   *
   * @param userId - Internal user ID
   * @param email - User |

### `lib\qstash\handlers\email-digest.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 116 | JSX Text | Your Weekly Digest |
| 121 | JSX Text | 📊 Activity Events |
| 125 | JSX Text | 🎫 Open Tickets |
| 129 | JSX Text | 📈 Credits Used |
| 133 | JSX Text | 💳 Plan |

### `lib\qstash\handlers\reset-usage.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 54 | Potential String Literal | Usage-based billing disabled - skipped |

### `lib\qstash\handlers\subscription-reminder.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 86 | JSX Text | Subscription Renewal Reminder |
| 88 | JSX Text | Your |
| 88 | JSX Text | subscription will automatically renew in |
| 89 | JSX Text | If you'd like to make any changes to your subscription, please visit your billing settings. |
| 90 | JSX Text | Thanks for being a valued customer! |
| 93 | JSX Text | Subscription Expiring Soon |
| 95 | JSX Text | Your |
| 95 | JSX Text | subscription will expire in |
| 96 | JSX Text | To continue enjoying all features, please renew your subscription. |
| 97 | JSX Text | We'd love to have you stay! |
| 48 | Potential String Literal | Missing userId in payload |

### `lib\qstash\handlers\trial-expiring.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 41 | Potential String Literal | Missing userId in payload |

### `lib\ratelimit\index.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 376 | Potential String Literal | Too Many Requests |
| 397 | Potential String Literal | Your IP has been temporarily blocked due to excessive requests. Please try again later. |

### `lib\ratelimit\with-rate-limit.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 47 | JSX Text | Promise |
| 52 | JSX Text | Promise |
| 57 | JSX Text | Promise |
| 66 | JSX Text | Promise |

### `lib\rpc\routers\billing.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 58 | Potential String Literal | Profile not found |
| 87 | Potential String Literal | Cannot create checkout for free tier |
| 97 | Potential String Literal | Profile not found |
| 154 | Potential String Literal | No subscription found |
| 187 | Potential String Literal | Profile not found |

### `lib\rpc\routers\developer.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 77 | Potential String Literal | Maximum 10 API keys allowed |
| 133 | Potential String Literal | API key not found |

### `lib\rpc\routers\health.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 68 | Potential String Literal | Redis not configured (rate limiting disabled) |
| 115 | Potential String Literal | QStash not configured (cron jobs disabled) |
| 124 | Potential String Literal | QStash signing keys not configured |

### `lib\rpc\server.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 71 | Potential String Literal | Authentication required |
| 110 | Potential String Literal | Admin access required |

### `lib\seo\index.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 14 | Potential String Literal | About Us |
| 15 | Potential String Literal | Learn about our company... |

### `lib\storage\upload.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 147 | JSX Text | = 200 && xhr.status |
| 111 | Potential String Literal | Upload failed |

### `lib\system\health.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 95 | Potential String Literal | Redis not configured (rate limiting disabled) |
| 165 | Potential String Literal | QStash not configured (cron jobs disabled) |
| 175 | Potential String Literal | QStash signing keys not configured |

### `lib\system\sentry.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 18 | Potential String Literal | Something went wrong |
| 18 | Return Error | Something went wrong |

### `lib\trigger\email-digest.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 105 | JSX Text | Your Weekly Digest |
| 110 | JSX Text | 📊 Activity Events |
| 114 | JSX Text | 🎫 Open Tickets |
| 118 | JSX Text | 📈 Credits Used |
| 122 | JSX Text | 💳 Plan |

### `lib\trigger\subscription-reminder.ts`

| Line | Type | Text |
| :--- | :--- | :--- |
| 83 | JSX Text | Subscription Renewal Reminder |
| 85 | JSX Text | Your |
| 85 | JSX Text | subscription will automatically renew in |
| 86 | JSX Text | If you'd like to make any changes to your subscription, please visit your billing settings. |
| 87 | JSX Text | Thanks for being a valued customer! |
| 90 | JSX Text | Subscription Expiring Soon |
| 92 | JSX Text | Your |
| 92 | JSX Text | subscription will expire in |
| 93 | JSX Text | To continue enjoying all features, please renew your subscription. |
| 94 | JSX Text | We'd love to have you stay! |

