// =====================================================
// TrustNet AI — TypeScript Database Types
// Auto-generated to match supabase/schema.sql
// =====================================================

export type Role = "student" | "university" | "employer";
export type OrgType = "university" | "company";
export type CredentialStatus = "active" | "revoked" | "expired";
export type CredentialType = "degree" | "certificate" | "internship" | "transcript";

export interface Organization {
  id: string;
  name: string;
  type: OrgType;
  verified: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  organization_id: string | null;
  created_at: string;
}

export interface Credential {
  id: string;
  issuer_org_id: string;
  holder_id: string;
  title: string;
  description: string | null;
  credential_type: CredentialType;
  claims: Record<string, unknown>;
  status: CredentialStatus;
  blockchain_tx_hash: string | null;
  blockchain_network: string | null;
  ipfs_cid: string | null;
  issued_at: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CredentialWithRelations extends Credential {
  issuer_org?: Organization;
  holder?: Profile;
}

export type Tables = {
  organizations: Organization;
  profiles: Profile;
  credentials: Credential;
};
