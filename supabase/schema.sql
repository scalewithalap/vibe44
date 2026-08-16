-- =============================================================================
-- CONSOLIDATED DATABASE SCHEMA
-- =============================================================================
-- Database Schema
-- Generated: 2026-04-04
-- 
-- This file contains the complete database schema for fresh deployments.
-- For incremental updates, use individual migration files in /supabase/migrations
-- =============================================================================

-- Configure search path to include extensions so operators like <=> for pgvector resolve without explicit qualification
ALTER DATABASE postgres SET search_path TO "$user", public, extensions;

-- =============================================================================
-- PROFILES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  tagline TEXT,
  
  -- Subscription
  subscription_tier TEXT DEFAULT 'free',
  subscription_id TEXT,
  customer_id TEXT,
  subscription_status TEXT,
  
  -- Role (user or admin)
  role TEXT DEFAULT 'user',
  
  -- Onboarding
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_step INTEGER DEFAULT 0,
  experience_level TEXT,
  goals JSONB,
  product_usage TEXT,
  
  -- Multi-tenant organization context
  active_org_id UUID,
  
  -- Usage-based billing
  credits_used INTEGER DEFAULT 0,
  last_credits_reset_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING ((select auth.uid()) = id)
WITH CHECK (
  -- SECURITY: Prevent role self-escalation (S3 audit fix)
  -- Users cannot change their own role via direct UPDATE
  role IS NOT DISTINCT FROM (SELECT p.role FROM profiles p WHERE p.id = (SELECT auth.uid()))
  -- SECURITY: Prevent billing field manipulation (S6 audit fix)
  -- Subscription and credit fields are managed by payment webhooks via service_role
  AND subscription_tier IS NOT DISTINCT FROM (SELECT p.subscription_tier FROM profiles p WHERE p.id = (SELECT auth.uid()))
  AND subscription_status IS NOT DISTINCT FROM (SELECT p.subscription_status FROM profiles p WHERE p.id = (SELECT auth.uid()))
  AND subscription_id IS NOT DISTINCT FROM (SELECT p.subscription_id FROM profiles p WHERE p.id = (SELECT auth.uid()))
  AND customer_id IS NOT DISTINCT FROM (SELECT p.customer_id FROM profiles p WHERE p.id = (SELECT auth.uid()))
  AND credits_used IS NOT DISTINCT FROM (SELECT p.credits_used FROM profiles p WHERE p.id = (SELECT auth.uid()))
  AND last_credits_reset_at IS NOT DISTINCT FROM (SELECT p.last_credits_reset_at FROM profiles p WHERE p.id = (SELECT auth.uid()))
);

CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
WITH CHECK ((select auth.uid()) = id);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Partial index for RLS admin check patterns (used in 15+ table policies)
-- Pattern: EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
CREATE INDEX IF NOT EXISTS idx_profiles_role_super_admin ON profiles(id) WHERE role = 'super-admin';

-- Email lookup for admin user management queries
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- Customer ID for payment webhook lookups (synced with Drizzle schema)
CREATE INDEX IF NOT EXISTS profiles_customer_id_idx ON profiles(customer_id);

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- SUBSCRIPTIONS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_subscription_id TEXT NOT NULL,
  provider_customer_id TEXT NOT NULL,
  status TEXT NOT NULL,
  price_id TEXT NOT NULL,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
ON subscriptions FOR SELECT
USING ((select auth.uid()) = user_id);

-- SECURITY: Service-role only INSERT/UPDATE for subscriptions (S4 audit fix)
-- Subscriptions are managed by payment webhooks via service_role client
CREATE POLICY "Service role can insert subscriptions"
ON subscriptions FOR INSERT
WITH CHECK ((SELECT auth.role()) = 'service_role');

CREATE POLICY "Service role can update subscriptions"
ON subscriptions FOR UPDATE
USING ((SELECT auth.role()) = 'service_role');

-- Indexes (synced with Drizzle schema)
CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS subscriptions_status_idx ON subscriptions(status);
CREATE INDEX IF NOT EXISTS subscriptions_provider_subscription_id_idx ON subscriptions(provider_subscription_id);
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_provider_subscription_unique
  ON subscriptions(provider, provider_subscription_id);

-- =============================================================================
-- INVOICES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'usd',
  status TEXT DEFAULT 'paid',
  provider_invoice_id TEXT,
  provider_customer_id TEXT,
  description TEXT,
  line_items TEXT,
  billing_name TEXT,
  billing_email TEXT,
  billing_address TEXT,
  invoice_date TIMESTAMPTZ DEFAULT now(),
  due_date TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own invoices"
ON invoices FOR SELECT
USING ((select auth.uid()) = user_id);

-- SECURITY: Service-role only INSERT for invoices (C1 audit fix)
-- Invoices are created by payment webhooks via service_role client
CREATE POLICY "Service role can insert invoices"
ON invoices FOR INSERT
WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Admin can delete invoices (H1 audit fix)
CREATE POLICY "Admin can delete invoices"
ON invoices FOR DELETE
USING (EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin'));

-- Composite index for user billing history (replaces single-column idx_invoices_user_id)
CREATE INDEX IF NOT EXISTS invoices_user_id_invoice_date_idx ON invoices(user_id, invoice_date DESC);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON invoices(status);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_invoices_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION public.update_invoices_updated_at();

-- =============================================================================
-- NOTIFICATION PREFERENCES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  marketing_emails BOOLEAN DEFAULT false,
  security_emails BOOLEAN DEFAULT true,
  product_updates BOOLEAN DEFAULT true,
  weekly_digest BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notification preferences"
ON notification_preferences FOR SELECT
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own notification preferences"
ON notification_preferences FOR UPDATE
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own notification preferences"
ON notification_preferences FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_notification_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_notification_preferences_updated_at();

-- =============================================================================
-- ACTIVITY LOGS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  description TEXT,
  metadata TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activity logs"
ON activity_logs FOR SELECT
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own activity logs"
ON activity_logs FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

-- Admin can delete activity logs (H1 audit fix)
CREATE POLICY "Admin can delete activity logs"
ON activity_logs FOR DELETE
USING (EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin'));

-- Composite index for user activity feed (replaces single-column indexes)
CREATE INDEX IF NOT EXISTS activity_logs_user_id_created_at_idx ON activity_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS activity_logs_action_idx ON activity_logs(action);

-- =============================================================================
-- AUTH EVENTS TABLE (Security Logging & Alerting)
-- =============================================================================
-- Dedicated security event table for authentication and authorization events.
-- Append-only by design: RLS prevents UPDATE and DELETE for all roles.

CREATE TABLE IF NOT EXISTS auth_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info',
  email TEXT,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  ip_address TEXT,
  user_agent TEXT,
  metadata TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE auth_events ENABLE ROW LEVEL SECURITY;

-- SECURITY: Admin-only read access to security events
CREATE POLICY "Admin can view auth events"
ON auth_events FOR SELECT
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
);

-- SECURITY: Service-role only INSERT (server-side logging only)
CREATE POLICY "Service role can insert auth events"
ON auth_events FOR INSERT
WITH CHECK ((SELECT auth.role()) = 'service_role');

-- SECURITY: No UPDATE or DELETE policies — append-only table (tamper protection)

CREATE INDEX IF NOT EXISTS auth_events_user_id_idx ON auth_events(user_id);
CREATE INDEX IF NOT EXISTS auth_events_event_type_created_at_idx ON auth_events(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS auth_events_ip_address_created_at_idx ON auth_events(ip_address, created_at DESC);
CREATE INDEX IF NOT EXISTS auth_events_email_event_type_idx ON auth_events(email, event_type);

-- =============================================================================
-- API KEYS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  scopes TEXT DEFAULT 'read',
  rate_limit INTEGER DEFAULT 1000,
  last_used_at TIMESTAMPTZ,
  usage_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own API keys"
ON api_keys FOR SELECT
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own API keys"
ON api_keys FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own API keys"
ON api_keys FOR UPDATE
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own API keys"
ON api_keys FOR DELETE
USING ((select auth.uid()) = user_id);

CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_prefix ON api_keys(key_prefix);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_api_keys_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER api_keys_updated_at
  BEFORE UPDATE ON api_keys
  FOR EACH ROW EXECUTE FUNCTION public.update_api_keys_updated_at();

-- =============================================================================
-- PROJECTS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own projects"
ON projects FOR SELECT
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can create own projects"
ON projects FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own projects"
ON projects FOR UPDATE
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own projects"
ON projects FOR DELETE
USING ((select auth.uid()) = user_id);

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION public.update_projects_updated_at();

-- =============================================================================
-- WAITLIST SUBSCRIBERS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS waitlist_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  source TEXT DEFAULT 'landing',
  status TEXT DEFAULT 'pending' NOT NULL,
  locale TEXT DEFAULT 'en' NOT NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE waitlist_subscribers ENABLE ROW LEVEL SECURITY;

-- SECURITY: Admin-only SELECT access to prevent PII exposure
-- Use get_waitlist_count() RPC function for public count displays
CREATE POLICY "Admin can view waitlist subscribers"
ON waitlist_subscribers FOR SELECT
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
);

-- Anyone can subscribe (with email validation)
CREATE POLICY "Anyone can subscribe to waitlist"
ON waitlist_subscribers FOR INSERT
WITH CHECK (
  email IS NOT NULL AND 
  email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
);

-- Admin-only UPDATE (approve/reject entries)
CREATE POLICY "Admin can update waitlist subscribers"
ON waitlist_subscribers FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
);

-- Admin-only DELETE
CREATE POLICY "Admin can delete waitlist subscribers"
ON waitlist_subscribers FOR DELETE
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
);

-- Index for admin panel status filtering
CREATE INDEX IF NOT EXISTS idx_waitlist_subscribers_status ON waitlist_subscribers(status);

-- Public RPC function for safe count access (no PII exposure)
CREATE OR REPLACE FUNCTION public.get_waitlist_count()
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COUNT(*)::INTEGER FROM public.waitlist_subscribers;
$$;

-- Function execution grants are hardened in the final section of this schema.

-- =============================================================================
-- CONTACT SUBMISSIONS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  browser TEXT,
  os TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a contact form (public INSERT)
-- SECURITY: Database-level input validation for defense-in-depth (S3 spam guard)
-- App-level rate limiting (3/hr per IP) in contact.ts provides primary spam protection
CREATE POLICY "Anyone can insert contact submissions"
  ON contact_submissions FOR INSERT
  WITH CHECK (
    length(name) BETWEEN 1 AND 200
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    AND length(subject) BETWEEN 1 AND 500
    AND length(message) BETWEEN 1 AND 5000
    AND (phone IS NULL OR length(phone) <= 30)
  );

-- Admin and service_role can read submissions
CREATE POLICY "Admin can read contact submissions"
  ON contact_submissions FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
    OR (SELECT auth.role()) = 'service_role'
  );

-- Admin and service_role can update submissions
CREATE POLICY "Admin can update contact submissions"
  ON contact_submissions FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
    OR (SELECT auth.role()) = 'service_role'
  );

-- Admin and service_role can delete submissions
CREATE POLICY "Admin can delete contact submissions"
  ON contact_submissions FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
    OR (SELECT auth.role()) = 'service_role'
  );

CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at
  ON contact_submissions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_status
  ON contact_submissions (status);

-- =============================================================================
-- AI CONVERSATIONS TABLE
-- =============================================================================
-- Tracks all user conversations with the AI support agent.
-- Admin can view these to monitor quality and assist users.

CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'escalated')),
  summary TEXT,
  message_count INTEGER DEFAULT 0,
  last_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

-- Consolidated SELECT policy (users see own OR admins see all)
CREATE POLICY "ai_conversations_select_policy"
  ON ai_conversations FOR SELECT
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
    )
  );

-- INSERT policy
CREATE POLICY "ai_conversations_insert_policy"
  ON ai_conversations FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

-- Consolidated UPDATE policy (users own OR admins all)
CREATE POLICY "ai_conversations_update_policy"
  ON ai_conversations FOR UPDATE
  USING (
    (select auth.uid()) = user_id
    OR EXISTS (
      SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
    )
  );

-- Composite indexes for conversation queries (replace single-column indexes)
CREATE INDEX IF NOT EXISTS ai_conversations_user_id_status_idx ON ai_conversations(user_id, status);
CREATE INDEX IF NOT EXISTS ai_conversations_user_id_created_at_idx ON ai_conversations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_last_message ON ai_conversations(last_message_at DESC);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_ai_conversations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER ai_conversations_updated_at
  BEFORE UPDATE ON ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_ai_conversations_updated_at();

-- =============================================================================
-- AI MESSAGES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  metadata TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;

-- Consolidated SELECT policy (users in own conversations OR admins)
CREATE POLICY "ai_messages_select_policy"
  ON ai_messages FOR SELECT
  USING (
    conversation_id IN (
      SELECT id FROM ai_conversations WHERE user_id = (select auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
    )
  );

-- INSERT policy
CREATE POLICY "ai_messages_insert_policy"
  ON ai_messages FOR INSERT
  WITH CHECK (
    conversation_id IN (
      SELECT id FROM ai_conversations WHERE user_id = (select auth.uid())
    )
  );

CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation_id ON ai_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_created_at ON ai_messages(created_at);

-- Enable Realtime for admin panel live updates
ALTER PUBLICATION supabase_realtime ADD TABLE ai_conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE ai_messages;

-- Set REPLICA IDENTITY FULL for Realtime DELETE events to include old row data
ALTER TABLE ai_conversations REPLICA IDENTITY FULL;
ALTER TABLE ai_messages REPLICA IDENTITY FULL;


-- =============================================================================
-- GENERATED LEGAL DOCS TABLE
-- =============================================================================
-- Stores AI-generated legal documents (Privacy Policy, Terms of Service, etc.)

CREATE TABLE IF NOT EXISTS generated_legal_docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('privacy_policy', 'terms_of_service', 'cookie_policy', 'refund_policy')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  version INTEGER DEFAULT 1,
  is_published BOOLEAN DEFAULT false,
  metadata JSONB,
  locale TEXT DEFAULT 'en',
  generated_at TIMESTAMPTZ DEFAULT now(),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT generated_legal_docs_type_locale_version_unique UNIQUE (type, locale, version)
);

ALTER TABLE generated_legal_docs ENABLE ROW LEVEL SECURITY;

-- Consolidated SELECT policy (public read for published, admins read all)
-- Uses (select auth.uid()) for optimal RLS performance
CREATE POLICY "generated_legal_docs_select_policy"
ON generated_legal_docs FOR SELECT
USING (
  is_published = true
  OR EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
);

-- Admin-only INSERT
CREATE POLICY "generated_legal_docs_insert_policy"
ON generated_legal_docs FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
);

-- Admin-only UPDATE
CREATE POLICY "generated_legal_docs_update_policy"
ON generated_legal_docs FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
);

-- Admin-only DELETE
CREATE POLICY "generated_legal_docs_delete_policy"
ON generated_legal_docs FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
);

CREATE INDEX IF NOT EXISTS idx_generated_legal_docs_type ON generated_legal_docs(type);
CREATE INDEX IF NOT EXISTS idx_generated_legal_docs_is_published ON generated_legal_docs(is_published);
CREATE INDEX IF NOT EXISTS idx_generated_legal_docs_type_locale_published ON generated_legal_docs(type, locale, is_published);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_generated_legal_docs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER generated_legal_docs_updated_at
  BEFORE UPDATE ON generated_legal_docs
  FOR EACH ROW EXECUTE FUNCTION public.update_generated_legal_docs_updated_at();

-- =============================================================================
-- SUPPORT TICKETS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ai_conversation_id UUID REFERENCES ai_conversations(id) ON DELETE SET NULL,
  
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting', 'resolved', 'closed')),
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'billing', 'technical', 'feature_request', 'bug')),
  
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  
  resolved_at TIMESTAMPTZ,
  attachments JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

-- Users can view their own tickets, admins can view all
CREATE POLICY "support_tickets_select_user"
ON support_tickets FOR SELECT
USING (
  (select auth.uid()) = user_id
  OR EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
);

-- Users can create their own tickets
CREATE POLICY "support_tickets_insert_user"
ON support_tickets FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

-- Admins can update any ticket, users can only update their own open tickets
CREATE POLICY "support_tickets_update_policy"
ON support_tickets FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
  OR ((select auth.uid()) = user_id AND status = 'open')
);

-- Composite indexes for ticket queries (replace single-column indexes)
CREATE INDEX IF NOT EXISTS support_tickets_user_id_status_idx ON support_tickets(user_id, status);
CREATE INDEX IF NOT EXISTS support_tickets_status_created_at_idx ON support_tickets(status, created_at DESC);
CREATE INDEX IF NOT EXISTS support_tickets_assigned_to_idx ON support_tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_support_tickets_ai_conversation_id ON support_tickets(ai_conversation_id);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_support_tickets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER support_tickets_updated_at
  BEFORE UPDATE ON support_tickets
  FOR EACH ROW EXECUTE FUNCTION public.update_support_tickets_updated_at();

-- =============================================================================
-- TICKET REPLIES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS ticket_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id TEXT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  content TEXT NOT NULL,
  is_internal BOOLEAN DEFAULT false,
  attachments JSONB DEFAULT '[]'::jsonb,
  
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE ticket_replies ENABLE ROW LEVEL SECURITY;

-- Users can view replies on their tickets, admins can view all
-- Internal replies only visible to admins
CREATE POLICY "ticket_replies_select_policy"
ON ticket_replies FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
  OR (
    is_internal = false AND EXISTS (
      SELECT 1 FROM support_tickets st 
      WHERE st.id = ticket_id AND st.user_id = (select auth.uid())
    )
  )
);

-- Users can add replies to their own tickets, admins can add to any
CREATE POLICY "ticket_replies_insert_policy"
ON ticket_replies FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin'
  )
  OR (
    is_internal = false AND EXISTS (
      SELECT 1 FROM support_tickets st 
      WHERE st.id = ticket_id AND st.user_id = (select auth.uid())
    )
  )
);

CREATE INDEX IF NOT EXISTS idx_ticket_replies_ticket_id ON ticket_replies(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_replies_user_id ON ticket_replies(user_id);

-- =============================================================================
-- GENERIC UPDATED_AT FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- =============================================================================
-- AFFILIATE SYSTEM TABLES
-- =============================================================================
-- Supports referral marketing with click tracking, conversions, and payouts.

-- Affiliates table
CREATE TABLE IF NOT EXISTS affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'pending',
  commission_rate INTEGER DEFAULT 20,
  total_clicks INTEGER DEFAULT 0,
  total_conversions INTEGER DEFAULT 0,
  total_earnings INTEGER DEFAULT 0,
  pending_earnings INTEGER DEFAULT 0,
  application_note TEXT,
  rejection_reason TEXT,
  payout_method TEXT CHECK (payout_method IN ('wise', 'paypal', 'payoneer')),
  payout_email TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Referrals table (tracks clicks and conversions)
CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  referred_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  ip_address TEXT,
  user_agent TEXT,
  landing_page TEXT,
  status TEXT DEFAULT 'clicked',
  commission_amount INTEGER,
  clicked_at TIMESTAMPTZ DEFAULT now(),
  signed_up_at TIMESTAMPTZ,
  converted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
);

-- Affiliate payouts table
CREATE TABLE IF NOT EXISTS affiliate_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  payment_method TEXT,
  payment_details TEXT,
  processed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  transaction_id TEXT,
  notes TEXT,
  requested_at TIMESTAMPTZ DEFAULT now(),
  processed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_payouts ENABLE ROW LEVEL SECURITY;

-- Affiliates RLS (combined policies for performance)
CREATE POLICY "affiliates_select_policy"
  ON affiliates FOR SELECT
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "affiliates_insert_policy"
  ON affiliates FOR INSERT
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "affiliates_update_policy"
  ON affiliates FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Referrals RLS
CREATE POLICY "referrals_select_policy"
  ON referrals FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM affiliates WHERE id = referrals.affiliate_id AND user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- SECURITY: Restrict referral creation to service_role only (S5 audit fix)
-- Referrals are created server-side during click tracking, not by end users
CREATE POLICY "referrals_insert_policy"
  ON referrals FOR INSERT
  WITH CHECK (
    (SELECT (SELECT auth.role()) = 'service_role')
  );

CREATE POLICY "referrals_update_policy"
  ON referrals FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Affiliate payouts RLS
CREATE POLICY "affiliate_payouts_select_policy"
  ON affiliate_payouts FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM affiliates WHERE id = affiliate_payouts.affiliate_id AND user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "affiliate_payouts_insert_policy"
  ON affiliate_payouts FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM affiliates WHERE id = affiliate_payouts.affiliate_id AND user_id = (SELECT auth.uid()))
  );

CREATE POLICY "affiliate_payouts_update_policy"
  ON affiliate_payouts FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Indexes (composite for common query patterns, single for low-cardinality filters)
CREATE INDEX IF NOT EXISTS idx_affiliates_status ON affiliates(status);
CREATE INDEX IF NOT EXISTS referrals_affiliate_id_status_idx ON referrals(affiliate_id, status);
CREATE INDEX IF NOT EXISTS referrals_affiliate_id_clicked_at_idx ON referrals(affiliate_id, clicked_at DESC);
CREATE INDEX IF NOT EXISTS idx_referrals_referred_user_id ON referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_payouts_affiliate_id ON affiliate_payouts(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_payouts_status ON affiliate_payouts(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_payouts_processed_by ON affiliate_payouts(processed_by);

-- AUDIT FIX S7: Missing updated_at triggers for affiliate tables
CREATE TRIGGER affiliates_updated_at
  BEFORE UPDATE ON affiliates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================================================
-- PURCHASES TABLE (ONE-TIME PAYMENTS)
-- =============================================================================
-- Tracks one-time payments (lifetime deals, credits, add-ons).

CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,  -- Nullable for guest checkout (S23)
  provider TEXT NOT NULL,
  provider_payment_id TEXT NOT NULL,
  provider_customer_id TEXT NOT NULL,
  tier_granted TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  product_name TEXT,
  status TEXT NOT NULL DEFAULT 'completed',

  -- Digital product delivery
  product_id TEXT,                    -- References config-driven product catalog key
  download_token TEXT,                -- UUID for secure download URL generation
  download_expires_at TIMESTAMPTZ,    -- When the download token expires

  referral_id UUID REFERENCES referrals(id) ON DELETE SET NULL,
  -- Guest checkout: buyer email for linking purchases to registered users (S24)
  buyer_email TEXT,

  purchased_at TIMESTAMPTZ DEFAULT now(),
  refunded_at TIMESTAMPTZ
);

ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own purchases"
  ON purchases FOR SELECT
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Service role can insert purchases"
  ON purchases FOR INSERT
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- SECURITY: Service-role only UPDATE for purchases (refund webhook sets status/refunded_at)
CREATE POLICY "Service role can update purchases"
  ON purchases FOR UPDATE
  USING ((SELECT auth.role()) = 'service_role');

CREATE INDEX IF NOT EXISTS purchases_user_id_idx ON purchases(user_id);
CREATE INDEX IF NOT EXISTS purchases_provider_payment_id_idx ON purchases(provider_payment_id);
CREATE UNIQUE INDEX IF NOT EXISTS purchases_provider_payment_unique
  ON purchases(provider, provider_payment_id);
CREATE INDEX IF NOT EXISTS purchases_referral_id_idx ON purchases(referral_id);
CREATE INDEX IF NOT EXISTS purchases_status_idx ON purchases(status);
CREATE INDEX IF NOT EXISTS purchases_buyer_email_idx ON purchases(buyer_email)
  WHERE buyer_email IS NOT NULL;

-- Digital product indexes (partial — only non-null rows)
CREATE INDEX IF NOT EXISTS idx_purchases_download_token ON purchases(download_token)
WHERE download_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_purchases_product_id ON purchases(product_id)
WHERE product_id IS NOT NULL;

-- =============================================================================
-- ORGANIZATION SYSTEM TABLES
-- =============================================================================
-- Multi-tenant team management with RBAC.

-- Add active_org_id to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS active_org_id UUID;

-- Organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subscription_tier TEXT DEFAULT 'free',
  max_members INTEGER DEFAULT 1,
  seat_count INTEGER DEFAULT 1,
  seat_price_id TEXT,
  settings JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Org members table (junction)
CREATE TABLE IF NOT EXISTS org_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT now(),
  invited_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  UNIQUE(org_id, user_id)
);

-- Org invitations table
CREATE TABLE IF NOT EXISTS org_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add FK for profiles.active_org_id
ALTER TABLE profiles 
ADD CONSTRAINT fk_profiles_active_org 
FOREIGN KEY (active_org_id) 
REFERENCES organizations(id) 
ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_invitations ENABLE ROW LEVEL SECURITY;

-- Organizations RLS
CREATE POLICY "organizations_select_policy"
  ON organizations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM org_members WHERE org_members.org_id = organizations.id AND org_members.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "organizations_insert_policy"
  ON organizations FOR INSERT
  WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY "organizations_update_policy"
  ON organizations FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM org_members WHERE org_members.org_id = organizations.id AND org_members.user_id = (SELECT auth.uid()) AND org_members.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "organizations_delete_policy"
  ON organizations FOR DELETE
  USING (
    owner_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Org members RLS
CREATE POLICY "org_members_select_policy"
  ON org_members FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM org_members AS om WHERE om.org_id = org_members.org_id AND om.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "org_members_insert_policy"
  ON org_members FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM org_members AS om WHERE om.org_id = org_members.org_id AND om.user_id = (SELECT auth.uid()) AND om.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
    OR (SELECT (SELECT auth.role()) = 'service_role')
  );

CREATE POLICY "org_members_update_policy"
  ON org_members FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM org_members AS om WHERE om.org_id = org_members.org_id AND om.user_id = (SELECT auth.uid()) AND om.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "org_members_delete_policy"
  ON org_members FOR DELETE
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM org_members AS om WHERE om.org_id = org_members.org_id AND om.user_id = (SELECT auth.uid()) AND om.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Org invitations RLS
CREATE POLICY "org_invitations_select_policy"
  ON org_invitations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM org_members WHERE org_members.org_id = org_invitations.org_id AND org_members.user_id = (SELECT auth.uid()) AND org_members.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "org_invitations_insert_policy"
  ON org_invitations FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM org_members WHERE org_members.org_id = org_invitations.org_id AND org_members.user_id = (SELECT auth.uid()) AND org_members.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

CREATE POLICY "org_invitations_update_policy"
  ON org_invitations FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM org_members WHERE org_members.org_id = org_invitations.org_id AND org_members.user_id = (SELECT auth.uid()) AND org_members.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
    OR (SELECT (SELECT auth.role()) = 'service_role')
  );

CREATE POLICY "org_invitations_delete_policy"
  ON org_invitations FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM org_members WHERE org_members.org_id = org_invitations.org_id AND org_members.user_id = (SELECT auth.uid()) AND org_members.role = 'admin')
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Organization indexes (composite for common query patterns)
CREATE INDEX IF NOT EXISTS idx_organizations_owner_id ON organizations(owner_id);
CREATE INDEX IF NOT EXISTS idx_organizations_slug ON organizations(slug);
CREATE INDEX IF NOT EXISTS org_members_org_id_user_id_idx ON org_members(org_id, user_id);
CREATE INDEX IF NOT EXISTS org_members_user_id_idx ON org_members(user_id);
CREATE INDEX IF NOT EXISTS org_members_org_id_role_idx ON org_members(org_id, role);
CREATE INDEX IF NOT EXISTS idx_org_members_invited_by ON org_members(invited_by);
CREATE INDEX IF NOT EXISTS org_invitations_org_id_status_idx ON org_invitations(org_id, status);
CREATE INDEX IF NOT EXISTS idx_org_invitations_token ON org_invitations(token);
CREATE INDEX IF NOT EXISTS org_invitations_email_idx ON org_invitations(email);
CREATE INDEX IF NOT EXISTS idx_org_invitations_invited_by ON org_invitations(invited_by);
CREATE INDEX IF NOT EXISTS idx_profiles_active_org_id ON profiles(active_org_id);

-- AUDIT FIX S7: Missing updated_at triggers for organization tables
CREATE TRIGGER organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================================================
-- API USAGE LOGS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS api_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  api_key_id UUID REFERENCES api_keys(id) ON DELETE SET NULL,
  
  -- Request details
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  status_code INTEGER,
  response_time_ms INTEGER,
  
  -- Size metrics
  request_size INTEGER,
  response_size INTEGER,
  
  -- Context
  ip_address TEXT,
  user_agent TEXT,
  error_message TEXT,
  
  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE api_usage_logs ENABLE ROW LEVEL SECURITY;

-- Users can view their own logs, admins can view all
CREATE POLICY "api_usage_logs_select_policy"
  ON api_usage_logs FOR SELECT
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Service role can insert
CREATE POLICY "api_usage_logs_service_insert"
  ON api_usage_logs FOR INSERT
  WITH CHECK ((SELECT (SELECT auth.role()) = 'service_role'));

-- Composite indexes for analytics queries (replace single-column indexes)
CREATE INDEX IF NOT EXISTS api_usage_logs_user_id_created_at_idx ON api_usage_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS api_usage_logs_endpoint_created_at_idx ON api_usage_logs(endpoint, created_at DESC);
CREATE INDEX IF NOT EXISTS api_usage_logs_api_key_id_idx ON api_usage_logs(api_key_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_logs_status_code ON api_usage_logs(status_code);

-- =============================================================================
-- WEBHOOK LOGS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Provider info
  provider TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_id TEXT,
  
  -- Payload (stored for retry)
  payload TEXT,
  headers TEXT,
  
  -- Status tracking
  status TEXT NOT NULL DEFAULT 'pending',
  http_status INTEGER,
  error_message TEXT,
  
  -- Retry tracking
  attempts INTEGER DEFAULT 1,
  max_attempts INTEGER DEFAULT 3,
  last_attempt_at TIMESTAMPTZ DEFAULT now(),
  next_retry_at TIMESTAMPTZ,
  
  -- Processing metadata
  processing_time_ms INTEGER,
  metadata JSONB,
  
  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view webhook logs
CREATE POLICY "webhook_logs_admin_select"
  ON webhook_logs FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Admins and service role can update (for retry)
CREATE POLICY "webhook_logs_update_policy"
  ON webhook_logs FOR UPDATE
  USING (
    (SELECT auth.role()) = 'service_role'
    OR EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin')
  );

-- Service role can insert
CREATE POLICY "webhook_logs_service_insert"
  ON webhook_logs FOR INSERT
  WITH CHECK ((SELECT (SELECT auth.role()) = 'service_role'));

-- Composite indexes for monitoring and retry queries (replace single-column indexes)
CREATE INDEX IF NOT EXISTS webhook_logs_status_created_at_idx ON webhook_logs(status, created_at DESC);
CREATE INDEX IF NOT EXISTS webhook_logs_provider_status_idx ON webhook_logs(provider, status);
CREATE INDEX IF NOT EXISTS webhook_logs_event_id_idx ON webhook_logs(event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_event_type ON webhook_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_next_retry_at ON webhook_logs(next_retry_at);

-- Idempotency: prevents concurrent duplicate webhook processing at DB level.
-- Partial index: only applies where event_id IS NOT NULL.
CREATE UNIQUE INDEX IF NOT EXISTS webhook_logs_provider_event_id_unique
  ON webhook_logs (provider, event_id)
  WHERE event_id IS NOT NULL;

-- =============================================================================
-- TIER CREDITS LOOKUP TABLE
-- =============================================================================
-- Database-side mirror of PRICING_TIERS[*].credits from lib/config/pricing.ts.
-- Used by deduct_credits RPC to avoid hardcoding tier names/limits.
-- Managed by application migrations — NOT by end users.
-- SYNC: Rows must match PRICING_TIERS[*].credits in lib/config/pricing.ts

CREATE TABLE IF NOT EXISTS tier_credits (
  tier_id TEXT PRIMARY KEY,
  credits_limit INTEGER NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Seed with current tier configuration.
-- ┌──────────────────────────────────────────────────────────────────────┐
-- │ SYNC: These values MUST match lib/config/pricing.ts                │
-- │                                                                    │
-- │   tier_id    ← TIER_IDS constant   ← PRICING_TIERS[id].credits    │
-- │   'free'     ← TIER_IDS.TIER_ONE      ← PRICING_TIERS.free.credits   │
-- │   'starter'  ← TIER_IDS.TIER_TWO      ← PRICING_TIERS.starter.credits│
-- │   'pro'      ← TIER_IDS.TIER_THREE      ← PRICING_TIERS.pro.credits    │
-- │                                                                    │
-- │ If you rename a tier or change credits, update BOTH files.         │
-- └──────────────────────────────────────────────────────────────────────┘
INSERT INTO tier_credits (tier_id, credits_limit) VALUES
  ('free', 100),       -- TIER_IDS.TIER_ONE
  ('starter', 1000),   -- TIER_IDS.TIER_TWO
  ('pro', 10000)       -- TIER_IDS.TIER_THREE
ON CONFLICT (tier_id) DO UPDATE SET
  credits_limit = EXCLUDED.credits_limit,
  updated_at = now();

ALTER TABLE tier_credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read tier_credits"
  ON tier_credits FOR SELECT
  USING (true);

-- =============================================================================
-- ATOMIC CREDIT DEDUCTION FUNCTION
-- =============================================================================
-- RPC function for atomic credit deduction with row-level locking.
-- Uses pessimistic locking (FOR UPDATE) to prevent race conditions.
-- Reads credit limits from tier_credits table (no hardcoded tier names).
-- 
-- USAGE (from TypeScript):
--   const { data, error } = await supabase.rpc('deduct_credits', {
--     p_user_id: userId,
--     p_amount: 1,
--     p_action: 'api_call'
--   });

CREATE OR REPLACE FUNCTION public.deduct_credits(
  p_user_id UUID,
  p_amount INTEGER DEFAULT 1,
  p_action TEXT DEFAULT 'api_call'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_current_tier TEXT;
  v_credits_used INTEGER;
  v_credits_limit INTEGER;
  v_remaining INTEGER;
  v_new_credits_used INTEGER;
BEGIN
  -- SECURITY: Reject non-positive amounts to prevent credit inflation via negative values
  IF p_amount <= 0 THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'INVALID_AMOUNT',
      'message', 'Deduction amount must be a positive integer'
    );
  END IF;

  -- SECURITY: Prevent IDOR — caller can only deduct their own credits
  -- Allow service_role to deduct on behalf of users
  IF p_user_id != (SELECT auth.uid()) AND (SELECT auth.role()) != 'service_role' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'UNAUTHORIZED',
      'message', 'You can only deduct credits from your own account'
    );
  END IF;

  -- Acquire exclusive lock on the user's profile row
  -- SYNC: 'free' fallback must match TIER_IDS.TIER_ONE in lib/config/pricing.ts
  -- (profiles.subscription_tier DEFAULT is also 'free', so NULL should never occur)
  SELECT
    COALESCE(subscription_tier, 'free'),
    COALESCE(credits_used, 0)
  INTO v_current_tier, v_credits_used
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'USER_NOT_FOUND',
      'message', 'User profile not found'
    );
  END IF;

  -- Dynamic tier-to-credits lookup from tier_credits table.
  -- Falls back to 100 (free tier default) if tier not found.
  SELECT COALESCE(tc.credits_limit, 100)
  INTO v_credits_limit
  FROM (SELECT v_current_tier AS tid) AS q
  LEFT JOIN public.tier_credits tc ON tc.tier_id = q.tid;

  -- Handle NULL case (tier not in table at all)
  IF v_credits_limit IS NULL THEN
    v_credits_limit := 100;
  END IF;

  -- Handle unlimited credits sentinel (-1).
  -- If the tier has unlimited credits, auto-succeed without modifying balance.
  IF v_credits_limit = -1 THEN
    RETURN jsonb_build_object(
      'success', true,
      'credits_used', v_credits_used,
      'credits_remaining', -1,
      'credits_limit', -1,
      'tier', v_current_tier,
      'amount_deducted', p_amount
    );
  END IF;

  v_remaining := v_credits_limit - v_credits_used;

  IF v_remaining < p_amount THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'INSUFFICIENT_CREDITS',
      'message', format('Insufficient credits. Required: %s, Available: %s', p_amount, v_remaining),
      'required', p_amount,
      'available', v_remaining,
      'tier', v_current_tier
    );
  END IF;

  -- Atomically deduct credits
  v_new_credits_used := v_credits_used + p_amount;

  UPDATE public.profiles
  SET
    credits_used = v_new_credits_used,
    updated_at = NOW()
  WHERE id = p_user_id;

  -- Insert activity log (optional - silently fails if table missing)
  BEGIN
    INSERT INTO public.activity_logs (user_id, action, metadata, created_at)
    VALUES (
      p_user_id,
      'credit_deduction',
      jsonb_build_object(
        'amount', p_amount,
        'action', p_action,
        'tier', v_current_tier,
        'credits_before', v_credits_used,
        'credits_after', v_new_credits_used
      ),
      NOW()
    );
  EXCEPTION WHEN undefined_table THEN
    NULL;
  END;

  RETURN jsonb_build_object(
    'success', true,
    'credits_used', v_new_credits_used,
    'credits_remaining', v_credits_limit - v_new_credits_used,
    'credits_limit', v_credits_limit,
    'tier', v_current_tier,
    'amount_deducted', p_amount
  );
END;
$$;

-- Function execution grants are hardened in the final section of this schema.

COMMENT ON FUNCTION public.deduct_credits IS
  'Atomically deducts AI credits with row-level locking. Reads limits from tier_credits table. Returns JSON with success/failure, remaining balance, and tier info.';


-- =============================================================================
-- KNOWLEDGE BASE TABLE (RAG)
-- =============================================================================
-- Added 2026-02-05: Vector storage for Retrieval-Augmented Generation.
-- Stores documents with embeddings for semantic search.

-- Enable pgvector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- Knowledge base table for storing documents with embeddings
CREATE TABLE IF NOT EXISTS public.knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding extensions.vector(3072), -- Gemini embedding-2 (3072 dimensions)
  category TEXT DEFAULT 'general',
  metadata JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  embedding_status TEXT DEFAULT 'pending' CHECK (embedding_status IN ('pending', 'ready', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Index for vector similarity search
CREATE INDEX IF NOT EXISTS knowledge_base_embedding_idx 
ON public.knowledge_base 
USING hnsw ((embedding::extensions.halfvec(3072)) extensions.halfvec_cosine_ops);

-- Index for category filtering
CREATE INDEX IF NOT EXISTS knowledge_base_category_idx 
ON public.knowledge_base(category) 
WHERE is_active = true;

-- FK index for created_by (covers unindexed FK performance warning)
CREATE INDEX IF NOT EXISTS idx_knowledge_base_created_by ON public.knowledge_base(created_by);

-- Full text search index
CREATE INDEX IF NOT EXISTS knowledge_base_content_search_idx 
ON public.knowledge_base 
USING GIN (to_tsvector('english', content));

ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;

-- Admin-only INSERT
CREATE POLICY "Admins can insert knowledge"
ON public.knowledge_base
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = (SELECT auth.uid())
    AND profiles.role = 'super-admin'
  )
);

-- Admin-only UPDATE
CREATE POLICY "Admins can update knowledge"
ON public.knowledge_base
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = (SELECT auth.uid())
    AND profiles.role = 'super-admin'
  )
);

-- Admin-only DELETE
CREATE POLICY "Admins can delete knowledge"
ON public.knowledge_base
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = (SELECT auth.uid())
    AND profiles.role = 'super-admin'
  )
);

-- All authenticated users can read active documents
-- SECURITY: Restrict to authenticated users only (H3 audit fix)
CREATE POLICY "Authenticated users can read active knowledge"
ON public.knowledge_base
FOR SELECT
USING (is_active = true AND (SELECT auth.uid()) IS NOT NULL);

-- Semantic search function
CREATE OR REPLACE FUNCTION public.search_knowledge_base(
  query_embedding extensions.vector(3072),
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  category TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- SECURITY: Clamp match_count to prevent excessive result sets (L5 audit fix)
  match_count := LEAST(match_count, 50);

  RETURN QUERY
  SELECT
    kb.id,
    kb.title,
    kb.content,
    kb.category,
    1 - (kb.embedding <=> query_embedding) AS similarity
  FROM public.knowledge_base kb
  WHERE kb.is_active = true
    AND kb.embedding IS NOT NULL
    AND 1 - (kb.embedding <=> query_embedding) > match_threshold
  ORDER BY kb.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Function execution grants are hardened in the final section of this schema.

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_knowledge_base_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER knowledge_base_updated_at
  BEFORE UPDATE ON public.knowledge_base
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_knowledge_base_updated_at();

-- Enable Realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.knowledge_base;

-- =============================================================================
-- PASSKEYS TABLE (WebAuthn)
-- =============================================================================
-- Stores registered passkeys for passwordless login via WebAuthn standard.
-- Uses @simplewebauthn/server for ceremony handling.

CREATE TABLE IF NOT EXISTS passkeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- WebAuthn credential data
  credential_id TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  counter INTEGER NOT NULL DEFAULT 0,

  -- Device metadata
  device_type TEXT NOT NULL, -- 'singleDevice' | 'multiDevice'
  backed_up BOOLEAN NOT NULL DEFAULT false,
  transports JSONB, -- Array of AuthenticatorTransport strings

  -- User-facing
  friendly_name TEXT,

  -- Timestamps
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE passkeys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own passkeys"
ON passkeys FOR SELECT
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own passkeys"
ON passkeys FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own passkeys"
ON passkeys FOR UPDATE
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own passkeys"
ON passkeys FOR DELETE
USING ((select auth.uid()) = user_id);

CREATE INDEX IF NOT EXISTS idx_passkeys_user_id ON passkeys(user_id);
CREATE INDEX IF NOT EXISTS idx_passkeys_credential_id ON passkeys(credential_id);

-- =============================================================================
-- BLOG CATEGORIES TABLE
-- =============================================================================
-- Managed by super-admins. Each post can belong to one category.

CREATE TABLE IF NOT EXISTS blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT '📄',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;

-- Admin CRUD operations (split from FOR ALL to avoid multiple permissive SELECT policies)
CREATE POLICY "Admins can insert blog categories"
ON blog_categories FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

CREATE POLICY "Admins can update blog categories"
ON blog_categories FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

CREATE POLICY "Admins can delete blog categories"
ON blog_categories FOR DELETE
USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

-- Consolidated SELECT: any authenticated user can view categories (covers admins too)
CREATE POLICY "blog_categories_select_policy"
ON blog_categories FOR SELECT
USING ((select auth.uid()) IS NOT NULL);

-- =============================================================================
-- BLOG POSTS TABLE (CMS)
-- =============================================================================
-- Dynamic blog with database storage. Posts belong to categories and authors.

CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Content
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,

  -- i18n
  locale VARCHAR(5) NOT NULL DEFAULT 'en',

  -- Metadata
  cover_image TEXT,
  author_id UUID REFERENCES profiles(id),
  category_id UUID REFERENCES blog_categories(id) ON DELETE SET NULL,

  -- Publishing
  published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,

  -- SEO
  meta_title TEXT,
  meta_description TEXT,

  -- Stats
  view_count INTEGER DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_slug_locale ON posts(slug, locale);

-- FK indexes for posts (covers unindexed FK performance warning)
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category_id ON posts(category_id);

-- Consolidated SELECT: published posts = public, admins = all (single policy avoids performance warning)
CREATE POLICY "posts_select_policy"
ON posts FOR SELECT
USING (
  published = true
  OR EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

-- Authors can manage own posts (with admin override)
CREATE POLICY "Authors can insert own posts"
ON posts FOR INSERT
WITH CHECK (
  (select auth.uid()) = author_id
  OR EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

CREATE POLICY "Authors can update own posts"
ON posts FOR UPDATE
USING (
  (select auth.uid()) = author_id
  OR EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

CREATE POLICY "Authors can delete own posts"
ON posts FOR DELETE
USING (
  (select auth.uid()) = author_id
  OR EXISTS (SELECT 1 FROM profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

-- =============================================================================
-- WEBAUTHN CHALLENGES TABLE (Ephemeral)
-- =============================================================================
-- Stores temporary challenges for WebAuthn registration/authentication ceremonies.
-- Challenges have a 5-minute TTL and should be cleaned up periodically.

-- =============================================================================
-- USER LEGAL CONSENTS TABLE
-- =============================================================================
-- Tracks user acceptance of legal documents for compliance (GDPR, etc.)
-- Append-only by design — consent records are immutable for compliance.

CREATE TABLE IF NOT EXISTS user_legal_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  document_version INTEGER NOT NULL DEFAULT 1,
  consented_at TIMESTAMPTZ DEFAULT now(),
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, document_type, document_version)
);

ALTER TABLE user_legal_consents ENABLE ROW LEVEL SECURITY;

-- Consolidated SELECT policy: users see own OR admin sees all (performance fix)
CREATE POLICY "Users can view own consents or admin can view all"
ON user_legal_consents FOR SELECT
USING (
  (SELECT auth.uid()) = user_id
  OR EXISTS (
    SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND role = 'super-admin'
  )
);

-- Users can record their own consent
CREATE POLICY "Users can insert own consents"
ON user_legal_consents FOR INSERT
WITH CHECK ((select auth.uid()) = user_id);

-- No UPDATE or DELETE policies — consent records are immutable (compliance requirement)

CREATE INDEX IF NOT EXISTS idx_user_legal_consents_user_id ON user_legal_consents(user_id);

-- NOTE: deduct_credits function is defined above (lines ~1444-1557) with full
-- IDOR protection, negative-amount guard, and audit logging.

-- =============================================================================
-- WEBAUTHN PASSKEYS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS webauthn_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Challenge data
  challenge TEXT NOT NULL,
  user_id UUID, -- NULL for authentication, set for registration
  type TEXT NOT NULL, -- 'registration' | 'authentication'

  -- Expiry
  expires_at TIMESTAMPTZ NOT NULL,

  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE webauthn_challenges ENABLE ROW LEVEL SECURITY;

-- Service role only — challenges are managed entirely server-side
CREATE POLICY "Service role can manage webauthn challenges"
ON webauthn_challenges FOR ALL
USING ((SELECT auth.role()) = 'service_role')
WITH CHECK ((SELECT auth.role()) = 'service_role');

CREATE INDEX IF NOT EXISTS idx_webauthn_challenges_expires_at ON webauthn_challenges(expires_at);

-- Cleanup function for expired challenges (can be called via cron or pg_cron)
CREATE OR REPLACE FUNCTION public.cleanup_expired_webauthn_challenges()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  DELETE FROM public.webauthn_challenges WHERE expires_at < now();
$$;

-- =============================================================================
-- NEWSLETTER SUBSCRIBERS TABLE
-- =============================================================================
-- Pure newsletter signups, independent of the waitlist system.

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  source TEXT DEFAULT 'website',
  status TEXT NOT NULL DEFAULT 'active',
  unsubscribed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Admins can view all subscribers via dashboard
CREATE POLICY "Admins can view newsletter subscribers" 
ON public.newsletter_subscribers
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = (select auth.uid()) 
    AND role = 'super-admin'
  )
);

-- Public inserts are handled via server actions with service_role client (bypass RLS)
-- No user-facing INSERT policy needed for security.

CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers(email);
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_created_at ON newsletter_subscribers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_status ON newsletter_subscribers(status);

-- =============================================================================
-- STORAGE SETUP & POLICIES
-- =============================================================================
-- Configures storage buckets and RLS policies for file attachments.

-- Create buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('support-attachments', 'support-attachments', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('digital-products', 'digital-products', false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to view buckets (required for private buckets)
CREATE POLICY "view_buckets" ON storage.buckets
FOR SELECT TO authenticated USING (true);

-- SELECT: Owners and admins
CREATE POLICY "support_attachments_select"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'support-attachments'
  AND (
    (select auth.uid()) = owner
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = (select auth.uid()) 
      AND profiles.role = 'super-admin'
    )
  )
);

-- INSERT: Owners
CREATE POLICY "support_attachments_insert"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'support-attachments'
  AND (select auth.uid()) = owner
);

-- UPDATE: Owners and admins
CREATE POLICY "support_attachments_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'support-attachments'
  AND (
    (select auth.uid()) = owner
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = (select auth.uid()) 
      AND profiles.role = 'super-admin'
    )
  )
);

-- DELETE: Owners and admins
CREATE POLICY "support_attachments_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'support-attachments'
  AND (
    (select auth.uid()) = owner
    OR EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = (select auth.uid()) 
      AND profiles.role = 'super-admin'
    )
  )
);

-- =============================================================================
-- AVATARS (Public)
-- =============================================================================
-- Scoped SELECT policy allows users to list/select only their own avatar folder.

CREATE POLICY "Users can view own avatar objects"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

-- =============================================================================
-- POST IMAGES (Public)
-- =============================================================================
-- Scoped SELECT policy allows users to list/select only their own post-images folder.

CREATE POLICY "Users can view own post images"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'post-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

CREATE POLICY "Authenticated users can upload post images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'post-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text -- Enforce personal folder
);

CREATE POLICY "Users can update own post images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

CREATE POLICY "Users can delete own post images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

-- =============================================================================
-- DIGITAL PRODUCTS (Private)
-- =============================================================================

CREATE POLICY "Admins can manage digital-products"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id = 'digital-products'
  AND EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
)
WITH CHECK (
  bucket_id = 'digital-products'
  AND EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'super-admin')
);

-- =============================================================================
-- FUNCTION EXECUTION HARDENING
-- =============================================================================
-- SECURITY DEFINER functions in public are exposed through PostgREST RPC when
-- anon or authenticated has EXECUTE. Keep these functions private to privileged
-- server/database roles and prevent future default grants from reopening them.

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.cleanup_expired_webauthn_challenges() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.deduct_credits(UUID, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_waitlist_count() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_knowledge_base_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.search_knowledge_base(extensions.vector, DOUBLE PRECISION, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_ai_conversations_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_api_keys_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_invoices_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_notification_preferences_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_projects_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_support_tickets_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_generated_legal_docs_updated_at() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.cleanup_expired_webauthn_challenges() TO service_role;
GRANT EXECUTE ON FUNCTION public.deduct_credits(UUID, INTEGER, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_waitlist_count() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_knowledge_base_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.search_knowledge_base(extensions.vector, DOUBLE PRECISION, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.update_ai_conversations_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_api_keys_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_invoices_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_notification_preferences_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_projects_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_support_tickets_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_generated_legal_docs_updated_at() TO service_role;