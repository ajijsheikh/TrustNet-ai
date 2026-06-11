import { createClient } from "@/lib/supabase/server";
import type { Credential, CredentialWithRelations, CredentialStatus, CredentialType } from "@/lib/types/database";

export interface CreateCredentialInput {
  issuer_org_id: string;
  holder_id: string;
  title: string;
  description?: string;
  credential_type: CredentialType;
  claims?: Record<string, unknown>;
  expires_at?: string;
}

export async function createCredential(input: CreateCredentialInput): Promise<Credential | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .insert({
      issuer_org_id: input.issuer_org_id,
      holder_id: input.holder_id,
      title: input.title,
      description: input.description ?? null,
      credential_type: input.credential_type,
      claims: input.claims ?? {},
      expires_at: input.expires_at ?? null,
    })
    .select()
    .single();
  return data;
}

export async function getCredentialById(id: string): Promise<Credential | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

export async function getCredentialWithRelations(id: string): Promise<CredentialWithRelations | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .select("*, issuer_org:organizations(*), holder:profiles(*)")
    .eq("id", id)
    .single();
  return data;
}

export async function getCredentialsByHolder(holderId: string): Promise<Credential[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .select("*")
    .eq("holder_id", holderId)
    .order("issued_at", { ascending: false });
  return data ?? [];
}

export async function getCredentialsByIssuer(issuerOrgId: string): Promise<CredentialWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .select("*, holder:profiles(*)")
    .eq("issuer_org_id", issuerOrgId)
    .order("issued_at", { ascending: false });
  return data ?? [];
}

export async function revokeCredential(
  id: string,
  issuerOrgId: string,
): Promise<Credential | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .update({ status: "revoked", updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("issuer_org_id", issuerOrgId)
    .select()
    .single();
  return data;
}

export async function verifyCredential(id: string): Promise<{
  valid: boolean;
  credential: Credential | null;
  checks: {
    exists: boolean;
    active: boolean;
    expired: boolean;
    revoked: boolean;
  };
}> {
  const credential = await getCredentialById(id);

  if (!credential) {
    return {
      valid: false,
      credential: null,
      checks: { exists: false, active: false, expired: false, revoked: false },
    };
  }

  const isExpired = credential.expires_at
    ? new Date(credential.expires_at) < new Date()
    : false;
  const isRevoked = credential.status === "revoked";
  const isActive = credential.status === "active" && !isExpired;

  return {
    valid: isActive,
    credential,
    checks: {
      exists: true,
      active: isActive,
      expired: isExpired,
      revoked: isRevoked,
    },
  };
}
