"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store";
import { setCredentials } from "@/store/authSlice";
import { authApi } from "@/lib/api/auth";
import { ArrowRight, Eye, EyeOff, Lock, Mail, Zap } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  console.log(router,"<<<<<<<<<<<<<<13")
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const quickPersonas = [
    {
      role: "ADMIN",
      label: "Admin Connor",
      email: "admin@aurora.ai",
      badge: "text-violet-300 bg-violet-500/15 border-violet-500/30",
    },
    {
      role: "MANAGER",
      label: "Manager Vance",
      email: "manager@aurora.ai",
      badge: "text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-500/30",
    },
    {
      role: "ANNOTATOR",
      label: "Annotator Alex",
      email: "annotator@aurora.ai",
      badge: "text-emerald-300 bg-emerald-500/15 border-emerald-500/30",
    },
    {
      role: "REVIEWER",
      label: "Reviewer Elena",
      email: "reviewer@aurora.ai",
      badge: "text-amber-300 bg-amber-500/15 border-amber-500/30",
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");
    try {
      const res = await authApi.login(email, password);
      console.log(res,"<<<<<<<<<<<<<<53")
      dispatch(setCredentials({ user: res.user, token: res.token }));
      router.push("/dashboard");
    } catch {
      setErrorMessage("Authentication failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#05050a] bg-aurora-grid flex items-center justify-center p-4 overflow-hidden">
      {/* Iridescent Aurora Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[440px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-violet-600/25 via-fuchsia-500/15 to-emerald-400/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[420px] space-y-6">
        <div className="text-center space-y-2.5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-400 via-fuchsia-500 to-emerald-400 p-[1px] shadow-xl shadow-violet-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[15px] bg-[#090812]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6 text-violet-300"
                aria-hidden="true"
              >
                <path
                  d="M12 3L20 19H16.2L12 10.2L7.8 19H4L12 3Z"
                  fill="currentColor"
                />
                <path
                  d="M8.5 15.5H15.5"
                  stroke="#34d399"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-[0.22em] text-white uppercase">
              AURORA
            </h1>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-violet-300/90">
              AI Annotation Operations Platform
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0b0b13]/90 p-6 shadow-2xl backdrop-blur-xl space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">
              Sign in to workspace
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Access your RBAC annotation pipeline &amp; quality console
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#07070d] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                <Zap className="h-3 w-3 text-violet-400" />
                Demo Quick Persona
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
                1-click fill
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickPersonas.map((p) => {
                const isSelected = email === p.email;
                return (
                  <button
                    key={p.role}
                    type="button"
                    onClick={() => {
                      setEmail(p.email);
                      setPassword("password123");
                    }}
                    className={`rounded-lg border p-2 text-left transition-all ${
                      isSelected
                        ? "border-violet-500/55 bg-violet-500/[0.1] shadow-sm shadow-violet-500/15"
                        : "border-white/[0.06] bg-[#100f1a] hover:border-white/[0.15] hover:bg-white/[0.04]"
                    }`}
                  >
                    <span
                      className={`inline-block rounded border px-1.5 py-0.2 text-[9px] font-bold tracking-wider ${p.badge}`}
                    >
                      {p.role}
                    </span>
                    <span className="mt-1 block truncate text-xs font-medium text-zinc-200">
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@aurora.ai"
                  required
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] py-2.5 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] py-2.5 pl-9 pr-10 text-xs text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors hover:text-zinc-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {isLoading ? "Authenticating..." : "Sign In to Workspace"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="border-t border-white/[0.06] pt-4 text-center">
              <p className="text-xs text-zinc-400">
                Don&apos;t have an Aurora account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-violet-400 transition-colors hover:text-violet-300"
                >
                  Create an account →
                </Link>
              </p>
            </div>
          </form>
        </div>

        <p className="text-center font-mono text-[11px] text-zinc-500">
          Aurora AnnotOps v7.2 · Production AI Operations
        </p>
      </div>
    </div>
  );
}
