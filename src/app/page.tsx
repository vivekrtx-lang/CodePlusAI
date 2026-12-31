"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

interface ReviewResult {
  score?: number;
  roast?: string;
  strengths?: string[];
  weaknesses?: string[];
  fixes?: string[];
  interviewQuestions?: string[];
}

interface ReviewItem {
  _id: string;
  type: "code" | "resume";
  language: string;
  content: string;
  result: ReviewResult;
  createdAt: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Form states
  const [type, setType] = useState<"code" | "resume">("code");
  const [language, setLanguage] = useState("javascript");
  const [content, setContent] = useState("");

  // Data & UI states
  const [history, setHistory] = useState<ReviewItem[]>([]);
  const [activeReview, setActiveReview] = useState<ReviewItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");

  // 1. Agar logged in nahi hai to /login par redirect karo
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // 2. Login hone par user ki history fetch karo
  useEffect(() => {
    if (status === "authenticated") {
      fetchHistory();
    }
  }, [status]);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/getReviews");
      const data = await res.json();
      if (res.ok && data.success) {
        setHistory(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // 3. Naya review generate karna
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          language: type === "code" ? language : "general",
          content,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Review generation failed.");
        return;
      }

      const newReview: ReviewItem = data.data;
      setActiveReview(newReview);
      setHistory((prev) => [newReview, ...prev]); // Naye review ko sidebar ke top par add karo
    } catch (err) {
      setError("Can't connect to server.Try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Loading state jab tak NextAuth session check kar raha hai
  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-cyan-400">
        Loading CodePulse AI...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-cyan-400 tracking-wide">
            CodePulse AI
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
            Dashboard
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-300 hidden sm:inline">
            Hi, <strong className="text-cyan-400">{session?.user?.username || session?.user?.email}</strong>
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-sm rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-red-400 hover:bg-red-500/20 transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Layout: Sidebar + Workspace */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Left Sidebar: History */}
        <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-900/40 p-4 overflow-y-auto max-h-64 md:max-h-[calc(100vh-65px)]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
            Your History ({history.length})
          </h2>

          {historyLoading ? (
            <p className="text-sm text-zinc-500">Loading history...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-zinc-500">Abhi koi review nahi hai.</p>
          ) : (
            <div className="space-y-2">
              {history.map((item) => (
                <button
                  key={item._id}
                  onClick={() => setActiveReview(item)}
                  className={`w-full text-left rounded-lg border p-3 transition cursor-pointer ${
                    activeReview?._id === item._id
                      ? "border-cyan-400 bg-cyan-500/10"
                      : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs uppercase font-medium text-cyan-400">
                      {item.type} {item.type === "code" ? `• ${item.language}` : ""}
                    </span>
                    <span className="text-xs font-bold text-zinc-200">
                      {item.result?.score ?? "-"}/100
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate">
                    {item.content}
                  </p>
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* Right Workspace */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          {/* Input Card */}
          <form
            onSubmit={handleAnalyze}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setType("code")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    type === "code"
                      ? "bg-cyan-500 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  Code Review
                </button>
                <button
                  type="button"
                  onClick={() => setType("resume")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    type === "resume"
                      ? "bg-cyan-500 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  Resume Review
                </button>
              </div>

              {type === "code" && (
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 outline-none focus:border-cyan-400"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="cpp">C++</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                </select>
              )}
            </div>

            <textarea
              rows={8}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                type === "code"
                  ? "Paste your code here."
                  : "Paste your resume here...."
              }
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 font-mono text-sm text-zinc-100 outline-none focus:border-cyan-400"
            />

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-cyan-400 transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "AI is analyzing..." : "Analyze with AI"}
            </button>
          </form>

          {/* Active Review Output */}
          {activeReview && (
            <div className="rounded-xl border border-cyan-500/30 bg-zinc-900 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-cyan-400">
                    AI Review Result
                  </h3>
                  <p className="text-xs text-zinc-400 capitalize">
                    {activeReview.type} • {activeReview.language}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-400 block">Score</span>
                  <span className="text-3xl font-bold text-emerald-400">
                    {activeReview.result?.score ?? 0}
                    <span className="text-sm text-zinc-500">/100</span>
                  </span>
                </div>
              </div>

              {activeReview.result?.roast && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
                  <h4 className="text-xs font-semibold uppercase text-amber-400 mb-1">
                    Roast / Honest Take
                  </h4>
                  <p className="text-sm text-zinc-200">{activeReview.result.roast}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeReview.result?.strengths && (
                  <div className="rounded-lg border border-emerald-500/20 bg-zinc-950 p-4">
                    <h4 className="text-sm font-semibold text-emerald-400 mb-2">
                      Strengths
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-zinc-300">
                      {activeReview.result.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeReview.result?.weaknesses && (
                  <div className="rounded-lg border border-red-500/20 bg-zinc-950 p-4">
                    <h4 className="text-sm font-semibold text-red-400 mb-2">
                      Weaknesses
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-zinc-300">
                      {activeReview.result.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {activeReview.result?.fixes && (
                <div className="rounded-lg border border-cyan-500/20 bg-zinc-950 p-4">
                  <h4 className="text-sm font-semibold text-cyan-400 mb-2">
                    Suggested Fixes
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-zinc-300">
                    {activeReview.result.fixes.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeReview.result?.interviewQuestions && (
                <div className="rounded-lg border border-purple-500/20 bg-zinc-950 p-4">
                  <h4 className="text-sm font-semibold text-purple-400 mb-2">
                    Possible Interview Questions
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-zinc-300">
                    {activeReview.result.interviewQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}