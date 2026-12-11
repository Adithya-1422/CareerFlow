
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  Layers,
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
} from "lucide-react";

// FEATURE LIST

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Track every application",
    description:
      "Manage your opportunities in one organized workspace.",
  },
  {
    icon: CalendarDays,
    title: "Never miss an interview",
    description:
      "Stay prepared with schedules and reminders.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Understand your progress",
    description:
      "Turn your job search into actionable insights.",
  },
  {
    icon: ShieldCheck,
    title: "Personal career workspace",
    description:
      "Access your account with secure authentication.",
  },
];

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // SUPABASE LOGIN

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || success) return;

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (authError) {
        throw authError;
      }

      setSuccess(true);

      router.replace("/dashboard");
      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT BRANDING PANEL */}

        <section className="relative hidden overflow-hidden bg-emerald-950 p-12 lg:flex lg:flex-col xl:p-16">

          {/* DECORATIVE BACKGROUND */}

          <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/20 blur-[120px]" />

          <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-teal-400/10 blur-[120px]" />

          {/* LOGO */}

          <Link
            href="/"
            className="relative z-10 flex w-fit items-center gap-3"
          >

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 shadow-lg">

              <Layers size={27} />

            </div>

            <span className="text-2xl font-bold tracking-tight">
              Career
              <span className="text-emerald-400">
                Flow
              </span>
            </span>

          </Link>

          {/* MAIN BRAND CONTENT */}

          <div className="relative z-10 my-auto py-16">

            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">

              <span className="h-2 w-2 rounded-full bg-emerald-400" />

              YOUR CAREER, SIMPLIFIED

            </span>

            <h1 className="mt-8 max-w-xl text-5xl font-bold leading-tight tracking-tight xl:text-6xl">

              Your next opportunity

              <span className="text-emerald-400">
                {" "}starts here.
              </span>

            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-emerald-100/70">

              Organize your job search, manage
              interviews and build your career
              with confidence.

            </p>

            {/* FEATURE CARDS */}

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

          {/* BRAND FOOTER */}

          <div className="relative z-10 border-t border-emerald-400/10 pt-6">

            <p className="text-sm text-emerald-100/50">
              Build your future, one opportunity
              at a time.
            </p>

          </div>

        </section>

        {/* RIGHT LOGIN PANEL */}

        <section className="relative flex min-h-screen flex-col bg-slate-950 px-6 py-8 sm:px-12">

          {/* BACK TO WEBSITE */}

          <Link
            href="/"
            className="flex w-fit items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
          >

            <ArrowLeft size={17} />

            Back to website

          </Link>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">

            {/* MOBILE LOGO */}

            <div className="mb-10 flex items-center gap-3 lg:hidden">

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

            {/* LOGIN HEADING */}

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">

              Welcome back

            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight">

              Sign in to your account

            </h2>

            <p className="mt-4 text-sm leading-6 text-slate-400">

              Enter your credentials to access
              your CareerFlow workspace.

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

            {/* SUCCESS MESSAGE */}

            {success && (
              <div
                role="status"
                className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
              >

                <CheckCircle2 size={20} />

                Signed in successfully.
                Opening your dashboard...

              </div>
            )}

            {/* LOGIN FORM */}

            <form
              onSubmit={handleLogin}
              className="mt-8 space-y-6"
            >

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 transition focus-within:border-emerald-500">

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
                    className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-slate-600"
                  />

                </div>

              </div>

              {/* PASSWORD */}

              <div>

               
<div className="mb-2 flex items-center justify-between">

  <label
    htmlFor="password"
    className="text-sm font-medium text-slate-300"
  >
    Password
  </label>

  <Link
    href="/forgot-password"
    className="text-xs font-semibold text-emerald-400 transition hover:text-emerald-300 hover:underline"
  >
    Forgot password?
  </Link>

</div>


                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 transition focus-within:border-emerald-500">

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
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) =>
                      setPassword(
                        event.target.value
                      )
                    }
                    placeholder="Enter your password"
                    className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-slate-600"
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                    className="text-slate-500 transition hover:text-emerald-400"
                  >

                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}

                  </button>

                </div>

              </div>

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading || success}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />

                    Signing in...
                  </>
                ) : success ? (
                  "Opening dashboard..."
                ) : (
                  <>
                    Sign in

                    <ArrowRight size={19} />
                  </>
                )}

              </button>

            </form>

            {/* REGISTRATION */}

            <div className="mt-8 border-t border-slate-800 pt-6 text-center">

              <p className="text-sm text-slate-400">

                New to CareerFlow?{" "}

                <Link
                  href="/register"
                  className="font-semibold text-emerald-400 hover:text-emerald-300"
                >

                  Create an account

                </Link>

              </p>

            </div>

            {/* SECURITY INFORMATION */}

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500">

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
