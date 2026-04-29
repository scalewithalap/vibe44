# Graph Report - agentnative-dev  (2026-04-29)

## Corpus Check
- 662 files · ~465,418 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1948 nodes · 3439 edges · 41 communities detected
- Extraction: 54% EXTRACTED · 46% INFERRED · 0% AMBIGUOUS · INFERRED: 1580 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 63|Community 63]]

## God Nodes (most connected - your core abstractions)
1. `captureError()` - 179 edges
2. `t()` - 178 edges
3. `createClient()` - 95 edges
4. `GET()` - 91 edges
5. `POST()` - 91 edges
6. `getUser()` - 91 edges
7. `json()` - 74 edges
8. `getEffectiveUserId()` - 70 edges
9. `logActivity()` - 46 edges
10. `DELETE()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `SignupPage()` --calls--> `isWaitlistEnabled()`  [INFERRED]
  app\(auth)\signup\page.tsx → lib\config\app.ts
- `updateSeats()` --calls--> `isSeatsEnabled()`  [INFERRED]
  app\actions\billing.ts → lib\config\app.ts
- `getAttachmentSignedUrl()` --calls--> `handleDownload()`  [INFERRED]
  app\actions\support-tickets.ts → components\support\dashboard\ticket-detail.tsx
- `GET()` --calls--> `getAllConversations()`  [INFERRED]
  app\auth\callback\route.ts → lib\ai\conversations.ts
- `POST()` --calls--> `isReceiverConfigured()`  [INFERRED]
  app\api\webhooks\stripe\route.ts → lib\qstash\receiver.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (122): deleteContactSubmission(), getContactSubmissionById(), getContactSubmissions(), getNewContactCount(), submitContactForm(), updateContactSubmission(), deleteNewsletterSubscriber(), addToWaitlist() (+114 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (125): withAuth(), applyForAffiliate(), getAffiliateLink(), getAffiliatePayouts(), getAffiliateStats(), getAffiliateStatus(), requestPayout(), createApiKey() (+117 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (45): getSupabaseAdmin(), convertAffiliateReferral(), getCustomerIdByUserId(), getHighestActiveSubscriptionTier(), getLifetimeFallbackTier(), getPriceIdToTierMap(), getUserIdByCustomerId(), isWebhookEventProcessed() (+37 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (74): Badge(), escapeRegex(), mergeEnvContent(), parseEnvFile(), parseEnvString(), CancelError, FileSystemError, SetupWizardError (+66 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (65): POST(), isBlogEnabled(), isDigitalProductsEnabled(), isStorageEnabled(), expectResponse(), blogGuard(), GET(), POST() (+57 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (65): subscribeToNewsletter(), negotiateLocale(), proxy(), checkCSRF(), generateCSRFToken(), getCSRFSecret(), getCSRFToken(), getOrCreateCSRFToken() (+57 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (43): broadcastToChannel(), addMessage(), closeConversation(), createConversation(), getAllConversations(), getConversationForAdmin(), getConversationForUser(), getConversationHistory() (+35 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (35): checkAndAlertBruteForce(), escapeHtml(), getAlertRecipient(), logAuthEvent(), sendSecurityAlert(), isEmailEnabled(), getEmailContent(), interpolate() (+27 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (31): isAffiliatesEnabled(), isAiChatEnabled(), isCreditsEnabled(), isLifetimePurchasesEnabled(), isSeatsEnabled(), isSubscriptionsEnabled(), isTrialEnabled(), escapeHtml() (+23 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (17): getNewsletterSubscribers(), calculateReadingTime(), getAllCategories(), getAllPosts(), getPostBySlug(), mapRowToBlogPost(), generateMetadata(), generateArticleMetadata() (+9 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (29): AnalyticsScript(), isAnalyticsEnabled(), cachedQuery(), onSubmit(), isDevMode(), shouldEnableCache(), shouldEnforceRateLimit(), getAnalyticsAdapter() (+21 more)

### Community 11 - "Community 11"
Cohesion: 0.13
Nodes (21): getImpersonatedAuthUser(), getImpersonatedUserProfile(), getImpersonationStatusAction(), startImpersonationAction(), stopImpersonationAction(), clearImpersonationCookie(), encodePayload(), getSigningSecret() (+13 more)

### Community 12 - "Community 12"
Cohesion: 0.13
Nodes (14): handleRetry(), StatusBadge(), fetchData(), extractSignature(), clampWebhookLogLimit(), getWebhookLogById(), getWebhookLogs(), getWebhookStats() (+6 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (5): useChat(), AdminPostsPage(), useCSRF(), useOptionalCSRF(), TicketReplyForm()

### Community 14 - "Community 14"
Cohesion: 0.2
Nodes (6): formatContextForAI(), getFormattedUserContext(), getUserContext(), getCurrentUserRole(), updateSession(), createServerClient()

### Community 15 - "Community 15"
Cohesion: 0.29
Nodes (3): getPostHog(), isValidHttpsUrl(), PostHogAdapter

### Community 16 - "Community 16"
Cohesion: 0.27
Nodes (4): collectStreamToBuffer(), ElevenLabsVoiceProvider, getClient(), read()

### Community 17 - "Community 17"
Cohesion: 0.24
Nodes (1): AnthropicProvider

### Community 18 - "Community 18"
Cohesion: 0.24
Nodes (1): DeepSeekProvider

### Community 19 - "Community 19"
Cohesion: 0.24
Nodes (1): GeminiProvider

### Community 20 - "Community 20"
Cohesion: 0.31
Nodes (2): getMixpanel(), MixpanelAdapter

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
Cohesion: 0.25
Nodes (1): handleDownload()

### Community 25 - "Community 25"
Cohesion: 0.25
Nodes (1): handleExportCSV()

### Community 26 - "Community 26"
Cohesion: 0.25
Nodes (1): DataFastAdapter

### Community 27 - "Community 27"
Cohesion: 0.25
Nodes (1): GoogleAnalyticsAdapter

### Community 28 - "Community 28"
Cohesion: 0.25
Nodes (1): PirschAdapter

### Community 29 - "Community 29"
Cohesion: 0.25
Nodes (1): PlausibleAdapter

### Community 30 - "Community 30"
Cohesion: 0.43
Nodes (4): BrevoProvider, extractBrevoError(), getBrevoClient(), getEmailConfig()

### Community 31 - "Community 31"
Cohesion: 0.71
Nodes (6): getActivityData(), getOverviewMetrics(), getRecentSales(), getRevenueData(), mockFallback(), withFallback()

### Community 34 - "Community 34"
Cohesion: 0.29
Nodes (5): MockCreemProvider, MockDodoProvider, MockLemonSqueezyProvider, MockPolarProvider, MockStripeProvider

### Community 35 - "Community 35"
Cohesion: 0.4
Nodes (2): handleKeyDown(), handleSubmit()

### Community 36 - "Community 36"
Cohesion: 0.53
Nodes (4): FormControl(), FormDescription(), FormMessage(), useFormField()

### Community 38 - "Community 38"
Cohesion: 0.73
Nodes (3): getEmailConfig(), getResendClient(), ResendProvider

### Community 39 - "Community 39"
Cohesion: 0.6
Nodes (5): compareSubModule(), flattenKeys(), generateReport(), loadLocaleKeys(), main()

### Community 40 - "Community 40"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 41 - "Community 41"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 43 - "Community 43"
Cohesion: 0.7
Nodes (3): loadBillingContext(), readStringProperty(), resolveSubscriptionInterval()

### Community 63 - "Community 63"
Cohesion: 1.0
Nodes (2): JsonLd(), safeJsonLdStringify()

## Knowledge Gaps
- **13 isolated node(s):** `MockStripeProvider`, `MockPolarProvider`, `MockLemonSqueezyProvider`, `MockDodoProvider`, `MockCreemProvider` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 17`** (10 nodes): `AnthropicProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`, `anthropic.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 18`** (10 nodes): `DeepSeekProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`, `deepseek.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 19`** (10 nodes): `GeminiProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`, `gemini.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (10 nodes): `mixpanel.ts`, `getMixpanel()`, `MixpanelAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (9 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (9 nodes): `umami.ts`, `isValidHttpsUrl()`, `UmamiAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (8 nodes): `ticket-detail.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleDownload()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (8 nodes): `ticket-list.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleExportCSV()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (8 nodes): `DataFastAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`, `datafast.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (8 nodes): `GoogleAnalyticsAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`, `google.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (8 nodes): `pirsch.ts`, `PirschAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (8 nodes): `plausible.ts`, `PlausibleAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (6 nodes): `cn()`, `handleInput()`, `handleKeyDown()`, `handleMicClick()`, `handleSubmit()`, `chat-input.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 63`** (3 nodes): `json-ld.tsx`, `JsonLd()`, `safeJsonLdStringify()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `Community 0` to `Community 1`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 25`, `Community 31`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Why does `captureError()` connect `Community 1` to `Community 0`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 43`, `Community 12`, `Community 38`, `Community 16`, `Community 62`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `DELETE()` connect `Community 1` to `Community 0`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 11`, `Community 23`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `captureError()` (e.g. with `sitemap()` and `requestPayout()`) actually correct?**
  _`captureError()` has 178 INFERRED edges - model-reasoned connections that need verification._
- **Are the 177 inferred relationships involving `t()` (e.g. with `generateMetadata()` and `generateMetadata()`) actually correct?**
  _`t()` has 177 INFERRED edges - model-reasoned connections that need verification._
- **Are the 94 inferred relationships involving `createClient()` (e.g. with `proxy()` and `signOutAndRedirect()`) actually correct?**
  _`createClient()` has 94 INFERRED edges - model-reasoned connections that need verification._
- **Are the 66 inferred relationships involving `GET()` (e.g. with `proxy()` and `BlogPage()`) actually correct?**
  _`GET()` has 66 INFERRED edges - model-reasoned connections that need verification._