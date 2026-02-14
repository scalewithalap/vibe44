# 🧪 Pre-Flight QA Checklist

> **Purpose**: A comprehensive manual testing checklist for release candidates.
> **Instructions**: Copy this file for each release (e.g., `QA_RC_1.0.0.md`) and check items as verified.

> 💡 **Testing Philosophy:** This checklist is ordered by **business impact**. The Golden Path (Section 1) tests the money-making flow — if this breaks, revenue stops. Destructive Tests (Section 2) verify error handling. Sections 3-12 cover resilience, accessibility, and compatibility. **If you only have 30 minutes, complete Sections 1-3.**

> [!IMPORTANT]
> **Risk Prioritization:** Not all tests are equal. Items marked with 🟥 in the Golden Path are revenue-critical. Items marked with 🟨 are user-experience-impacting. Items marked with 🟩 are nice-to-have. Always fix 🟥 items before deployment.

---

## Table of Contents

1. [The Golden Path](#1-the-golden-path-happy-path)
2. [Destructive Tests](#2-destructive-tests)
3. [UI/UX Resilience](#3-uiux-resilience)
4. [AI Chat Widget](#4-ai-chat-widget)
5. [RAG Knowledge Base](#5-rag-admin-knowledge-base)
6. [Onboarding Flow](#6-onboarding-flow)
7. [System Status Page](#7-system-status-page)
8. [Accessibility Testing](#8-accessibility-testing)
9. [Performance Testing](#9-performance-testing)
10. [Security Testing](#10-security-testing)
11. [API Testing](#11-api-testing)
12. [Browser Compatibility](#12-browser-compatibility)
13. [Contact Form](#13-contact-form)
14. [Admin Panel](#14-admin-panel)

---

## 1. The Golden Path (Happy Path)

_Goal: Verify the core revenue-generating flow works without friction._

### Sign Up Flow

- [ ] Create a new account using a unique email (e.g., `qa+test1@example.com`)
- [ ] Verify magic link/email verification arrives (if enabled)
- [ ] Dashboard loads and displays "Free Plan" indicator
- [ ] User's name appears in sidebar footer

### Password Reset Flow

- [ ] Navigate to `/forgot-password`
- [ ] Enter registered email and submit
- [ ] Password reset email arrives with valid link
- [ ] Click reset link → redirected to `/reset-password` (NOT 401 error)
- [ ] Enter new password and confirm
- [ ] "Password updated" success message appears
- [ ] Automatically signed out → redirected to `/login`
- [ ] Login with new password succeeds

### Upgrade to Pro (Test Mode)

- [ ] Navigate to **Settings > Billing**
- [ ] Select **Pro Plan**
- [ ] Enter Stripe Test Card: `4242 4242 4242 4242`, Exp: `12/34`, CVC: `123`
- [ ] Complete purchase
- [ ] "Success! You are now on the Pro Plan" toast appears
- [ ] Dashboard now displays "Pro Plan" indicator

### Access Pro Feature

- [ ] Navigate to **Dashboard > Analytics**
- [ ] Loading skeletons appear briefly before charts render
- [ ] Charts/graphs load correctly (not empty states)
- [ ] _Alternative_: Create a 4th project (Free limit is 3) — should succeed

### Cancel Subscription

- [ ] Navigate to **Settings > Billing**
- [ ] Click **Cancel Subscription**
- [ ] Provide cancellation reason (if prompted) and confirm
- [ ] Subscription status changes to "Canceled" or "Ends on [Date]"
- [ ] Cancellation confirmation email received (if configured)

---

## 2. Destructive Tests

_Goal: Ensure dangerous actions are handled safely and securely._

### Revoke API Key

- [ ] Navigate to **Settings > Developer / API Keys**
- [ ] Generate a new API Key
- [ ] Key is visible (copy it)
- [ ] Click **Revoke/Delete**
- [ ] Key disappears from list
- [ ] **Verify**: Using revoked key returns `401 Unauthorized`

### Invalid Login Attempt

- [ ] Log out
- [ ] Attempt login with registered email but wrong password
- [ ] Error message: "Invalid email or password" (never "Password incorrect")
- [ ] UI does not freeze or crash
- [ ] Rate limiting kicks in after multiple attempts

### Delete Organization

- [ ] Navigate to **Settings > Organization**
- [ ] Click **Delete Organization**
- [ ] Confirmation modal appears (requires typing confirmation phrase)
- [ ] Confirm deletion
- [ ] User is logged out OR redirected to empty state/onboarding
- [ ] Cannot access that organization context again

### Delete Account

- [ ] Navigate to **Settings > Account**
- [ ] Click **Delete Account** (if enabled)
- [ ] Confirmation modal with warning appears
- [ ] Confirm deletion
- [ ] User is logged out
- [ ] Login attempt fails with "Account not found"

---

## 3. UI/UX Resilience

_Goal: Catch visual bugs that automated tests miss._

### Mobile Squeeze Test

- [ ] Open Chrome DevTools → Toggle Device Toolbar → Select **iPhone 14 Pro**
- [ ] Navigation Sidebar collapses into Hamburger menu
- [ ] Pricing Grid stacks vertically (no horizontal scroll)
- [ ] Data Tables are scrollable or stacked, not overflowing
- [ ] Modals/Dialogs "X" close button is visible and tappable
- [ ] Chat widget is accessible and usable
- [ ] Auth Page: Split-screen collapses to single column (Testimonial hidden or stacked)

### Tablet View Test

- [ ] Test iPad viewport (1024x768)
- [ ] Sidebar toggles correctly
- [ ] Grid layouts adapt appropriately
- [ ] No overlapping elements

### Dark Mode Test

- [ ] Toggle System/App Theme to **Dark Mode**
- [ ] Input fields text is legible (white text on dark bg)
- [ ] Dropdown menus have correct background contrast
- [ ] Icons are visible (not black icons on dark bg)
- [ ] Glass effects maintain proper opacity
- [ ] Charts and graphs remain readable

### Light Mode Test

- [ ] Toggle back to **Light Mode**
- [ ] All text is readable
- [ ] Primary colors are vibrant

### Auth UI Aesthetics

- [ ] Split-screen layout renders correctly on Desktop (Testimonial on left, Form on right)
- [ ] Testimonial Carousel cycles automatically every 5 seconds
- [ ] "AuthBranding" logo is visible and correctly positioned
- [ ] Glassmorphism effects (blur, gradients) are visible on the form card
- [ ] Social Buttons (Google, GitHub) are aligned and interactive

---

## 4. AI Chat Widget

_Goal: Verify chat widget UX patterns work correctly._

### New Chat Session

- [ ] Open Support Chat widget (bottom-right corner)
- [ ] Personalized greeting shows user's first name (e.g., "Hey, John!")
- [ ] No database record created until user sends first message (lazy creation)
- [ ] Welcome message lists available actions (escalate, delete, etc.)

### Send Message

- [ ] Type and send a message
- [ ] User message appears immediately (optimistic UI)
- [ ] AI response streams in within 5 seconds
- [ ] Loading indicator appears while waiting

### Delete Conversation

- [ ] From chat home, hover over a recent conversation
- [ ] Click delete icon
- [ ] Conversation disappears immediately from list
- [ ] New chat can be started fresh

### Resume Conversation

- [ ] Click on existing conversation from Recent Conversations list
- [ ] Full conversation history loads with welcome message prepended
- [ ] Can continue conversation seamlessly

### Guest User Flow

- [ ] Log out
- [ ] Open chat widget
- [ ] Chat works without authentication (limited features)

### Voice Chat Interaction

- [ ] Click microphone button
- [ ] Browser requests microphone permission → Allow
- [ ] Recording indicator appears (pulsing/color change)
- [ ] Speak a sentence → Click stop/send
- [ ] Message appears in chat
- [ ] AI responds with text AND audio
- [ ] Audio plays automatically (or via play button) without error
- [ ] Audio waveform visualizer (if present) animates

### Voice Error Handling

- [ ] Deny microphone permission on request
- [ ] "Microphone access denied" toast appears
- [ ] UI remains stable (no crash)

---

## 5. RAG Admin Knowledge Base

_Goal: Verify AI knowledge base management works correctly._

### Admin Access

- [ ] Log in as an **Admin** user
- [ ] Navigate to **/super-admin/knowledge-base**
- [ ] Page loads with sidebar filters and document grid

### Create Document

- [ ] Click **"Add Document"** button
- [ ] Enter Title: "Test FAQ"
- [ ] Select Category: **FAQ**
- [ ] Enter Markdown content (e.g., `# Heading\n\nSome **bold** text.`)
- [ ] Toggle "Preview" tab → Markdown renders correctly
- [ ] Click **Save**
- [ ] Document appears in grid with correct category badge

### Edit Document

- [ ] Click the "..." menu on a document card
- [ ] Select **Edit**
- [ ] Modify content → Save
- [ ] Changes persist and "Updated X ago" reflects new time

### Toggle Active Status

- [ ] Click the "..." menu on a document card
- [ ] Select **Toggle Active**
- [ ] Card dims (grayscale) when inactive
- [ ] Toggle back to active — card returns to normal

### Delete Document

- [ ] Click the "..." menu on a document card
- [ ] Select **Delete** → Confirm
- [ ] Document removed from grid

### RAG Integration Test

- [ ] Create a document about "Refund Policy" with specific content
- [ ] Open the Support Chat widget (as a user)
- [ ] Ask: "What is your refund policy?"
- [ ] AI response references the knowledge base content

---

## 6. Onboarding Flow

_Goal: Verify new user onboarding and dashboard transition._

### Complete Onboarding

- [ ] Create a new user account
- [ ] Complete all onboarding steps
- [ ] Click "Go to Dashboard" on final step
- [ ] Dashboard loads WITH sidebar visible (no refresh needed)
- [ ] User's name appears in sidebar footer
- [ ] Onboarding status is marked complete in profile

### Skip Onboarding (if applicable)

- [ ] Test skip functionality
- [ ] User redirected to dashboard
- [ ] Onboarding can be resumed later (if applicable)

---

## 7. System Status Page

_Goal: Verify public health dashboard works._

### Access Page

- [ ] Navigate to **/system-status**
- [ ] "All Systems Operational" (or current status) header loads
- [ ] Service cards (Database, Redis, etc.) are visible
- [ ] Uptime visualization bars render
- [ ] "Recent Incidents" section is present

### Refresh Interaction

- [ ] Click **Refresh Status** button
- [ ] Loading states (spinners/skeletons) appear briefly
- [ ] Data updates and "Last check" timestamp changes

### API Health Check

```bash
curl http://localhost:3000/api/health
```

- [ ] Returns `status: "healthy"`
- [ ] Database, Redis, Payment Provider show `healthy` status

---

## 8. Accessibility Testing

_Goal: Ensure WCAG AA compliance._

### Keyboard Navigation

- [ ] Tab through all interactive elements on landing page
- [ ] Focus ring is visible on all elements
- [ ] Can complete signup using keyboard only
- [ ] Can navigate dashboard using keyboard only
- [ ] Escape key closes modals/dialogs

### Screen Reader Testing

- [ ] Enable VoiceOver (Mac) or NVDA (Windows)
- [ ] All images have alt text
- [ ] All buttons have accessible names
- [ ] All form fields have associated labels
- [ ] Page headings follow hierarchy (h1 → h2 → h3)

### Color Contrast

- [ ] Run Lighthouse accessibility audit
- [ ] All text meets 4.5:1 contrast ratio
- [ ] Interactive elements meet 3:1 contrast ratio
- [ ] Errors not conveyed by color alone

---

## 9. Performance Testing

_Goal: Meet Core Web Vitals targets._

### Lighthouse Audit

| Metric         | Target | Actual   |
| :------------- | :----- | :------- |
| Performance    | 90+    | \_\_\_\_ |
| Accessibility  | 95+    | \_\_\_\_ |
| Best Practices | 95+    | \_\_\_\_ |
| SEO            | 100    | \_\_\_\_ |

### Core Web Vitals

| Metric | Target  | Actual   |
| :----- | :------ | :------- |
| LCP    | < 2.5s  | \_\_\_\_ |
| FID    | < 100ms | \_\_\_\_ |
| CLS    | < 0.1   | \_\_\_\_ |

### Bundle Size Check

- [ ] Run `npm run build`
- [ ] Check `.next/analyze` report (if configured)
- [ ] Verify no unexpected large chunks
- [ ] LazyMotion is being used (not `framer-motion`)
- [ ] Charts are dynamically imported

---

## 10. Security Testing

_Goal: Verify security controls are active._

### Authentication

- [ ] JWT tokens expire after configured duration
- [ ] Refresh tokens work correctly
- [ ] Session is invalidated on logout
- [ ] Protected routes redirect to login when unauthenticated
- [ ] Password reset uses server-side code exchange (no PKCE errors)
- [ ] User is signed out after password reset (session invalidated)

### Authorization

- [ ] Non-admin user cannot access `/super-admin/*` routes
- [ ] Users cannot access other users' data
- [ ] RLS policies are active (test via Supabase dashboard)

### Input Validation

- [ ] XSS attempt in text fields is sanitized
- [ ] SQL injection attempt returns error (not data)
- [ ] Email validation rejects invalid formats
- [ ] File upload validates file type and size (if applicable)

### HTTPS

- [ ] Production site uses HTTPS
- [ ] HTTP redirects to HTTPS
- [ ] HSTS header is present

---

## 11. API Testing

_Goal: Verify API endpoints work correctly._

### Health Endpoint

```bash
curl http://localhost:3000/api/health
```

- [ ] Returns 200 OK with status object

### Webhook Endpoints

- [ ] Stripe webhook returns 200 for valid signature
- [ ] Invalid webhook signature returns 401
- [ ] Duplicate event ID is handled idempotently

### Rate Limiting

- [ ] Exceed rate limit on API endpoint
- [ ] Returns 429 Too Many Requests
- [ ] Retry-After header is present

---

## 12. Browser Compatibility

_Goal: Verify cross-browser rendering._

| Browser          | Landing | Dashboard | Auth | Chat |
| :--------------- | :------ | :-------- | :--- | :--- |
| Chrome (latest)  | ⬜      | ⬜        | ⬜   | ⬜   |
| Firefox (latest) | ⬜      | ⬜        | ⬜   | ⬜   |
| Safari (Desktop) | ⬜      | ⬜        | ⬜   | ⬜   |
| Safari (iOS)     | ⬜      | ⬜        | ⬜   | ⬜   |
| Edge (latest)    | ⬜      | ⬜        | ⬜   | ⬜   |

### Known Safari Issues

- [ ] Check 100vh scrolling bugs
- [ ] Verify backdrop-blur renders correctly
- [ ] Test iOS touch interactions

### Known Firefox Issues

- [ ] Check grid layout alignment
- [ ] Verify custom scrollbars (if used)

---

## 13. Contact Form

_Goal: Verify public contact form submission flow._

- [ ] Navigate to `/contact` — form renders with Name, Email, Message fields
- [ ] Submit with empty fields → validation errors appear
- [ ] Submit with valid data → success confirmation toast appears
- [ ] Submission is stored in `contact_submissions` table (verify in Supabase)

## 14. Admin Panel

_Goal: Verify super-admin dashboard modules._

### Admin Access Control

- [ ] Log in as a `super-admin` user
- [ ] `/super-admin` loads the admin dashboard
- [ ] Non-admin users get 403 when accessing `/super-admin`

### Organization Management

- [ ] Navigate to `/super-admin/organizations`
- [ ] All organizations are listed with member counts
- [ ] Search/filter works correctly

### Contact Submissions

- [ ] Navigate to `/super-admin/contacts`
- [ ] Submitted contact form entries are visible
- [ ] Entries display name, email, message, and timestamp

---

## Sign-Off

| Role          | Name | Date | Signature |
| :------------ | :--- | :--- | :-------- |
| QA Lead       |      |      |           |
| Engineering   |      |      |           |
| Product Owner |      |      |           |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
