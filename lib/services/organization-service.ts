import { createClient } from "@/lib/supabase/server";
import type { Organization } from "@/lib/types/database";

export async function getOrganizations(): Promise<Organization[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("organizations")
    .select("*")
    .order("name");
  return data ?? [];
}

export async function getVerifiedOrganizations(): Promise<Organization[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("organizations")
    .select("*")
    .eq("verified", true)
    .order("name");
  return data ?? [];
}

export async function getOrganizationById(id: string): Promise<Organization | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

export async function getOrganizationByType(type: "university" | "company"): Promise<Organization[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("organizations")
    .select("*")
    .eq("type", type)
    .eq("verified", true)
    .order("name");
  return data ?? [];
}
