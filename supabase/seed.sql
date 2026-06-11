-- ============================================
-- TRUSTNET AI — Database Schema + Seed Data
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- TABLES
-- ============================================

-- Profiles: extends Supabase auth.users
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('student', 'university', 'employer')),
  organization_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Organizations: universities, companies
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('university', 'company')),
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Credentials: issued credentials
CREATE TABLE IF NOT EXISTS credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer_org_id UUID NOT NULL REFERENCES organizations(id),
  holder_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  credential_type TEXT NOT NULL DEFAULT 'degree',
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

-- Foreign key for profiles.organization_id
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS fk_profile_organization;
ALTER TABLE profiles
  ADD CONSTRAINT fk_profile_organization
  FOREIGN KEY (organization_id) REFERENCES organizations(id);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_org ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_credentials_holder ON credentials(holder_id);
CREATE INDEX IF NOT EXISTS idx_credentials_issuer ON credentials(issuer_org_id);
CREATE INDEX IF NOT EXISTS idx_credentials_status ON credentials(status);
CREATE INDEX IF NOT EXISTS idx_credentials_type ON credentials(credential_type);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to allow re-run
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Anyone can read organizations" ON organizations;
DROP POLICY IF EXISTS "Holder can read own credentials" ON credentials;
DROP POLICY IF EXISTS "Issuer can manage own credentials" ON credentials;
DROP POLICY IF EXISTS "Employers can read active credentials" ON credentials;
DROP POLICY IF EXISTS "Students can read own credentials" ON credentials;

-- PROFILES
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ORGANIZATIONS
CREATE POLICY "Anyone can read organizations"
  ON organizations FOR SELECT
  USING (
    verified = true
    OR auth.uid() IN (
      SELECT id FROM profiles WHERE organization_id = organizations.id
    )
  );

-- CREDENTIALS
CREATE POLICY "Holder can read own credentials"
  ON credentials FOR SELECT
  USING (holder_id = auth.uid());

CREATE POLICY "Issuer can manage own credentials"
  ON credentials FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = credentials.issuer_org_id
    )
  );

CREATE POLICY "Employers can read active credentials"
  ON credentials FOR SELECT
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'employer'
    )
  );

-- ============================================
-- SEED DATA
-- Only inserts if tables are empty
-- ============================================

-- Seed organizations
INSERT INTO organizations (id, name, type, verified)
SELECT * FROM (VALUES
  ('00000000-0000-0000-0000-000000000001'::uuid, 'Trust University', 'university', true),
  ('00000000-0000-0000-0000-000000000002'::uuid, 'NovaTech Corp', 'company', true)
) AS orgs(id, name, type, verified)
WHERE NOT EXISTS (SELECT 1 FROM organizations LIMIT 1);

-- Note: users/profiles need to be created through Supabase Auth.
-- Use the Supabase dashboard or sign-up flow to create test accounts,
-- then manually set their organization_id and role.
-- Template profiles for reference:
--   Student:  role = 'student', organization_id = null
--   University: role = 'university', organization_id = '00000000-0000-0000-0000-000000000001'
--   Employer: role = 'employer', organization_id = '00000000-0000-0000-0000-000000000002'
