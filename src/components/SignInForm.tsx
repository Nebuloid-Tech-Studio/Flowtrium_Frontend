"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Input from "@/components/Input";
import { signin } from "@/lib/api";
import { startPagePath } from "@/hooks/use-preferences";
import { getHomePath } from "@/lib/utils";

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
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.44 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.56 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function SignInForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      const res = await signin(email, password);
      if (!res.data) throw new Error("Sign in failed");
      if ("closure" in res.data) {
        // Tab-scoped so the limited session ends when the tab closes.
        sessionStorage.setItem("closureToken", res.data.accessToken);
        router.replace("/account-closure");
        return;
      }
      localStorage.setItem("accessToken", res.data.accessToken);
      localStorage.setItem("refreshToken", res.data.refreshToken);
      router.replace(await startPagePath(getHomePath()));
    } catch (err: unknown) {
      const apiErr = err as { message?: string; errors?: string[] };
      setError(
        apiErr?.errors?.[0] || apiErr?.message || "Unable to reach the server",
      );
      setLoading(false);
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Welcome to Flowtrium
        </h1>
        <p className="text-sm text-zinc-400">
          Sign in to your Flowtrium account
        </p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          autoComplete="current-password"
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
        <div className="-mt-2 text-right">
          <a
            href="/auth/forgot-password"
            className="text-sm font-medium text-purple-400 transition-colors hover:text-purple-300"
          >
            Forgot password?
          </a>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-zinc-700" />
        <span className="mx-3 text-xs text-zinc-500">or</span>
        <div className="flex-grow border-t border-zinc-700" />
      </div>

      <button
        type="button"
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-zinc-700 bg-transparent text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <p className="text-center text-sm text-zinc-500">
        Don&apos;t have an account?{" "}
        <a
          href="/auth/signup"
          className="font-medium text-purple-400 transition-colors hover:text-purple-300"
        >
          Request access
        </a>
      </p>

      <div className="flex items-center justify-center gap-4 text-xs text-zinc-500">
        <a
          href="/privacy-policy"
          className="transition-colors hover:text-purple-300"
        >
          Privacy Policy
        </a>
        <a
          href="/terms-and-conditions"
          className="transition-colors hover:text-purple-300"
        >
          Terms &amp; Conditions
        </a>
      </div>
    </div>
  );
}
