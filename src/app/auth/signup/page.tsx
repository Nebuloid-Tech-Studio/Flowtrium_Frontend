"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/Input";

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.44 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.56 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [requestedRole, setRequestedRole] = useState("Owner");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!firstName || !lastName || !phoneNumber || !email) {
      setError("All fields are required");
      return;
    }

    if (requestedRole === "Owner" && !companyName) {
      setError("Company name is required for Owner role");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/access/request-access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          phoneNumber,
          email,
          requestedRole,
          companyName: requestedRole === "Owner" ? companyName : undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.errors?.[0] || errData.message || "Request failed");
      }

      setSuccess(true);
      setTimeout(() => router.push("/auth"), 3000);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setError(apiErr?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-xl border border-green-500/20 bg-green-500/10 p-6">
            <h2 className="text-2xl font-semibold text-green-400">Request Submitted!</h2>
            <p className="text-sm text-green-300">
              Your access request has been submitted successfully.
            </p>
            <p className="text-sm text-zinc-400">
              An administrator will review your request and send you a password setup link via email.
            </p>
            <p className="text-xs text-zinc-500 mt-2">Redirecting to login in 3 seconds...</p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="flex w-full max-w-sm flex-col gap-6">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                label="First Name"
                type="text"
                placeholder="John"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="flex-1">
              <Input
                label="Last Name"
                type="text"
                placeholder="Doe"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <Input
            label="Phone Number"
            type="tel"
            placeholder="+1 (555) 000-0000"
            autoComplete="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">Role</label>
            <select
              value={requestedRole}
              onChange={(e) => setRequestedRole(e.target.value)}
              required
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-zinc-100 placeholder-zinc-500 transition focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
            >
              <option value="Owner">Owner (Create Organization)</option>
              <option value="Manager">Manager (Join Organization)</option>
              <option value="Employee">Employee (Join Organization)</option>
            </select>
          </div>

          {requestedRole === "Owner" && (
            <Input
              label="Company Name"
              type="text"
              placeholder="Acme Inc."
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-11 w-full items-center justify-center rounded-lg bg-gradient-to-r from-purple-600 to-purple-500 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Submitting..." : "Request Access"}
          </button>
        </form>

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-zinc-700" />
          <span className="mx-3 text-xs text-zinc-500">or</span>
          <div className="flex-grow border-t border-zinc-700" />
        </div>

        <button
          type="button"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/50 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 hover:text-white"
        >
          <GoogleIcon />
          Continue with Google
        </button>

        <p className="text-center text-sm text-zinc-500">
          Already have an account?{" "}
          <a href="/auth/signin" className="font-medium text-purple-400 transition hover:text-purple-300">
            Sign In
          </a>
        </p>
      </div>
    </AuthLayout>
  );
}
