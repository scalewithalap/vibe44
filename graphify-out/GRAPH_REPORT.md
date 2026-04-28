# Graph Report - agentnative-dev  (2026-04-29)

## Corpus Check
- 660 files · ~464,295 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1938 nodes · 3423 edges · 38 communities detected
- Extraction: 54% EXTRACTED · 46% INFERRED · 0% AMBIGUOUS · INFERRED: 1576 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 59|Community 59]]

## God Nodes (most connected - your core abstractions)
1. `captureError()` - 178 edges
2. `t()` - 177 edges
3. `createClient()` - 95 edges
4. `GET()` - 91 edges
5. `POST()` - 91 edges
6. `getUser()` - 90 edges
7. `json()` - 74 edges
8. `getEffectiveUserId()` - 70 edges
9. `logActivity()` - 46 edges
10. `DELETE()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `SignupPage()` --calls--> `isWaitlistEnabled()`  [INFERRED]
  app\(auth)\signup\page.tsx → lib\config\app.ts
- `NewsletterContent()` --calls--> `getNewsletterSubscribers()`  [INFERRED]
  app\(protected)\super-admin\newsletter\page.tsx → app\actions\newsletter.ts
- `updateSeats()` --calls--> `isSeatsEnabled()`  [INFERRED]
  app\actions\billing.ts → lib\config\app.ts
- `getAttachmentSignedUrl()` --calls--> `handleDownload()`  [INFERRED]
  app\actions\support-tickets.ts → components\support\dashboard\ticket-detail.tsx
- `GET()` --calls--> `getAllConversations()`  [INFERRED]
  app\auth\callback\route.ts → lib\ai\conversations.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (112): deleteContactSubmission(), getContactSubmissionById(), getContactSubmissions(), getNewContactCount(), updateContactSubmission(), deleteNewsletterSubscriber(), getNewsletterSubscribers(), approveWaitlistEntry() (+104 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (120): withAuth(), createApiKey(), getApiKeys(), revokeApiKey(), updateApiKey(), validateApiKey(), getEffectiveUserId(), applyForAffiliate() (+112 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (45): convertAffiliateReferral(), getCustomerIdByUserId(), getHighestActiveSubscriptionTier(), getLifetimeFallbackTier(), getPriceIdToTierMap(), getUserIdByCustomerId(), isWebhookEventProcessed(), logWebhookEventComplete() (+37 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (79): submitContactForm(), getImpersonatedAuthUser(), getImpersonatedUserProfile(), getImpersonationStatusAction(), startImpersonationAction(), stopImpersonationAction(), subscribeToNewsletter(), addToWaitlist() (+71 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (74): Badge(), escapeRegex(), mergeEnvContent(), parseEnvFile(), parseEnvString(), CancelError, FileSystemError, SetupWizardError (+66 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (63): POST(), isBlogEnabled(), isDigitalProductsEnabled(), isStorageEnabled(), expectResponse(), blogGuard(), GET(), POST() (+55 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (49): broadcastToChannel(), addMessage(), closeConversation(), createConversation(), getAllConversations(), getConversationForAdmin(), getConversationForUser(), getConversationHistory() (+41 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (32): isEmailEnabled(), getEmailContent(), interpolate(), getEmailProvider(), isProviderAvailable(), sendBatchEmails(), sendContactNotificationEmail(), sendCreditsLowEmail() (+24 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (29): AnalyticsScript(), isAnalyticsEnabled(), cachedQuery(), onSubmit(), isDevMode(), shouldEnableCache(), shouldEnforceRateLimit(), getAnalyticsAdapter() (+21 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (16): generateMetadata(), calculateReadingTime(), generateArticleMetadata(), generatePageMetadata(), getAllCategories(), getAllPosts(), getPostBySlug(), mapRowToBlogPost() (+8 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (27): getSupabaseAdmin(), getPaymentProviderByType(), getPaymentProviderType(), isProviderActive(), loadProvider(), getWebhookLogById(), getWebhookLogs(), getWebhookStats() (+19 more)

### Community 11 - "Community 11"
Cohesion: 0.08
Nodes (20): isAffiliatesEnabled(), isAiChatEnabled(), isLifetimePurchasesEnabled(), isSeatsEnabled(), isSubscriptionsEnabled(), isTrialEnabled(), FAQ(), GET() (+12 more)

### Community 12 - "Community 12"
Cohesion: 0.11
Nodes (19): isCreditsEnabled(), escapeHtml(), handleEmailDigest(), getTierBadgeClasses(), getTierCredits(), getTierIds(), getTierRank(), getTierRateLimit() (+11 more)

### Community 13 - "Community 13"
Cohesion: 0.15
Nodes (5): useChat(), AdminPostsPage(), useCSRF(), useOptionalCSRF(), TicketReplyForm()

### Community 14 - "Community 14"
Cohesion: 0.29
Nodes (3): getPostHog(), isValidHttpsUrl(), PostHogAdapter

### Community 15 - "Community 15"
Cohesion: 0.27
Nodes (4): collectStreamToBuffer(), ElevenLabsVoiceProvider, getClient(), read()

### Community 16 - "Community 16"
Cohesion: 0.29
Nodes (7): handleImageDrop(), handleImageFile(), handleSave(), requestSignedUploadUrl(), uploadFile(), uploadToSignedUrl(), validateFile()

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
Cohesion: 0.25
Nodes (2): SidebarMenuButton(), useSidebar()

### Community 21 - "Community 21"
Cohesion: 0.25
Nodes (2): isValidHttpsUrl(), UmamiAdapter

### Community 22 - "Community 22"
Cohesion: 0.44
Nodes (7): createSchedule(), deleteSchedule(), getEndpointUrl(), getQStashClient(), listSchedules(), publishMessage(), scheduleTask()

### Community 23 - "Community 23"
Cohesion: 0.25
Nodes (1): handleDownload()

### Community 24 - "Community 24"
Cohesion: 0.25
Nodes (1): DataFastAdapter

### Community 25 - "Community 25"
Cohesion: 0.25
Nodes (1): GoogleAnalyticsAdapter

### Community 26 - "Community 26"
Cohesion: 0.25
Nodes (1): PirschAdapter

### Community 27 - "Community 27"
Cohesion: 0.25
Nodes (1): PlausibleAdapter

### Community 28 - "Community 28"
Cohesion: 0.43
Nodes (4): BrevoProvider, extractBrevoError(), getBrevoClient(), getEmailConfig()

### Community 29 - "Community 29"
Cohesion: 0.71
Nodes (6): getActivityData(), getOverviewMetrics(), getRecentSales(), getRevenueData(), mockFallback(), withFallback()

### Community 32 - "Community 32"
Cohesion: 0.29
Nodes (5): MockCreemProvider, MockDodoProvider, MockLemonSqueezyProvider, MockPolarProvider, MockStripeProvider

### Community 33 - "Community 33"
Cohesion: 0.4
Nodes (2): handleKeyDown(), handleSubmit()

### Community 34 - "Community 34"
Cohesion: 0.53
Nodes (4): FormControl(), FormDescription(), FormMessage(), useFormField()

### Community 36 - "Community 36"
Cohesion: 0.73
Nodes (3): getEmailConfig(), getResendClient(), ResendProvider

### Community 37 - "Community 37"
Cohesion: 0.6
Nodes (5): compareSubModule(), flattenKeys(), generateReport(), loadLocaleKeys(), main()

### Community 38 - "Community 38"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 39 - "Community 39"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 59 - "Community 59"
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
- **Thin community `Community 20`** (9 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (9 nodes): `umami.ts`, `isValidHttpsUrl()`, `UmamiAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (8 nodes): `ticket-detail.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleDownload()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (8 nodes): `DataFastAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`, `datafast.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (8 nodes): `GoogleAnalyticsAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`, `google.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (8 nodes): `pirsch.ts`, `PirschAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (8 nodes): `plausible.ts`, `PlausibleAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (6 nodes): `cn()`, `handleInput()`, `handleKeyDown()`, `handleMicClick()`, `handleSubmit()`, `chat-input.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 59`** (3 nodes): `json-ld.tsx`, `JsonLd()`, `safeJsonLdStringify()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `Community 0` to `Community 1`, `Community 3`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 16`, `Community 29`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Why does `captureError()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 36`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 12`, `Community 15`, `Community 16`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Why does `DELETE()` connect `Community 1` to `Community 0`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 10`, `Community 22`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 177 inferred relationships involving `captureError()` (e.g. with `sitemap()` and `requestPayout()`) actually correct?**
  _`captureError()` has 177 INFERRED edges - model-reasoned connections that need verification._
- **Are the 176 inferred relationships involving `t()` (e.g. with `generateMetadata()` and `generateMetadata()`) actually correct?**
  _`t()` has 176 INFERRED edges - model-reasoned connections that need verification._
- **Are the 94 inferred relationships involving `createClient()` (e.g. with `proxy()` and `signOutAndRedirect()`) actually correct?**
  _`createClient()` has 94 INFERRED edges - model-reasoned connections that need verification._
- **Are the 66 inferred relationships involving `GET()` (e.g. with `proxy()` and `BlogPage()`) actually correct?**
  _`GET()` has 66 INFERRED edges - model-reasoned connections that need verification._