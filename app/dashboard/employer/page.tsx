import { requireRole } from "@/lib/guards/role-guard";

export default async function EmployerDashboard() {
  const { profile } = await requireRole(["employer"]);

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Employer Dashboard</h1>
        <p className="mt-1 text-gray-600">
          Welcome, {profile.full_name || profile.email}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-white p-6">
        <h2 className="text-lg font-semibold">Verify a Credential</h2>
        <p className="mt-2 text-sm text-gray-600">
          Enter a credential ID to verify its authenticity.
        </p>
        <div className="mt-4 flex gap-3">
          <input
            type="text"
            placeholder="Credential ID"
            className="block flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
            Verify
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-white p-6">
        <h2 className="text-lg font-semibold">Recent Verifications</h2>
        <p className="mt-2 text-sm text-gray-500">
          No verifications yet. Use the field above to verify a credential.
        </p>
      </div>
    </div>
  );
}
