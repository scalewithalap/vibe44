# Graph Report - agentnative-dev  (2026-05-01)

## Corpus Check
- 671 files · ~475,644 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2081 nodes · 3790 edges · 48 communities detected
- Extraction: 52% EXTRACTED · 48% INFERRED · 0% AMBIGUOUS · INFERRED: 1819 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 89|Community 89]]

## God Nodes (most connected - your core abstractions)
1. `captureError()` - 211 edges
2. `t()` - 209 edges
3. `createClient()` - 115 edges
4. `getUser()` - 110 edges
5. `json()` - 109 edges
6. `getEffectiveUserId()` - 71 edges
7. `createRateLimitResponse()` - 66 edges
8. `checkRateLimit()` - 64 edges
9. `logActivity()` - 46 edges
10. `GET()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `checkStatus()` --calls--> `json()`  [INFERRED]
  app\(protected)\onboarding\page.tsx → tests\unit\api\billing\portal\route.test.ts
- `NewsletterContent()` --calls--> `getNewsletterSubscribers()`  [INFERRED]
  app\(protected)\super-admin\newsletter\page.tsx → app\actions\newsletter.ts
- `handleExportCSV()` --calls--> `exportToCsv()`  [INFERRED]
  app\(protected)\super-admin\webhooks\page.tsx → lib\utils.ts
- `validateApiKey()` --calls--> `captureError()`  [INFERRED]
  app\actions\api-keys.ts → lib\system\sentry.ts
- `updateSeats()` --calls--> `isSeatsEnabled()`  [INFERRED]
  app\actions\billing.ts → lib\config\app.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.01
Nodes (147): challengeAndVerifyMfa(), disableMfaWithPassword(), enrollMfa(), unenrollMfa(), verifyMfaEnrollment(), copyToClipboard(), exportApplications(), exportPayouts() (+139 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (140): POST(), deleteContactSubmission(), getContactSubmissionById(), getContactSubmissions(), getNewContactCount(), submitContactForm(), updateContactSubmission(), getImpersonatedAuthUser() (+132 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (123): withAuth(), applyForAffiliate(), formatCurrencyFromCents(), getAffiliateLink(), getAffiliatePayouts(), getAffiliateStats(), getAffiliateStatus(), normalizeAffiliateApplicationInput() (+115 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (52): resetUsage(), isValidTierId(), POST(), POST(), createInvoice(), POST(), convertAffiliateReferral(), getCustomerIdByUserId() (+44 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (74): escapeRegex(), mergeEnvContent(), parseEnvFile(), parseEnvString(), CancelError, FileSystemError, SetupWizardError, TimeoutError (+66 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (52): checkWaitlistApproval(), anonymizeTrackingValue(), convertReferral(), trackReferralClick(), getAnalyticsConnectSources(), getHttpsOrigin(), negotiateLocale(), proxy() (+44 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (43): isEmailEnabled(), getEmailContent(), interpolate(), getEmailProvider(), isProviderAvailable(), loadEmailProvider(), normalizeEmailProvider(), sendBatchEmails() (+35 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (42): getImpersonatedUserProfile(), getAnalyticsConsent(), hasAnalyticsConsent(), isAnalyticsConsent(), readConsentCookie(), getAnalyticsAdapter(), getAnalyticsProviderType(), identifyUser() (+34 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (36): formatContextForAI(), getFormattedUserContext(), getUserContext(), addMessage(), closeConversation(), createConversation(), getAllConversations(), getConversationForAdmin() (+28 more)

### Community 9 - "Community 9"
Cohesion: 0.06
Nodes (31): AffiliatePage(), checkUsageLimit(), deductCredits(), getCreditsForTier(), getSupabaseClient(), getUsageStats(), isUsageBasedBillingEnabled(), isAffiliatesEnabled() (+23 more)

### Community 10 - "Community 10"
Cohesion: 0.15
Nodes (15): extractSignature(), getWebhookLogsAction(), getWebhookStatsAction(), normalizeProviderType(), retryWebhookAction(), clampWebhookLogLimit(), getWebhookLogById(), getWebhookLogs() (+7 more)

### Community 11 - "Community 11"
Cohesion: 0.13
Nodes (12): calculateReadingTime(), getAllCategories(), getAllPosts(), getPostBySlug(), mapRowToBlogPost(), BlogPage(), generateMetadata(), generateArticleMetadata() (+4 more)

### Community 12 - "Community 12"
Cohesion: 0.15
Nodes (5): AdminPostsPage(), TicketReplyForm(), useChat(), useCSRF(), useOptionalCSRF()

### Community 13 - "Community 13"
Cohesion: 0.23
Nodes (5): collectStreamToBuffer(), ElevenLabsVoiceProvider, getClient(), read(), read()

### Community 14 - "Community 14"
Cohesion: 0.29
Nodes (3): getPostHog(), isValidHttpsUrl(), PostHogAdapter

### Community 15 - "Community 15"
Cohesion: 0.36
Nodes (10): collectFiles(), discoverLocaleModules(), extractUsagesFromFile(), flattenKeys(), generateReport(), loadAllEnglishKeys(), main(), mapDirectTranslationVariables() (+2 more)

### Community 16 - "Community 16"
Cohesion: 0.24
Nodes (1): AnthropicProvider

### Community 17 - "Community 17"
Cohesion: 0.24
Nodes (1): DeepSeekProvider

### Community 18 - "Community 18"
Cohesion: 0.24
Nodes (1): GeminiProvider

### Community 19 - "Community 19"
Cohesion: 0.31
Nodes (2): getMixpanel(), MixpanelAdapter

### Community 20 - "Community 20"
Cohesion: 0.31
Nodes (2): getVemetric(), VemetricAdapter

### Community 21 - "Community 21"
Cohesion: 0.25
Nodes (2): SidebarMenuButton(), useSidebar()

### Community 22 - "Community 22"
Cohesion: 0.25
Nodes (2): isValidHttpsUrl(), UmamiAdapter

### Community 23 - "Community 23"
Cohesion: 0.44
Nodes (7): createSchedule(), deleteSchedule(), getEndpointUrl(), getQStashClient(), listSchedules(), publishMessage(), scheduleTask()

### Community 24 - "Community 24"
Cohesion: 0.33
Nodes (6): handleImageDrop(), handleImageFile(), requestSignedUploadUrl(), uploadFile(), uploadToSignedUrl(), validateFile()

### Community 25 - "Community 25"
Cohesion: 0.25
Nodes (1): handleDownload()

### Community 26 - "Community 26"
Cohesion: 0.25
Nodes (1): handleExportCSV()

### Community 27 - "Community 27"
Cohesion: 0.25
Nodes (1): DataFastAdapter

### Community 28 - "Community 28"
Cohesion: 0.25
Nodes (1): GoogleAnalyticsAdapter

### Community 29 - "Community 29"
Cohesion: 0.25
Nodes (1): PirschAdapter

### Community 30 - "Community 30"
Cohesion: 0.25
Nodes (1): PlausibleAdapter

### Community 31 - "Community 31"
Cohesion: 0.43
Nodes (4): BrevoProvider, extractBrevoError(), getBrevoClient(), getEmailConfig()

### Community 32 - "Community 32"
Cohesion: 0.46
Nodes (7): compareSubModule(), discoverLocaleModules(), flattenKeys(), generateReport(), loadLocaleKeys(), main(), toPosixPath()

### Community 33 - "Community 33"
Cohesion: 0.71
Nodes (6): getActivityData(), getOverviewMetrics(), getRecentSales(), getRevenueData(), mockFallback(), withFallback()

### Community 36 - "Community 36"
Cohesion: 0.29
Nodes (5): MockCreemProvider, MockDodoProvider, MockLemonSqueezyProvider, MockPolarProvider, MockStripeProvider

### Community 37 - "Community 37"
Cohesion: 0.4
Nodes (2): handleKeyDown(), handleSubmit()

### Community 38 - "Community 38"
Cohesion: 0.53
Nodes (4): FormControl(), FormDescription(), FormMessage(), useFormField()

### Community 40 - "Community 40"
Cohesion: 0.73
Nodes (3): getEmailConfig(), getResendClient(), ResendProvider

### Community 41 - "Community 41"
Cohesion: 0.4
Nodes (2): getEnv(), hasConfiguredValue()

### Community 42 - "Community 42"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 43 - "Community 43"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 45 - "Community 45"
Cohesion: 0.7
Nodes (3): loadBillingContext(), readStringProperty(), resolveSubscriptionInterval()

### Community 51 - "Community 51"
Cohesion: 0.5
Nodes (1): checkStatus()

### Community 52 - "Community 52"
Cohesion: 0.67
Nodes (2): onSubmit(), submitApplication()

### Community 65 - "Community 65"
Cohesion: 0.83
Nodes (3): generateApiKey(), hashApiKey(), validateApiKey()

### Community 66 - "Community 66"
Cohesion: 0.5
Nodes (1): expectResponse()

### Community 71 - "Community 71"
Cohesion: 1.0
Nodes (2): JsonLd(), safeJsonLdStringify()

### Community 89 - "Community 89"
Cohesion: 1.0
Nodes (2): isAllowedUrl(), sanitizeUrl()

## Knowledge Gaps
- **13 isolated node(s):** `MockStripeProvider`, `MockPolarProvider`, `MockLemonSqueezyProvider`, `MockDodoProvider`, `MockCreemProvider` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 16`** (10 nodes): `anthropic.ts`, `AnthropicProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 17`** (10 nodes): `deepseek.ts`, `DeepSeekProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 18`** (10 nodes): `gemini.ts`, `GeminiProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 19`** (10 nodes): `mixpanel.ts`, `getMixpanel()`, `MixpanelAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (10 nodes): `vemetric.ts`, `getVemetric()`, `VemetricAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (9 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (9 nodes): `umami.ts`, `isValidHttpsUrl()`, `UmamiAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (8 nodes): `ticket-detail.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleDownload()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (8 nodes): `ticket-list.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleExportCSV()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (8 nodes): `datafast.ts`, `DataFastAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (8 nodes): `google.ts`, `GoogleAnalyticsAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (8 nodes): `pirsch.ts`, `PirschAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (8 nodes): `plausible.ts`, `PlausibleAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 37`** (6 nodes): `chat-input.tsx`, `cn()`, `handleInput()`, `handleKeyDown()`, `handleMicClick()`, `handleSubmit()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (6 nodes): `check()`, `getEnv()`, `hasConfiguredValue()`, `isProductionUrl()`, `isUrl()`, `security-config-check.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (4 nodes): `page.tsx`, `checkStatus()`, `handleKeyDown()`, `toggleGoal()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 52`** (4 nodes): `isAffiliatePayoutMethod()`, `onSubmit()`, `submitApplication()`, `application-card.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 66`** (4 nodes): `avatar.test.ts`, `createMockRequest()`, `expectResponse()`, `mockNextRequest()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 71`** (3 nodes): `json-ld.tsx`, `JsonLd()`, `safeJsonLdStringify()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 89`** (3 nodes): `ssrf.ts`, `isAllowedUrl()`, `sanitizeUrl()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `captureError()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 40`, `Community 9`, `Community 8`, `Community 45`, `Community 13`, `Community 24`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Why does `t()` connect `Community 0` to `Community 1`, `Community 2`, `Community 33`, `Community 5`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 24`, `Community 26`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Why does `json()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 66`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 51`, `Community 24`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 210 inferred relationships involving `captureError()` (e.g. with `sitemap()` and `requestPayout()`) actually correct?**
  _`captureError()` has 210 INFERRED edges - model-reasoned connections that need verification._
- **Are the 208 inferred relationships involving `t()` (e.g. with `generateMetadata()` and `generateMetadata()`) actually correct?**
  _`t()` has 208 INFERRED edges - model-reasoned connections that need verification._
- **Are the 114 inferred relationships involving `createClient()` (e.g. with `proxy()` and `signOutAndRedirect()`) actually correct?**
  _`createClient()` has 114 INFERRED edges - model-reasoned connections that need verification._
- **Are the 107 inferred relationships involving `getUser()` (e.g. with `DashboardLayout()` and `TicketPage()`) actually correct?**
  _`getUser()` has 107 INFERRED edges - model-reasoned connections that need verification._