import { requireRole } from "@/lib/guards/role-guard";
import { getCredentialsByHolder } from "@/lib/services/credential-service";

export default async function StudentDashboard() {
  const { profile } = await requireRole(["student"]);

  const credentials = await getCredentialsByHolder(profile.id);

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">My Credentials</h1>
        <p className="mt-1 text-gray-600">Welcome, {profile.full_name || profile.email}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-white p-6">
          <p className="text-sm text-gray-500">Total Credentials</p>
          <p className="mt-1 text-3xl font-bold">{credentials.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-6">
          <p className="text-sm text-gray-500">Active</p>
          <p className="mt-1 text-3xl font-bold text-success">
            {credentials.filter((c) => c.status === "active").length}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">My Credentials</h2>
        {credentials.length === 0 ? (
          <p className="mt-4 text-gray-500">
            No credentials have been issued to you yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {credentials.map((cred) => (
              <div
                key={cred.id}
                className="rounded-lg border border-border bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{cred.title}</p>
                    <p className="text-sm text-gray-500">
                      Issued: {new Date(cred.issued_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      cred.status === "active"
                        ? "bg-green-100 text-green-700"
                        : cred.status === "revoked"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {cred.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
