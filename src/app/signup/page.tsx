"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import { signup as apiSignup } from "@/lib/api";
import { Button, Input } from "@/components/ui";

export default function SignupPage() {
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await apiSignup({ name, email, password });
      login(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#7928ca]/[0.03] via-transparent to-[#0070f3]/[0.03]" />

      <div className="w-full max-w-[380px] relative animate-fade-in-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-10 h-10 mb-6">
            <svg viewBox="0 0 76 65" fill="none" className="w-full h-full">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="white" />
            </svg>
          </div>
          <h1 className="text-[22px] font-semibold text-white tracking-tight">
            Create your account
          </h1>
          <p className="text-[14px] text-[#666] mt-1">
            Get started with Ethara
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
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            id="signup-name"
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            id="signup-email"
          />

          <Input
            label="Password"
            type="password"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            id="signup-password"
          />

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
            id="signup-submit"
          >
            Continue
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-[13px] text-[#666]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-white hover:underline underline-offset-4"
            >
              Log in
            </Link>
          </p>
        </div>

        <div className="mt-8 border-t border-[#222]" />
        <p className="text-center text-[11px] text-[#555] mt-4">
          Powered by Ethara
        </p>
      </div>
    </main>
  );
}
