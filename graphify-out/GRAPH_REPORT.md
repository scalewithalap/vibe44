# Graph Report - vibe44-dev  (2026-05-11)

## Corpus Check
- 674 files · ~512,935 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2092 nodes · 3808 edges · 47 communities detected
- Extraction: 52% EXTRACTED · 48% INFERRED · 0% AMBIGUOUS · INFERRED: 1820 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 66|Community 66]]
- [[_COMMUNITY_Community 71|Community 71]]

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
- `handleExportCSV()` --calls--> `exportToCsv()`  [INFERRED]
  C:\Users\alapp\Desktop\agentnative-dev\app\(protected)\super-admin\webhooks\page.tsx → C:\Users\alapp\Desktop\agentnative-dev\lib\utils.ts
- `updateSeats()` --calls--> `isSeatsEnabled()`  [INFERRED]
  C:\Users\alapp\Desktop\agentnative-dev\app\actions\billing.ts → C:\Users\alapp\Desktop\agentnative-dev\lib\config\app.ts
- `getAttachmentSignedUrl()` --calls--> `handleDownload()`  [INFERRED]
  C:\Users\alapp\Desktop\agentnative-dev\app\actions\support-tickets.ts → C:\Users\alapp\Desktop\agentnative-dev\components\support\dashboard\ticket-detail.tsx
- `POST()` --calls--> `getProductPriceId()`  [INFERRED]
  C:\Users\alapp\Desktop\agentnative-dev\app\api\billing\product-checkout\route.ts → C:\Users\alapp\Desktop\agentnative-dev\lib\config\products.ts
- `GET()` --calls--> `getConversationForAdmin()`  [INFERRED]
  C:\Users\alapp\Desktop\agentnative-dev\app\api\support\conversations\[id]\route.ts → C:\Users\alapp\Desktop\agentnative-dev\lib\ai\conversations.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.01
Nodes (155): deleteContactSubmission(), getContactSubmissionById(), getContactSubmissions(), getNewContactCount(), updateContactSubmission(), deleteNewsletterSubscriber(), getNewsletterSubscribers(), approveWaitlistEntry() (+147 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (103): POST(), getUserActivityLogs(), GET(), sitemap(), getRpConfig(), handleOptions(), handleVerify(), POST() (+95 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (129): withAuth(), applyForAffiliate(), formatCurrencyFromCents(), getAffiliateLink(), getAffiliatePayouts(), getAffiliateStats(), getAffiliateStatus(), normalizeAffiliateApplicationInput() (+121 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (48): resetUsage(), getDefaultTierId(), isValidTierId(), createInvoice(), convertAffiliateReferral(), getCustomerIdByUserId(), getHighestActiveSubscriptionTier(), getLifetimeFallbackTier() (+40 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (74): escapeRegex(), mergeEnvContent(), parseEnvFile(), parseEnvString(), CancelError, FileSystemError, SetupWizardError, TimeoutError (+66 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (64): submitContactForm(), getImpersonatedAuthUser(), getImpersonatedUserProfile(), getImpersonationStatusAction(), startImpersonationAction(), stopImpersonationAction(), subscribeToNewsletter(), addToWaitlist() (+56 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (36): formatContextForAI(), getFormattedUserContext(), getUserContext(), addMessage(), closeConversation(), createConversation(), getAllConversations(), getConversationForAdmin() (+28 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (39): isEmailEnabled(), getEmailContent(), interpolate(), getEmailProvider(), isProviderAvailable(), loadEmailProvider(), normalizeEmailProvider(), sendBatchEmails() (+31 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (34): getAnalyticsConsent(), hasAnalyticsConsent(), isAnalyticsConsent(), readConsentCookie(), getAnalyticsAdapter(), getAnalyticsProviderType(), identifyUser(), isAnalyticsProviderActive() (+26 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (32): POST(), POST(), POST(), getPaymentProviderByType(), isProviderActive(), loadProvider(), handleProviderWebhook(), POST() (+24 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (22): AffiliatePage(), isAffiliatesEnabled(), isAiChatEnabled(), isDocsEnabled(), isLifetimePurchasesEnabled(), isSeatsEnabled(), isSubscriptionsEnabled(), isTrialEnabled() (+14 more)

### Community 11 - "Community 11"
Cohesion: 0.11
Nodes (19): checkUsageLimit(), deductCredits(), getCreditsForTier(), getSupabaseClient(), getUsageStats(), isUsageBasedBillingEnabled(), isCreditsEnabled(), getTierBadgeClasses() (+11 more)

### Community 12 - "Community 12"
Cohesion: 0.12
Nodes (12): calculateReadingTime(), getAllCategories(), getAllPosts(), getPostBySlug(), mapRowToBlogPost(), BlogPage(), generateMetadata(), generateArticleMetadata() (+4 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (5): AdminPostsPage(), TicketReplyForm(), useChat(), useCSRF(), useOptionalCSRF()

### Community 14 - "Community 14"
Cohesion: 0.23
Nodes (5): collectStreamToBuffer(), ElevenLabsVoiceProvider, getClient(), read(), read()

### Community 15 - "Community 15"
Cohesion: 0.29
Nodes (3): getPostHog(), isValidHttpsUrl(), PostHogAdapter

### Community 16 - "Community 16"
Cohesion: 0.36
Nodes (10): collectFiles(), discoverLocaleModules(), extractUsagesFromFile(), flattenKeys(), generateReport(), loadAllEnglishKeys(), main(), mapDirectTranslationVariables() (+2 more)

### Community 17 - "Community 17"
Cohesion: 0.29
Nodes (7): handleImageDrop(), handleImageFile(), handleSave(), requestSignedUploadUrl(), uploadFile(), uploadToSignedUrl(), validateFile()

### Community 18 - "Community 18"
Cohesion: 0.24
Nodes (1): AnthropicProvider

### Community 19 - "Community 19"
Cohesion: 0.24
Nodes (1): DeepSeekProvider

### Community 20 - "Community 20"
Cohesion: 0.24
Nodes (1): GeminiProvider

### Community 21 - "Community 21"
Cohesion: 0.31
Nodes (2): getMixpanel(), MixpanelAdapter

### Community 22 - "Community 22"
Cohesion: 0.31
Nodes (2): getVemetric(), VemetricAdapter

### Community 23 - "Community 23"
Cohesion: 0.25
Nodes (2): SidebarMenuButton(), useSidebar()

### Community 24 - "Community 24"
Cohesion: 0.25
Nodes (2): isValidHttpsUrl(), UmamiAdapter

### Community 25 - "Community 25"
Cohesion: 0.31
Nodes (6): getDigitalProduct(), getProductPriceId(), generateDownloadToken(), getSignedDownloadUrl(), regenerateDownloadToken(), validateAndResolveDownloadToken()

### Community 26 - "Community 26"
Cohesion: 0.44
Nodes (7): createSchedule(), deleteSchedule(), getEndpointUrl(), getQStashClient(), listSchedules(), publishMessage(), scheduleTask()

### Community 27 - "Community 27"
Cohesion: 0.39
Nodes (7): collectForwardedArgs(), getChildEnv(), hasArg(), isEnabledConfigValue(), isValueConfigValue(), main(), run()

### Community 28 - "Community 28"
Cohesion: 0.25
Nodes (1): handleDownload()

### Community 29 - "Community 29"
Cohesion: 0.25
Nodes (1): DataFastAdapter

### Community 30 - "Community 30"
Cohesion: 0.25
Nodes (1): GoogleAnalyticsAdapter

### Community 31 - "Community 31"
Cohesion: 0.25
Nodes (1): PirschAdapter

### Community 32 - "Community 32"
Cohesion: 0.25
Nodes (1): PlausibleAdapter

### Community 33 - "Community 33"
Cohesion: 0.43
Nodes (4): BrevoProvider, extractBrevoError(), getBrevoClient(), getEmailConfig()

### Community 34 - "Community 34"
Cohesion: 0.46
Nodes (7): compareSubModule(), discoverLocaleModules(), flattenKeys(), generateReport(), loadLocaleKeys(), main(), toPosixPath()

### Community 35 - "Community 35"
Cohesion: 0.71
Nodes (6): getActivityData(), getOverviewMetrics(), getRecentSales(), getRevenueData(), mockFallback(), withFallback()

### Community 38 - "Community 38"
Cohesion: 0.29
Nodes (5): MockCreemProvider, MockDodoProvider, MockLemonSqueezyProvider, MockPolarProvider, MockStripeProvider

### Community 39 - "Community 39"
Cohesion: 0.4
Nodes (2): handleKeyDown(), handleSubmit()

### Community 40 - "Community 40"
Cohesion: 0.53
Nodes (4): FormControl(), FormDescription(), FormMessage(), useFormField()

### Community 42 - "Community 42"
Cohesion: 0.73
Nodes (3): getEmailConfig(), getResendClient(), ResendProvider

### Community 43 - "Community 43"
Cohesion: 0.4
Nodes (2): getEnv(), hasConfiguredValue()

### Community 44 - "Community 44"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 45 - "Community 45"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 47 - "Community 47"
Cohesion: 0.7
Nodes (3): loadBillingContext(), readStringProperty(), resolveSubscriptionInterval()

### Community 53 - "Community 53"
Cohesion: 0.67
Nodes (2): onSubmit(), submitApplication()

### Community 66 - "Community 66"
Cohesion: 0.83
Nodes (3): generateApiKey(), hashApiKey(), validateApiKey()

### Community 71 - "Community 71"
Cohesion: 1.0
Nodes (2): JsonLd(), safeJsonLdStringify()

## Knowledge Gaps
- **13 isolated node(s):** `MockStripeProvider`, `MockPolarProvider`, `MockLemonSqueezyProvider`, `MockDodoProvider`, `MockCreemProvider` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 18`** (10 nodes): `anthropic.ts`, `AnthropicProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 19`** (10 nodes): `deepseek.ts`, `DeepSeekProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (10 nodes): `gemini.ts`, `GeminiProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (10 nodes): `mixpanel.ts`, `getMixpanel()`, `MixpanelAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (10 nodes): `vemetric.ts`, `getVemetric()`, `VemetricAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (9 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (9 nodes): `umami.ts`, `isValidHttpsUrl()`, `UmamiAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (8 nodes): `ticket-detail.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleDownload()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (8 nodes): `datafast.ts`, `DataFastAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (8 nodes): `google.ts`, `GoogleAnalyticsAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (8 nodes): `pirsch.ts`, `PirschAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (8 nodes): `plausible.ts`, `PlausibleAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (6 nodes): `chat-input.tsx`, `cn()`, `handleInput()`, `handleKeyDown()`, `handleMicClick()`, `handleSubmit()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 43`** (6 nodes): `security-config-check.ts`, `check()`, `getEnv()`, `hasConfiguredValue()`, `isProductionUrl()`, `isUrl()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 53`** (4 nodes): `isAffiliatePayoutMethod()`, `onSubmit()`, `submitApplication()`, `application-card.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 71`** (3 nodes): `json-ld.tsx`, `JsonLd()`, `safeJsonLdStringify()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `Community 0` to `Community 1`, `Community 2`, `Community 35`, `Community 5`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 17`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Why does `captureError()` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 42`, `Community 11`, `Community 14`, `Community 47`, `Community 17`, `Community 88`, `Community 25`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Why does `DELETE()` connect `Community 2` to `Community 0`, `Community 1`, `Community 4`, `Community 5`, `Community 9`, `Community 26`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 210 inferred relationships involving `captureError()` (e.g. with `sitemap()` and `requestPayout()`) actually correct?**
  _`captureError()` has 210 INFERRED edges - model-reasoned connections that need verification._
- **Are the 208 inferred relationships involving `t()` (e.g. with `generateMetadata()` and `generateMetadata()`) actually correct?**
  _`t()` has 208 INFERRED edges - model-reasoned connections that need verification._
- **Are the 114 inferred relationships involving `createClient()` (e.g. with `proxy()` and `signOutAndRedirect()`) actually correct?**
  _`createClient()` has 114 INFERRED edges - model-reasoned connections that need verification._
- **Are the 107 inferred relationships involving `getUser()` (e.g. with `DashboardLayout()` and `TicketPage()`) actually correct?**
  _`getUser()` has 107 INFERRED edges - model-reasoned connections that need verification._