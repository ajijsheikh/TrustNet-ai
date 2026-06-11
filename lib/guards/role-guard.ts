import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/services/profile-service";
import type { Role } from "@/lib/types/database";

export type RoleGuardResult = {
  authorized: boolean;
  redirectTo: string;
};

const ROLE_DASHBOARD: Record<Role, string> = {
  student: "/dashboard/student",
  university: "/dashboard/university",
  employer: "/dashboard/employer",
};

/**
 * Server-side guard: redirects if user is not authenticated or has wrong role.
 * Usage: `await requireRole(["university"])` at top of page components.
 */
export async function requireRole(allowedRoles: Role[]) {
  const { user, profile } = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!profile) {
    redirect("/login");
  }

  if (!allowedRoles.includes(profile.role)) {
    redirect(ROLE_DASHBOARD[profile.role] || "/login");
  }

  return { user, profile };
}

/**
 * Server-side guard: returns result without redirecting.
 * Use when you need to conditionally render, not redirect.
 */
export async function checkRole(allowedRoles: Role[]): Promise<{
  user: import("@supabase/supabase-js").User | null;
  profile: import("@/lib/types/database").Profile | null;
  authorized: boolean;
}> {
  const { user, profile } = await getCurrentUser();

  if (!user || !profile) {
    return { user: null, profile: null, authorized: false };
  }

  return {
    user,
    profile,
    authorized: allowedRoles.includes(profile.role),
  };
}

export function getDefaultDashboard(role: Role): string {
  return ROLE_DASHBOARD[role] || "/login";
}
