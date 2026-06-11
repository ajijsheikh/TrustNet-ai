export type Role = "student" | "university" | "employer";

export interface UserProfile {
  id: string;
  email: string;
  role: Role;
  full_name: string | null;
  organization_id: string | null;
  created_at: string;
}

export interface Organization {
  id: string;
  name: string;
  type: Role;
  verified: boolean;
  created_at: string;
}
