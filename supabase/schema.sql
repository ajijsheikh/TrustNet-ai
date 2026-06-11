-- =====================================================
-- TRUSTNET AI — Complete Database Schema
-- Run this ONCE in the Supabase SQL Editor
-- =====================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =====================================================
-- 1. ORGANIZATIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('university', 'company')),
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 2. PROFILES (extends Supabase auth.users)
-- =====================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('student', 'university', 'employer')),
  organization_id UUID REFERENCES organizations(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 3. CREDENTIALS
-- =====================================================
CREATE TABLE IF NOT EXISTS credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer_org_id UUID NOT NULL REFERENCES organizations(id),
  holder_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  credential_type TEXT NOT NULL DEFAULT 'degree' CHECK (credential_type IN ('degree', 'certificate', 'internship', 'transcript')),
  claims JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  blockchain_tx_hash TEXT,
  blockchain_network TEXT,
  ipfs_cid TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 4. INDEXES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_org ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_credentials_holder ON credentials(holder_id);
CREATE INDEX IF NOT EXISTS idx_credentials_issuer ON credentials(issuer_org_id);
CREATE INDEX IF NOT EXISTS idx_credentials_status ON credentials(status);
CREATE INDEX IF NOT EXISTS idx_credentials_type ON credentials(credential_type);
CREATE INDEX IF NOT EXISTS idx_credentials_issued ON credentials(issued_at DESC);

-- =====================================================
-- 5. ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;

-- Organizations: admins manage, anyone can read verified
DROP POLICY IF EXISTS "org_select_verified" ON organizations;
CREATE POLICY "org_select_verified"
  ON organizations FOR SELECT
  USING (
    verified = true
    OR auth.uid() IN (
      SELECT id FROM profiles WHERE organization_id = organizations.id
    )
  );

-- Profiles: users can read/update own profile only
DROP POLICY IF EXISTS "profile_select_own" ON profiles;
CREATE POLICY "profile_select_own"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profile_insert_own" ON profiles;
CREATE POLICY "profile_insert_own"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profile_update_own" ON profiles;
CREATE POLICY "profile_update_own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Credentials: holders see own, issuers manage theirs, employers see active
DROP POLICY IF EXISTS "cred_select_holder" ON credentials;
CREATE POLICY "cred_select_holder"
  ON credentials FOR SELECT
  USING (holder_id = auth.uid());

DROP POLICY IF EXISTS "cred_select_employer" ON credentials;
CREATE POLICY "cred_select_employer"
  ON credentials FOR SELECT
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'employer'
    )
  );

DROP POLICY IF EXISTS "cred_all_issuer" ON credentials;
CREATE POLICY "cred_all_issuer"
  ON credentials FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = credentials.issuer_org_id
    )
  );

-- =====================================================
-- 6. SEED DATA
-- =====================================================
INSERT INTO organizations (id, name, type, verified)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Trust University', 'university', true),
  ('00000000-0000-0000-0000-000000000002', 'NovaTech Corp', 'company', true)
ON CONFLICT (id) DO NOTHING;
