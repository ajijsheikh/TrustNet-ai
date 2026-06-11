# Supabase Setup

## 1. Create a Supabase project

Go to https://supabase.com and create a new project.

## 2. Copy environment variables

Copy `.env.local.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 3. Run this SQL in the SQL Editor

```sql
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- PROFILES TABLE
-- Links Supabase Auth users to app profiles
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('student', 'university', 'employer')),
  organization_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- ORGANIZATIONS TABLE
-- Represents universities and companies
-- ============================================
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('university', 'company')),
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles
  ADD CONSTRAINT fk_profile_organization
  FOREIGN KEY (organization_id) REFERENCES organizations(id);

-- ============================================
-- CREDENTIALS TABLE
-- Stores issued credentials
-- ============================================
CREATE TABLE credentials (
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

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_credentials_holder ON credentials(holder_id);
CREATE INDEX idx_credentials_issuer ON credentials(issuer_org_id);
CREATE INDEX idx_credentials_status ON credentials(status);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Profiles: users can insert their own profile during registration
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Organizations: everyone can read verified organizations
CREATE POLICY "Anyone can read verified organizations"
  ON organizations FOR SELECT
  USING (verified = true OR auth.uid() IN (
    SELECT id FROM profiles WHERE organization_id = organizations.id
  ));

-- Organizations: platform admins can insert/update
-- (For MVP, we handle this via the API with service role)

-- Credentials: holder can read own credentials
CREATE POLICY "Holder can read own credentials"
  ON credentials FOR SELECT
  USING (holder_id = auth.uid());

-- Credentials: issuer org members can read and insert
CREATE POLICY "Issuer can manage own credentials"
  ON credentials FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = credentials.issuer_org_id
    )
  );

-- Credentials: employers can read active credentials (for verification)
CREATE POLICY "Employers can read active credentials for verification"
  ON credentials FOR SELECT
  USING (
    status = 'active'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'employer'
    )
  );
```

## 4. Enable Auth in Supabase dashboard

1. Go to **Authentication → Providers**
2. Ensure **Email** provider is enabled
3. Disable "Confirm email" for MVP convenience (or leave it on for production)

## 5. Test

Run `npm run dev` and open `http://localhost:3000/register` to create an account.
