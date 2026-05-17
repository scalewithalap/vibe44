# Graph Report - vibe44-dev  (2026-05-17)

## Corpus Check
- 680 files · ~509,843 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2098 nodes · 3799 edges · 54 communities detected
- Extraction: 52% EXTRACTED · 48% INFERRED · 0% AMBIGUOUS · INFERRED: 1823 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 77|Community 77]]
- [[_COMMUNITY_Community 93|Community 93]]

## God Nodes (most connected - your core abstractions)
1. `captureError()` - 212 edges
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
Nodes (156): deleteContactSubmission(), getContactSubmissionById(), getContactSubmissions(), getNewContactCount(), updateContactSubmission(), deleteNewsletterSubscriber(), getNewsletterSubscribers(), approveWaitlistEntry() (+148 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (140): withAuth(), applyForAffiliate(), formatCurrencyFromCents(), getAffiliateLink(), getAffiliatePayouts(), getAffiliateStats(), getAffiliateStatus(), normalizeAffiliateApplicationInput() (+132 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (102): POST(), getUserActivityLogs(), GET(), sitemap(), getRpConfig(), handleOptions(), handleVerify(), POST() (+94 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (51): checkUsageLimit(), deductCredits(), getCreditsForTier(), getSupabaseClient(), getUsageStats(), isUsageBasedBillingEnabled(), resetUsage(), isValidTierId() (+43 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (73): submitContactForm(), getImpersonatedAuthUser(), getImpersonatedUserProfile(), getImpersonationStatusAction(), startImpersonationAction(), stopImpersonationAction(), subscribeToNewsletter(), addToWaitlist() (+65 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (50): escapeRegex(), mergeEnvContent(), parseEnvFile(), parseEnvString(), formatElapsed(), buildEnvLines(), generateEnvContent(), generateEnvExampleContent() (+42 more)

### Community 6 - "Community 6"
Cohesion: 0.08
Nodes (39): isEmailEnabled(), getEmailContent(), interpolate(), getEmailProvider(), isProviderAvailable(), loadEmailProvider(), normalizeEmailProvider(), sendBatchEmails() (+31 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (34): getAnalyticsConsent(), hasAnalyticsConsent(), isAnalyticsConsent(), readConsentCookie(), getAnalyticsAdapter(), getAnalyticsProviderType(), identifyUser(), isAnalyticsProviderActive() (+26 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (33): formatContextForAI(), getFormattedUserContext(), getUserContext(), addMessage(), closeConversation(), createConversation(), getAllConversations(), getConversationForAdmin() (+25 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (31): AffiliatePage(), isAffiliatesEnabled(), isAiChatEnabled(), isCreditsEnabled(), isDocsEnabled(), isLifetimePurchasesEnabled(), isSeatsEnabled(), isSubscriptionsEnabled() (+23 more)

### Community 10 - "Community 10"
Cohesion: 0.12
Nodes (12): calculateReadingTime(), getAllCategories(), getAllPosts(), getPostBySlug(), mapRowToBlogPost(), BlogPage(), generateMetadata(), generateArticleMetadata() (+4 more)

### Community 11 - "Community 11"
Cohesion: 0.13
Nodes (14): extractSignature(), normalizeProviderType(), retryWebhookAction(), fetchData(), clampWebhookLogLimit(), getWebhookLogById(), getWebhookLogs(), getWebhookStats() (+6 more)

### Community 12 - "Community 12"
Cohesion: 0.28
Nodes (14): resolveResumeState(), atomicWrite(), clearCheckpoint(), getStateDir(), getStateFile(), hasCheckpoint(), hashProjectDir(), loadCheckpoint() (+6 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (5): AdminPostsPage(), TicketReplyForm(), useChat(), useCSRF(), useOptionalCSRF()

### Community 14 - "Community 14"
Cohesion: 0.17
Nodes (6): POST(), POST(), POST(), handleProviderWebhook(), POST(), POST()

### Community 15 - "Community 15"
Cohesion: 0.23
Nodes (5): collectStreamToBuffer(), ElevenLabsVoiceProvider, getClient(), read(), read()

### Community 16 - "Community 16"
Cohesion: 0.17
Nodes (5): CancelError, FileSystemError, SetupWizardError, TimeoutError, ValidationError

### Community 17 - "Community 17"
Cohesion: 0.29
Nodes (3): getPostHog(), isValidHttpsUrl(), PostHogAdapter

### Community 18 - "Community 18"
Cohesion: 0.36
Nodes (10): collectFiles(), discoverLocaleModules(), extractUsagesFromFile(), flattenKeys(), generateReport(), loadAllEnglishKeys(), main(), mapDirectTranslationVariables() (+2 more)

### Community 19 - "Community 19"
Cohesion: 0.29
Nodes (7): handleImageDrop(), handleImageFile(), handleSave(), requestSignedUploadUrl(), uploadFile(), uploadToSignedUrl(), validateFile()

### Community 20 - "Community 20"
Cohesion: 0.24
Nodes (1): AnthropicProvider

### Community 21 - "Community 21"
Cohesion: 0.24
Nodes (1): DeepSeekProvider

### Community 22 - "Community 22"
Cohesion: 0.24
Nodes (1): GeminiProvider

### Community 23 - "Community 23"
Cohesion: 0.31
Nodes (2): getMixpanel(), MixpanelAdapter

### Community 24 - "Community 24"
Cohesion: 0.31
Nodes (2): getVemetric(), VemetricAdapter

### Community 25 - "Community 25"
Cohesion: 0.25
Nodes (2): SidebarMenuButton(), useSidebar()

### Community 26 - "Community 26"
Cohesion: 0.25
Nodes (2): isValidHttpsUrl(), UmamiAdapter

### Community 27 - "Community 27"
Cohesion: 0.31
Nodes (6): getDigitalProduct(), getProductPriceId(), generateDownloadToken(), getSignedDownloadUrl(), regenerateDownloadToken(), validateAndResolveDownloadToken()

### Community 28 - "Community 28"
Cohesion: 0.44
Nodes (7): createSchedule(), deleteSchedule(), getEndpointUrl(), getQStashClient(), listSchedules(), publishMessage(), scheduleTask()

### Community 29 - "Community 29"
Cohesion: 0.39
Nodes (7): collectForwardedArgs(), getChildEnv(), hasArg(), isEnabledConfigValue(), isValueConfigValue(), main(), run()

### Community 30 - "Community 30"
Cohesion: 0.25
Nodes (1): handleDownload()

### Community 31 - "Community 31"
Cohesion: 0.25
Nodes (1): handleExportCSV()

### Community 32 - "Community 32"
Cohesion: 0.25
Nodes (1): DataFastAdapter

### Community 33 - "Community 33"
Cohesion: 0.25
Nodes (1): GoogleAnalyticsAdapter

### Community 34 - "Community 34"
Cohesion: 0.25
Nodes (1): PirschAdapter

### Community 35 - "Community 35"
Cohesion: 0.25
Nodes (1): PlausibleAdapter

### Community 36 - "Community 36"
Cohesion: 0.43
Nodes (4): BrevoProvider, extractBrevoError(), getBrevoClient(), getEmailConfig()

### Community 37 - "Community 37"
Cohesion: 0.46
Nodes (7): compareSubModule(), discoverLocaleModules(), flattenKeys(), generateReport(), loadLocaleKeys(), main(), toPosixPath()

### Community 38 - "Community 38"
Cohesion: 0.71
Nodes (6): getActivityData(), getOverviewMetrics(), getRecentSales(), getRevenueData(), mockFallback(), withFallback()

### Community 41 - "Community 41"
Cohesion: 0.29
Nodes (5): MockCreemProvider, MockDodoProvider, MockLemonSqueezyProvider, MockPolarProvider, MockStripeProvider

### Community 42 - "Community 42"
Cohesion: 0.4
Nodes (2): handleKeyDown(), handleSubmit()

### Community 43 - "Community 43"
Cohesion: 0.53
Nodes (4): FormControl(), FormDescription(), FormMessage(), useFormField()

### Community 45 - "Community 45"
Cohesion: 0.73
Nodes (3): getEmailConfig(), getResendClient(), ResendProvider

### Community 46 - "Community 46"
Cohesion: 0.4
Nodes (2): getNextPhase(), recordStepResult()

### Community 47 - "Community 47"
Cohesion: 0.4
Nodes (2): getEnv(), hasConfiguredValue()

### Community 48 - "Community 48"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 49 - "Community 49"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 51 - "Community 51"
Cohesion: 0.4
Nodes (1): handleExportCSV()

### Community 52 - "Community 52"
Cohesion: 0.5
Nodes (3): handleCloseEnrollment(), handleStartEnrollment(), handleVerifyEnrollment()

### Community 53 - "Community 53"
Cohesion: 0.7
Nodes (3): loadBillingContext(), readStringProperty(), resolveSubscriptionInterval()

### Community 59 - "Community 59"
Cohesion: 0.67
Nodes (2): onSubmit(), submitApplication()

### Community 72 - "Community 72"
Cohesion: 0.83
Nodes (3): generateApiKey(), hashApiKey(), validateApiKey()

### Community 77 - "Community 77"
Cohesion: 1.0
Nodes (2): JsonLd(), safeJsonLdStringify()

### Community 93 - "Community 93"
Cohesion: 0.67
Nodes (1): handleCleanupWebauthn()

## Knowledge Gaps
- **13 isolated node(s):** `MockStripeProvider`, `MockPolarProvider`, `MockLemonSqueezyProvider`, `MockDodoProvider`, `MockCreemProvider` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 20`** (10 nodes): `anthropic.ts`, `AnthropicProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (10 nodes): `deepseek.ts`, `DeepSeekProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (10 nodes): `gemini.ts`, `GeminiProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (10 nodes): `mixpanel.ts`, `getMixpanel()`, `MixpanelAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (10 nodes): `vemetric.ts`, `getVemetric()`, `VemetricAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (9 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (9 nodes): `umami.ts`, `isValidHttpsUrl()`, `UmamiAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (8 nodes): `ticket-detail.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleDownload()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (8 nodes): `ticket-list.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleExportCSV()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (8 nodes): `datafast.ts`, `DataFastAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (8 nodes): `google.ts`, `GoogleAnalyticsAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 34`** (8 nodes): `pirsch.ts`, `PirschAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (8 nodes): `plausible.ts`, `PlausibleAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (6 nodes): `chat-input.tsx`, `cn()`, `handleInput()`, `handleKeyDown()`, `handleMicClick()`, `handleSubmit()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 46`** (6 nodes): `state-machine.ts`, `state-machine.test.ts`, `createInitialRunState()`, `getNextPhase()`, `isRetryableResult()`, `recordStepResult()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 47`** (6 nodes): `security-config-check.ts`, `check()`, `getEnv()`, `hasConfiguredValue()`, `isProductionUrl()`, `isUrl()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (5 nodes): `security-events-table.tsx`, `clearFilters()`, `formatRelativeTime()`, `handleExportCSV()`, `handleLoadMore()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 59`** (4 nodes): `isAffiliatePayoutMethod()`, `onSubmit()`, `submitApplication()`, `application-card.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 77`** (3 nodes): `json-ld.tsx`, `JsonLd()`, `safeJsonLdStringify()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 93`** (3 nodes): `handleCleanupWebauthn()`, `cleanup-webauthn.ts`, `cleanup-webauthn.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `Community 0` to `Community 1`, `Community 2`, `Community 4`, `Community 38`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 19`, `Community 52`, `Community 31`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Why does `captureError()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 45`, `Community 14`, `Community 15`, `Community 19`, `Community 53`, `Community 27`, `Community 93`, `Community 95`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Why does `json()` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 14`, `Community 19`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 211 inferred relationships involving `captureError()` (e.g. with `sitemap()` and `requestPayout()`) actually correct?**
  _`captureError()` has 211 INFERRED edges - model-reasoned connections that need verification._
- **Are the 208 inferred relationships involving `t()` (e.g. with `generateMetadata()` and `generateMetadata()`) actually correct?**
  _`t()` has 208 INFERRED edges - model-reasoned connections that need verification._
- **Are the 114 inferred relationships involving `createClient()` (e.g. with `proxy()` and `signOutAndRedirect()`) actually correct?**
  _`createClient()` has 114 INFERRED edges - model-reasoned connections that need verification._
- **Are the 107 inferred relationships involving `getUser()` (e.g. with `DashboardLayout()` and `TicketPage()`) actually correct?**
  _`getUser()` has 107 INFERRED edges - model-reasoned connections that need verification._