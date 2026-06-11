import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <h1 className="text-xl font-bold">TrustNet AI</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark"
          >
            Get started
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h2 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Verifiable credentials.
          <br />
          Trusted by everyone.
        </h2>
        <p className="mt-4 max-w-lg text-lg text-gray-600">
          Universities issue tamper-proof credentials. Students own their
          achievements. Employers verify instantly.
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            href="/register"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark"
          >
            Create account
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-border px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Sign in
          </Link>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-white p-6 text-left">
            <h3 className="font-semibold">🏛️ Universities</h3>
            <p className="mt-2 text-sm text-gray-600">
              Issue digital credentials with cryptographic proof.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-white p-6 text-left">
            <h3 className="font-semibold">🎓 Students</h3>
            <p className="mt-2 text-sm text-gray-600">
              Own and share verified achievements.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-white p-6 text-left">
            <h3 className="font-semibold">🏢 Employers</h3>
            <p className="mt-2 text-sm text-gray-600">
              Verify credentials in seconds, not weeks.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
