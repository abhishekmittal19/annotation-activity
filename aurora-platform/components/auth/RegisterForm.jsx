"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { authApi } from "@/lib/api/auth";

export function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      await authApi.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      setOtpSent(true);
      setSuccess("OTP sent to your email. Please check your inbox.");
    } catch (err) {
      const backendMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to create your account.";
      setError(backendMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError("");
    setSuccess("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    try {
      setIsLoading(true);
      await authApi.verifyOtp(email.trim().toLowerCase(), otp);
      setSuccess("Email verified successfully. Redirecting to login...");

      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } catch (err) {
      const backendMessage =
        err?.response?.data?.message ||
        err?.message ||
        "OTP verification failed.";
      setError(backendMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-[#05050a] bg-aurora-grid text-white flex items-center justify-center px-4 py-8 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[440px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-violet-600/25 via-fuchsia-500/15 to-emerald-400/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[430px] space-y-6">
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
            <h1 className="text-xl font-bold tracking-tight text-white">
              {otpSent ? "Verify your email" : "Create your Aurora account"}
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              {otpSent
                ? "Enter the 6-digit verification code sent to your inbox."
                : "Set up your operator credentials to access Aurora AnnotOps."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0b0b13]/90 p-6 shadow-2xl backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {!otpSent ? (
              <>
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Alex Rivera"
                      autoComplete="name"
                      required
                      className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] py-2.5 pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@company.com"
                      autoComplete="email"
                      required
                      className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] py-2.5 pl-9 pr-3 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Minimum 6 characters"
                      autoComplete="new-password"
                      required
                      className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] py-2.5 pl-9 pr-10 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      required
                      className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] py-2.5 pl-9 pr-10 text-xs text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>
                    {isLoading ? "Creating account..." : "Create Account"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.08] p-3.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Verification code sent</span>
                  </div>
                  <p className="mt-1 break-all font-mono text-[11px] text-zinc-300">
                    {email}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="otp"
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    6-Digit OTP Code
                  </label>

                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(event) =>
                      setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    required
                    className="w-full rounded-lg border border-white/[0.08] bg-[#07070d] px-3 py-3 text-center font-mono text-lg tracking-[0.4em] text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
                  />
                </div>

                <button
                  type="button"
                  disabled={isLoading || otp.length !== 6}
                  onClick={handleVerifyOtp}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:from-violet-500 hover:via-fuchsia-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {isLoading ? "Verifying..." : "Verify & Continue"}
                  </span>
                </button>

                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  The OTP expires in 10 minutes. Check your spam folder if you
                  don&apos;t see it right away.
                </p>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-300"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-300"
              >
                {success}
              </div>
            )}
          </form>

          <div className="mt-5 border-t border-white/[0.06] pt-4 text-center">
            <p className="text-xs text-zinc-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-violet-400 transition-colors hover:text-violet-300"
              >
                Sign in →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
