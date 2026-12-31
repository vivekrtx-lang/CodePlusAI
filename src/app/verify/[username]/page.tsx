"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function VerifyAccountPage() {
  const router = useRouter();
  const params = useParams<{ username: string }>();

  // URL se username nikaalna (e.g. /verify/vivek -> "vivek")
  const username = params?.username ? decodeURIComponent(params.username) : "";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/verifyCode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          code: code.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Invalid verification code.");
        return;
      }

      setSuccess("Account verified successfully....");

      // 1.2 second baad login page par redirect
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (err) {
      setError("can't connect to server. try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="w-full max-w-md rounded-xl border border-cyan-500/30 bg-zinc-900 p-8 shadow-lg shadow-cyan-500/10">
        <h1 className="text-2xl font-bold text-cyan-400 text-center">
          Verify Your Account
        </h1>
        <p className="text-sm text-zinc-400 text-center mt-1 mb-6">
          Hello <span className="text-zinc-100 font-medium">{username}</span>, apne email par aaya 6-digit OTP daalo
        </p>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-400">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-zinc-300 mb-1">
              Verification Code (OTP)
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-center text-lg tracking-widest text-zinc-100 outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-500 py-2.5 font-semibold text-zinc-950 hover:bg-cyan-400 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? "verifying..." : "Verify Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Code nahi mila?{" "}
          <Link href="/register" className="text-cyan-400 hover:underline">
            Dobara Sign Up karo
          </Link>
        </p>
      </div>
    </div>
  );
}