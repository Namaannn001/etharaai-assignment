"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import { login as apiLogin } from "@/lib/api";
import { Button, Input } from "@/components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await apiLogin({ email, password });
      login(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0070f3]/[0.03] via-transparent to-[#7928ca]/[0.03]" />

      <div className="w-full max-w-[380px] relative animate-fade-in-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-10 h-10 mb-6">
            <svg viewBox="0 0 76 65" fill="none" className="w-full h-full">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="white" />
            </svg>
          </div>
          <h1 className="text-[22px] font-semibold text-white tracking-tight">
            Welcome back
          </h1>
          <p className="text-[14px] text-[#666] mt-1">
            Log in to your Ethara account
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="px-3 py-2.5 bg-[#ee0000]/10 border border-[#ee0000]/20 rounded-lg">
              <p className="text-[13px] text-[#ee0000]">{error}</p>
            </div>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            id="login-email"
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            id="login-password"
          />

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
            id="login-submit"
          >
            Continue
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[13px] text-[#666]">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-white hover:underline underline-offset-4"
            >
              Sign up
            </Link>
          </p>
        </div>

        <div className="mt-8 border-t border-[#222]" />
        <p className="text-center text-[11px] text-[#555] mt-4">
          By Naman Jain
        </p>
      </div>
    </main>
  );
}
