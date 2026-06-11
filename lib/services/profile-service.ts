import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types/database";

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  return data;
}

export async function getProfileByEmail(email: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", email)
    .single();
  return data;
}

export async function getCurrentUser(): Promise<{
  user: import("@supabase/supabase-js").User | null;
  profile: Profile | null;
}> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };

  const profile = await getProfile(user.id);
  return { user, profile };
}
