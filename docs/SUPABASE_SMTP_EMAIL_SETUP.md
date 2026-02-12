# Supabase Custom SMTP & Branded Email Templates Guide

> **Time Required:** ~10 minutes per provider
> **When to Do This:** Before your first user signs up in production.

> [!CAUTION]
> **This Is Not Optional for Production.** Supabase’s default email service has a rate limit of 3-4 emails/hour. This means if 5 users sign up in the same hour, the 5th user will NOT receive their verification email. Custom SMTP is required for any real deployment.

This guide details how to bypass Supabase's default email rate limits by configuring a custom SMTP provider and how to create premium, branded email templates.

## 🚀 Why Custom SMTP?

By default, Supabase uses a shared email service for development with strict rate limits. For **production applications** and **unrestricted development**, you must configure a custom SMTP provider.

**Benefits:**

- **Unlimited Sending:** Bypasses Supabase's 3-4 emails/hour limit.
- **Better Deliverability:** Emails come from _your_ domain, not `noreply@mail.supabase.co`.
- **Branding:** Full control over the "From" name and email address.
- **Analytics:** Track opens, clicks, and delivery errors in your provider's dashboard.

> 💡 **Which Provider Should I Choose?**
>
> - **Postmark:** Best deliverability for transactional emails (verification, password reset). 99%+ inbox placement. Strict anti-spam policy ensures your domain reputation stays clean.
> - **Resend:** More modern DX, generous free tier (3,000 emails/month free), and better for teams also sending marketing emails. Slightly lower transactional deliverability than Postmark.

---

## 🛠️ Prerequisites

1.  **A Verified Domain:** You must own a domain (e.g., `yourdomain.com`) and have access to its DNS records.
2.  **SMTP Provider Account:**
    - **Postmark** (Recommended for transactional reliability)
    - **Resend** (Modern, developer-friendly)

---

## 📧 Option 1: Configuring Postmark (Recommended)

Postmark is robust and specializes in transactional email.

### Step 1: Get SMTP Credentials

1.  Log in to [Postmark](https://account.postmarkapp.com).
2.  Select your **Server** (or create one named "Production" or "Dev").
3.  Go to **Settings** > **Outbound**.
4.  Look for **SMTP Tokens**.
    - **Server:** `smtp.postmarkapp.com`
    - **Username:** (This is your Server API Token)
    - **Password:** (This is also your Server API Token)
    - **Port:** `587` (TLS) or `2525`

### Step 2: Configure Supabase

1.  Go to your [Supabase Dashboard](https://supabase.com/dashboard).
2.  Navigate to **Project Settings** > **Authentication** > **SMTP Settings**.
3.  Toggle **Enable Custom SMTP**.
    - **Sender Email:** `noreply@yourdomain.com` (Must be a verified Sender Signature in Postmark)
    - **Sender Name:** `Your App Name`
    - **Host:** `smtp.postmarkapp.com`
    - **Port:** `587`
    - **Username:** _[Your Postmark Server API Token]_
    - **Password:** _[Your Postmark Server API Token]_
4.  Click **Save**.

---

## 📧 Option 2: Configuring Resend

Resend offers a modern API and easy integration.

### Step 1: Get SMTP Credentials

1.  Log in to [Resend](https://resend.com).
2.  Go to **Settings** > **SMTP**.
3.  Click **Create API Key** (ensure it has "Sending access").
    - **Server:** `smtp.resend.com`
    - **Username:** `resend`
    - **Password:** _[The API Key you just created]_
    - **Port:** `465` (SSL) or `587` (TLS)

### Step 2: Configure Supabase

1.  Go to your [Supabase Dashboard](https://supabase.com/dashboard).
2.  Navigate to **Project Settings** > **Authentication** > **SMTP Settings**.
3.  Toggle **Enable Custom SMTP**.
    - **Sender Email:** `noreply@yourdomain.com` (Must be verified in Resend)
    - **Sender Name:** `Your App Name`
    - **Host:** `smtp.resend.com`
    - **Port:** `465` (Recommended for Resend)
    - **Username:** `resend`
    - **Password:** _[Your Resend API Key]_
4.  Click **Save**.

---

## 🎨 Creating "Awesome" Branded Email Templates

Supabase allows you to customize the HTML for:

- Confirm Signup
- Invite User
- Magic Link
- Change Email Address
- Reset Password

### Best Practices for Email HTML

1.  **Inline CSS Only:** Email clients (Gmail, Outlook) often strip `<head>` styles. Write styles directly on elements: `<div style="color: blue;">`.
2.  **Tables for Layout:** Use `<table>` structures instead of Flexbox/Grid for maximum compatibility.
3.  **System Fonts:** Use safe fonts like `Helvetica, Arial, sans-serif`. Web fonts often fail.
4.  **Absolute URLs:** All images and links must be absolute (e.g., `https://yourdomain.com/logo.png`).

### ✨ Premium "Glassmorphism" Email Template Starter

Copy this code into **Authentication > Email Templates > [Template Name]**.

**Supported Variables:**

- `{{ .ConfirmationURL }}` (Link/Button Action)
- `{{ .Token }}` (OTP Code)
- `{{ .SiteURL }}` (Your App URL)
- `{{ .Email }}` (User's Email)

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Action Required</title>
  </head>
  <body
    style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f4f5; margin: 0; padding: 0; -webkit-font-smoothing: antialiased;"
  >
    <!-- Main Container -->
    <table
      width="100%"
      border="0"
      cellspacing="0"
      cellpadding="0"
      style="background-color: #f4f4f5; padding: 40px 0;"
    >
      <tr>
        <td align="center">
          <!-- Glass Card -->
          <table
            width="600"
            border="0"
            cellspacing="0"
            cellpadding="0"
            style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid rgba(0,0,0,0.05); max-width: 600px; width: 100%;"
          >
            <!-- Header / Logo Area -->
            <tr>
              <td
                align="center"
                style="padding: 40px 40px 20px 40px; background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%);"
              >
                <!-- Replace with your logo URL -->
                <img
                  src="https://your-public-bucket.com/logo.png"
                  alt="Logo"
                  width="48"
                  height="48"
                  style="display: block; border-radius: 8px;"
                />
              </td>
            </tr>

            <!-- Content Area -->
            <tr>
              <td align="center" style="padding: 40px;">
                <h1
                  style="color: #18181b; font-size: 24px; font-weight: 700; margin: 0 0 16px 0; letter-spacing: -0.5px;"
                >
                  Confirm Your Email
                </h1>

                <p
                  style="color: #52525b; font-size: 16px; line-height: 24px; margin: 0 0 32px 0;"
                >
                  Welcome to <strong>AgentNative</strong>! We're excited to have
                  you on board. Please confirm your email address to unlock full
                  access to your account.
                </p>

                <!-- Call to Action Button -->
                <table border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td
                      align="center"
                      style="border-radius: 8px;"
                      bgcolor="#000000"
                    >
                      <a
                        href="{{ .ConfirmationURL }}"
                        target="_blank"
                        style="font-size: 16px; font-weight: 600; color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 8px; border: 1px solid #000000; display: inline-block; background-color: #000000;"
                      >
                        Confirm Email Address
                      </a>
                    </td>
                  </tr>
                </table>

                <p
                  style="color: #71717a; font-size: 14px; line-height: 20px; margin: 32px 0 0 0;"
                >
                  Or copy and paste this link into your browser:<br />
                  <a
                    href="{{ .ConfirmationURL }}"
                    style="color: #2563eb; text-decoration: none; word-break: break-all;"
                    >{{ .ConfirmationURL }}</a
                  >
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                align="center"
                style="background-color: #fafafa; padding: 24px 40px; border-top: 1px solid #f4f4f5;"
              >
                <p
                  style="color: #a1a1aa; font-size: 12px; line-height: 18px; margin: 0;"
                >
                  &copy; {{ .CurrentYear }} AgentNative Inc. All rights
                  reserved.<br />
                  123 AI Boulevard, Tech City, TC 90210
                </p>
                <div style="margin-top: 12px;">
                  <a
                    href="{{ .SiteURL }}/privacy"
                    style="color: #71717a; text-decoration: none; font-size: 12px; margin: 0 8px;"
                    >Privacy Policy</a
                  >
                  <span style="color: #d4d4d8;">&bull;</span>
                  <a
                    href="{{ .SiteURL }}/terms"
                    style="color: #71717a; text-decoration: none; font-size: 12px; margin: 0 8px;"
                    >Terms of Service</a
                  >
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

### 🔍 Troubleshooting

1.  **Rate Limit Exceeded Error:**
    - **Cause:** You are hitting Supabase's default limit before Custom SMTP is fully active or propagated.
    - **Fix:** Ensure you toggle "Enable Custom SMTP" to ON and save. Wait 5-10 minutes.

2.  **Emails Going to Spam:**
    - **Cause:** Missing DNS records (SPF/DKIM/DMARC) in your domain settings.
    - **Fix:** Log in to Postmark/Resend and strictly follow their "Domain Verification" instructions. You must add the TXT records they provide to your DNS (Cloudflare, GoDaddy, etc.).

3.  **Invalid Link / 401 Error:**
    - **Cause:** Email link was clicked but session exchange failed OR token expired.
    - **Fix:** Ensure your `{{ .ConfirmationURL }}` is correct and that your app handles the `code` exchange (which we fixed in `reset-password-form.tsx`).
