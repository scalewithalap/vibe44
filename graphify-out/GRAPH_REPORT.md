# Graph Report - vibe44-dev  (2026-05-25)

## Corpus Check
- 687 files · ~526,422 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2107 nodes · 3841 edges · 46 communities detected
- Extraction: 52% EXTRACTED · 48% INFERRED · 0% AMBIGUOUS · INFERRED: 1853 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 69|Community 69]]
- [[_COMMUNITY_Community 86|Community 86]]

## God Nodes (most connected - your core abstractions)
1. `captureError()` - 213 edges
2. `t()` - 209 edges
3. `createClient()` - 116 edges
4. `getUser()` - 110 edges
5. `json()` - 108 edges
6. `getEffectiveUserId()` - 71 edges
7. `createRateLimitResponse()` - 66 edges
8. `checkRateLimit()` - 64 edges
9. `logActivity()` - 47 edges
10. `GET()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `checkStatus()` --calls--> `json()`  [INFERRED]
  app\(protected)\onboarding\page.tsx → tests\unit\api\billing\portal\route.test.ts
- `NewsletterContent()` --calls--> `getNewsletterSubscribers()`  [INFERRED]
  app\(protected)\super-admin\newsletter\page.tsx → app\actions\newsletter.ts
- `validateApiKey()` --calls--> `captureError()`  [INFERRED]
  app\actions\api-keys.ts → lib\system\sentry.ts
- `updateSeats()` --calls--> `isSeatsEnabled()`  [INFERRED]
  app\actions\billing.ts → lib\config\app.ts
- `getAttachmentSignedUrl()` --calls--> `handleDownload()`  [INFERRED]
  app\actions\support-tickets.ts → components\support\dashboard\ticket-detail.tsx

## Communities

### Community 0 - "Community 0"
Cohesion: 0.01
Nodes (119): deleteNewsletterSubscriber(), completeOnboarding(), completeOnboardingStep(), saveOnboardingPreferences(), skipOnboarding(), deletePasskey(), renamePasskey(), revalidatePasskeyViews() (+111 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (126): POST(), deleteContactSubmission(), getContactSubmissionById(), getContactSubmissions(), getNewContactCount(), updateContactSubmission(), getImpersonatedAuthUser(), getNewsletterSubscribers() (+118 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (118): withAuth(), applyForAffiliate(), formatCurrencyFromCents(), getAffiliateLink(), getAffiliatePayouts(), getAffiliateStats(), getAffiliateStatus(), normalizeAffiliateApplicationInput() (+110 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (55): checkUsageLimit(), deductCredits(), getCreditsForTier(), getSupabaseClient(), getUsageStats(), isUsageBasedBillingEnabled(), resetUsage(), isValidTierId() (+47 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (87): submitContactForm(), getImpersonatedUserProfile(), getImpersonationStatusAction(), startImpersonationAction(), stopImpersonationAction(), subscribeToNewsletter(), addToWaitlist(), checkWaitlistApproval() (+79 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (65): escapeRegex(), mergeEnvContent(), parseEnvFile(), parseEnvString(), CancelError, FileSystemError, SetupWizardError, TimeoutError (+57 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (62): AffiliatePage(), handleApprove(), handleProcessPayout(), handleReject(), AdminAffiliatePage(), getApiUsageStats(), fetchStats(), isAffiliatesEnabled() (+54 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (45): isCreditsEnabled(), isEmailEnabled(), getEmailContent(), interpolate(), getEmailProvider(), isProviderAvailable(), loadEmailProvider(), normalizeEmailProvider() (+37 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (44): getAnalyticsConsent(), hasAnalyticsConsent(), isAnalyticsConsent(), readConsentCookie(), getAnalyticsAdapter(), getAnalyticsProviderType(), identifyUser(), isAnalyticsProviderActive() (+36 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (40): formatContextForAI(), getFormattedUserContext(), getUserContext(), addMessage(), closeConversation(), createConversation(), getAllConversations(), getConversationForAdmin() (+32 more)

### Community 10 - "Community 10"
Cohesion: 0.15
Nodes (5): AdminPostsPage(), TicketReplyForm(), useChat(), useCSRF(), useOptionalCSRF()

### Community 11 - "Community 11"
Cohesion: 0.29
Nodes (3): getPostHog(), isValidHttpsUrl(), PostHogAdapter

### Community 12 - "Community 12"
Cohesion: 0.24
Nodes (9): getTierBadgeClasses(), getTierCredits(), getTierIds(), getTierRank(), getTierRateLimit(), getTierZodEnum(), isDefaultTier(), isHighestTier() (+1 more)

### Community 13 - "Community 13"
Cohesion: 0.36
Nodes (10): collectFiles(), discoverLocaleModules(), extractUsagesFromFile(), flattenKeys(), generateReport(), loadAllEnglishKeys(), main(), mapDirectTranslationVariables() (+2 more)

### Community 14 - "Community 14"
Cohesion: 0.24
Nodes (1): AnthropicProvider

### Community 15 - "Community 15"
Cohesion: 0.24
Nodes (1): DeepSeekProvider

### Community 16 - "Community 16"
Cohesion: 0.24
Nodes (1): GeminiProvider

### Community 17 - "Community 17"
Cohesion: 0.31
Nodes (2): getMixpanel(), MixpanelAdapter

### Community 18 - "Community 18"
Cohesion: 0.29
Nodes (4): collectStreamToBuffer(), ElevenLabsVoiceProvider, getClient(), read()

### Community 19 - "Community 19"
Cohesion: 0.33
Nodes (6): handleImageDrop(), handleImageFile(), requestSignedUploadUrl(), uploadFile(), uploadToSignedUrl(), validateFile()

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
Cohesion: 0.39
Nodes (7): collectForwardedArgs(), getChildEnv(), hasArg(), isEnabledConfigValue(), isValueConfigValue(), main(), run()

### Community 24 - "Community 24"
Cohesion: 0.25
Nodes (1): handleDownload()

### Community 25 - "Community 25"
Cohesion: 0.25
Nodes (1): DataFastAdapter

### Community 26 - "Community 26"
Cohesion: 0.25
Nodes (1): GoogleAnalyticsAdapter

### Community 27 - "Community 27"
Cohesion: 0.25
Nodes (1): PirschAdapter

### Community 28 - "Community 28"
Cohesion: 0.25
Nodes (1): PlausibleAdapter

### Community 29 - "Community 29"
Cohesion: 0.43
Nodes (4): BrevoProvider, extractBrevoError(), getBrevoClient(), getEmailConfig()

### Community 30 - "Community 30"
Cohesion: 0.46
Nodes (7): compareSubModule(), discoverLocaleModules(), flattenKeys(), generateReport(), loadLocaleKeys(), main(), toPosixPath()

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
Cohesion: 0.4
Nodes (2): getEnv(), hasConfiguredValue()

### Community 40 - "Community 40"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 41 - "Community 41"
Cohesion: 0.33
Nodes (4): MockAnthropicProvider, MockDeepSeekProvider, MockGeminiProvider, MockOpenAIProvider

### Community 43 - "Community 43"
Cohesion: 0.7
Nodes (3): loadBillingContext(), readStringProperty(), resolveSubscriptionInterval()

### Community 49 - "Community 49"
Cohesion: 0.5
Nodes (1): checkStatus()

### Community 50 - "Community 50"
Cohesion: 0.67
Nodes (2): onSubmit(), submitApplication()

### Community 63 - "Community 63"
Cohesion: 0.83
Nodes (3): generateApiKey(), hashApiKey(), validateApiKey()

### Community 64 - "Community 64"
Cohesion: 0.5
Nodes (1): expectResponse()

### Community 69 - "Community 69"
Cohesion: 1.0
Nodes (2): JsonLd(), safeJsonLdStringify()

### Community 86 - "Community 86"
Cohesion: 1.0
Nodes (2): isAllowedUrl(), sanitizeUrl()

## Knowledge Gaps
- **13 isolated node(s):** `MockStripeProvider`, `MockPolarProvider`, `MockLemonSqueezyProvider`, `MockDodoProvider`, `MockCreemProvider` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 14`** (10 nodes): `anthropic.ts`, `AnthropicProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 15`** (10 nodes): `deepseek.ts`, `DeepSeekProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 16`** (10 nodes): `gemini.ts`, `GeminiProvider`, `.chat()`, `.classifyIntent()`, `.constructor()`, `.convertMessages()`, `.generateEmbedding()`, `.generateStructuredOutput()`, `.isAvailable()`, `.streamChat()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 17`** (10 nodes): `mixpanel.ts`, `getMixpanel()`, `MixpanelAdapter`, `.constructor()`, `.ensureInit()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (9 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (9 nodes): `umami.ts`, `isValidHttpsUrl()`, `UmamiAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (8 nodes): `ticket-detail.tsx`, `handleArchive()`, `handleClose()`, `handleDelete()`, `handleDownload()`, `handlePriorityChange()`, `handleStatusChange()`, `handleUnarchive()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (8 nodes): `datafast.ts`, `DataFastAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (8 nodes): `google.ts`, `GoogleAnalyticsAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (8 nodes): `pirsch.ts`, `PirschAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (8 nodes): `plausible.ts`, `PlausibleAdapter`, `.constructor()`, `.getScriptProps()`, `.identify()`, `.reset()`, `.trackEvent()`, `.trackPageView()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (6 nodes): `chat-input.tsx`, `cn()`, `handleInput()`, `handleKeyDown()`, `handleMicClick()`, `handleSubmit()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (6 nodes): `check()`, `getEnv()`, `hasConfiguredValue()`, `isProductionUrl()`, `isUrl()`, `security-config-check.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (4 nodes): `page.tsx`, `checkStatus()`, `handleKeyDown()`, `toggleGoal()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 50`** (4 nodes): `isAffiliatePayoutMethod()`, `onSubmit()`, `submitApplication()`, `application-card.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 64`** (4 nodes): `avatar.test.ts`, `createMockRequest()`, `expectResponse()`, `mockNextRequest()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 69`** (3 nodes): `json-ld.tsx`, `JsonLd()`, `safeJsonLdStringify()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 86`** (3 nodes): `ssrf.ts`, `isAllowedUrl()`, `sanitizeUrl()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `captureError()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 38`, `Community 9`, `Community 43`, `Community 18`, `Community 19`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Why does `t()` connect `Community 0` to `Community 1`, `Community 2`, `Community 4`, `Community 6`, `Community 8`, `Community 9`, `Community 19`, `Community 31`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Why does `DELETE()` connect `Community 2` to `Community 0`, `Community 1`, `Community 4`, `Community 5`, `Community 22`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 212 inferred relationships involving `captureError()` (e.g. with `sitemap()` and `requestPayout()`) actually correct?**
  _`captureError()` has 212 INFERRED edges - model-reasoned connections that need verification._
- **Are the 208 inferred relationships involving `t()` (e.g. with `generateMetadata()` and `generateMetadata()`) actually correct?**
  _`t()` has 208 INFERRED edges - model-reasoned connections that need verification._
- **Are the 115 inferred relationships involving `createClient()` (e.g. with `proxy()` and `signOutAndRedirect()`) actually correct?**
  _`createClient()` has 115 INFERRED edges - model-reasoned connections that need verification._
- **Are the 107 inferred relationships involving `getUser()` (e.g. with `DashboardLayout()` and `TicketPage()`) actually correct?**
  _`getUser()` has 107 INFERRED edges - model-reasoned connections that need verification._