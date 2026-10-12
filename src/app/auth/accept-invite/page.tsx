"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import AuthLayout from "@/components/AuthLayout";
import Input from "@/components/Input";
import { BASE_URL } from "@/lib/utils";

interface InvitationDetails {
  email: string;
  organizationName: string;
  role: string;
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={null}>
      <AcceptInviteContent />
    </Suspense>
  );
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body.errors?.[0] || body.message || fallback;
  } catch {
    return fallback;
  }
}

function AcceptInviteContent() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";

  const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
  const [loadError, setLoadError] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!/^[0-9a-f]{64}$/i.test(token)) {
      setLoadError("This invitation link is invalid. Please check your email again.");
      return;
    }
    fetch(`${BASE_URL}/invitations/accept/${token}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(await readError(res, "This invitation link is invalid."));
        const body = await res.json();
        setInvitation(body.data);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : "This invitation link is invalid."));
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim() || !phoneNumber.trim() || !password) {
      setError("All fields are required");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/invitations/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, firstName, lastName, phoneNumber, password }),
      });
      if (!res.ok) throw new Error(await readError(res, "Could not join the organization"));
      const body = await res.json();
      localStorage.setItem("accessToken", body.data.accessToken);
      localStorage.setItem("refreshToken", body.data.refreshToken);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join the organization");
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="flex w-full max-w-sm flex-col gap-6">
        {loadError ? (
          <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-semibold text-white">Invitation unavailable</h1>
            <p className="text-sm text-zinc-400">{loadError}</p>
            <a
              href="/auth"
              className="flex h-12 w-full items-center justify-center rounded-xl border border-zinc-700 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
            >
              Go to sign in
            </a>
          </div>
        ) : !invitation ? (
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-zinc-400" />
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                Join {invitation.organizationName}
              </h1>
              <p className="text-sm text-zinc-400">
                You&apos;ve been invited as <span className="font-medium text-white">{invitation.role}</span>. Set up your
                account to get started.
              </p>
            </div>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <Input label="Email" type="email" value={invitation.email} disabled readOnly />
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    label="First Name"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Input
                    label="Last Name"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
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
              />
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                endAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="flex items-center justify-center text-zinc-400 transition-colors hover:text-zinc-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
              <Input
                label="Confirm Password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <p className="text-xs text-zinc-500">Use uppercase and lowercase letters and a number.</p>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Joining..." : `Join ${invitation.organizationName}`}
              </button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
