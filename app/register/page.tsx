
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  Layers,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Cloud,
} from "lucide-react";

// FEATURE LIST

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Organize your applications",
    description:
      "Keep every job opportunity in one place.",
  },
  {
    icon: CalendarDays,
    title: "Manage your interviews",
    description:
      "Stay organized and prepare with confidence.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Track your career growth",
    description:
      "Understand your progress with visual analytics.",
  },
  {
    icon: Cloud,
    title: "Your personal workspace",
    description:
      "Build and manage your career journey.",
  },
];

const inputClass =
  "min-w-0 flex-1 bg-transparent py-3.5 text-sm outline-none placeholder:text-slate-600";

const fieldClass =
  "flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 transition focus-within:border-emerald-500";

export default function RegisterPage() {
  const router = useRouter();

  // FORM STATE

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [success, setSuccess] = useState(false);

  // PASSWORD STRENGTH

  const passwordChecks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];

  const passwordScore =
    passwordChecks.filter(Boolean).length;

  const strengthLabel =
    passwordScore <= 2
      ? "Weak"
      : passwordScore <= 4
        ? "Moderate"
        : "Strong";

  const strengthColor =
    passwordScore <= 2
      ? "bg-red-500"
      : passwordScore <= 4
        ? "bg-amber-500"
        : "bg-emerald-500";

  // REGISTER USER

  async function handleRegister(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || success) return;

    setError("");

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: authError } =
        await supabase.auth.signUp({
          email: email.trim(),
          password,

          options: {
            data: {
              full_name: fullName.trim(),
            },

            emailRedirectTo:
              `${window.location.origin}/login`,
          },
        });

      if (authError) {
        throw authError;
      }

      if (data.session) {
        setSuccess(true);
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setSuccess(true);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* BRANDING PANEL */}

        <section className="relative hidden overflow-hidden bg-emerald-950 p-12 lg:flex lg:flex-col xl:p-16">

          <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/20 blur-[120px]" />

          <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-teal-400/10 blur-[120px]" />

          <Link
            href="/"
            className="relative z-10 flex w-fit items-center gap-3"
          >

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600">
              <Layers size={27} />
            </div>

            <span className="text-2xl font-bold">
              Career
              <span className="text-emerald-400">
                Flow
              </span>
            </span>

          </Link>

          <div className="relative z-10 my-auto py-14">

            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">

              <span className="h-2 w-2 rounded-full bg-emerald-400" />

              BUILD YOUR FUTURE

            </span>

            <h1 className="mt-8 max-w-xl text-5xl font-bold leading-tight tracking-tight xl:text-6xl">

              Take control of your

              <span className="text-emerald-400">
                {" "}career journey.
              </span>

            </h1>

            <p className="mt-6 max-w-lg leading-8 text-emerald-100/70">

              Your next career milestone begins
              with a single step. Manage your
              opportunities and move forward
              with confidence.

            </p>

            <div className="mt-10 space-y-5">

              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="flex items-center gap-4"
                  >

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                      <Icon size={23} />
                    </div>

                    <div>
                      <p className="font-semibold">
                        {feature.title}
                      </p>

                      <p className="mt-1 text-sm text-emerald-100/50">
                        {feature.description}
                      </p>
                    </div>

                  </div>
                );
              })}

            </div>

          </div>

          <footer className="relative z-10 border-t border-emerald-400/10 pt-6 text-sm text-emerald-100/50">

            Your career. Your journey. Your future.

          </footer>

        </section>

        {/* REGISTRATION PANEL */}

        <section className="flex min-h-screen flex-col px-6 py-8 sm:px-12">

          <Link
            href="/"
            className="flex w-fit items-center gap-2 text-sm text-slate-400 hover:text-emerald-400"
          >
            <ArrowLeft size={17} />
            Back to website
          </Link>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">

            {/* MOBILE LOGO */}

            <div className="mb-8 flex items-center gap-3 lg:hidden">

              <div className="rounded-xl bg-emerald-600 p-3">
                <Layers size={25} />
              </div>

              <span className="text-2xl font-bold">
                Career
                <span className="text-emerald-400">
                  Flow
                </span>
              </span>

            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              Get started
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight">
              Create an account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Start organizing your career today.
            </p>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />
                {error}
              </div>
            )}

            {/* SUCCESS STATE */}

            {success ? (
              <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6">

                <CheckCircle2
                  size={40}
                  className="text-emerald-400"
                />

                <h3 className="mt-4 text-xl font-bold">
                  Registration submitted
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-300">
                  If email confirmation is required,
                  check your inbox for a verification
                  link before signing in.
                </p>

                <Link
                  href="/login"
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 p-3 font-semibold hover:bg-emerald-500"
                >
                  Go to Sign in
                  <ArrowRight size={18} />
                </Link>

              </div>
            ) : (

              /* REGISTRATION FORM */

              <form
                onSubmit={handleRegister}
                className="mt-7 space-y-5"
              >

                {/* FULL NAME */}

                <div>

                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Full name
                  </label>

                  <div className={fieldClass}>

                    <UserRound
                      size={19}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      id="fullName"
                      value={fullName}
                      onChange={(event) =>
                        setFullName(event.target.value)
                      }
                      required
                      autoComplete="name"
                      placeholder="Your full name"
                      className={inputClass}
                    />

                  </div>

                </div>

                {/* EMAIL ADDRESS */}

                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Email address
                  </label>

                  <div className={fieldClass}>

                    <Mail
                      size={19}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      placeholder="you@example.com"
                      className={inputClass}
                    />

                  </div>

                </div>

                {/* PASSWORD */}

                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Password
                  </label>

                  <div className={fieldClass}>

                    <LockKeyhole
                      size={19}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      id="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) =>
                        setPassword(event.target.value)
                      }
                      placeholder="Minimum 8 characters"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? "Hide passwords"
                          : "Show passwords"
                      }
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="text-slate-500 hover:text-emerald-400"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                  {/* PASSWORD STRENGTH */}

                  {password && (
                    <div className="mt-3">

                      <div className="flex gap-1.5">

                        {[1, 2, 3, 4, 5].map(
                          (level) => (
                            <div
                              key={level}
                              className={`h-1.5 flex-1 rounded-full ${
                                level <= passwordScore
                                  ? strengthColor
                                  : "bg-slate-800"
                              }`}
                            />
                          )
                        )}

                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        Password strength: {strengthLabel}
                      </p>

                    </div>
                  )}

                </div>

                {/* CONFIRM PASSWORD */}

                <div>

                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Confirm password
                  </label>

                  <div className={fieldClass}>

                    <LockKeyhole
                      size={19}
                      className="shrink-0 text-slate-500"
                    />

                    <input
                      id="confirmPassword"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(
                          event.target.value
                        )
                      }
                      placeholder="Re-enter your password"
                      className={inputClass}
                    />

                    {confirmPassword &&
                      confirmPassword === password && (
                        <CheckCircle2
                          size={19}
                          className="text-emerald-400"
                        />
                      )}

                  </div>

                  {confirmPassword &&
                    confirmPassword !== password && (
                      <p className="mt-2 text-xs text-red-400">
                        Passwords do not match.
                      </p>
                    )}

                </div>

                {/* CREATE ACCOUNT BUTTON */}

                <button
                  type="submit"
                  disabled={
                    loading ||
                    password.length < 8 ||
                    password !== confirmPassword
                  }
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {loading ? (
                    <>
                      <LoaderCircle
                        size={20}
                        className="animate-spin"
                      />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight size={19} />
                    </>
                  )}

                </button>

              </form>
            )}

            <div className="mt-7 border-t border-slate-800 pt-6 text-center">

              <p className="text-sm text-slate-400">

                Already have an account?{" "}

                <Link
                  href="/login"
                  className="font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  Sign in
                </Link>

              </p>

            </div>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-500">

              <ShieldCheck
                size={16}
                className="text-emerald-500"
              />

              Authentication powered by Supabase

            </div>

          </div>

          <footer className="text-center text-xs text-slate-600">
            CareerFlow · Your Career Companion
          </footer>

        </section>

      </div>

    </main>
  );
}
