"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();
    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      toast.error("Sign up failed", { description: err.message });
      return;
    }
    if (data.session) {
      toast.success("Account created");
      router.push("/account");
      router.refresh();
      return;
    }
    setMessage("Check your email to confirm your account, then log in.");
    toast.success("Check your email", {
      description: "Confirm your account, then log in.",
    });
  }

  return (
    <div className="container-simen py-14">
      <div className="mx-auto max-w-md border border-border p-6 sm:p-8">
        <h1 className="mb-6 text-center text-xl font-bold uppercase tracking-wide">
          Create account
        </h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label
              className="mb-1 block text-xs font-bold uppercase"
              htmlFor="name"
            >
              Full name
            </label>
            <input
              id="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold uppercase"
              htmlFor="email"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label
              className="mb-1 block text-xs font-bold uppercase"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-border px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          {error && <p className="text-sm text-accent">{error}</p>}
          {message && <p className="text-sm text-muted">{message}</p>}
          <button type="submit" disabled={loading} className="btn-accent w-full">
            {loading ? "Creating..." : "Sign up"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
