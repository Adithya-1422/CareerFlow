
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

import {
  Layers,
  LockKeyhole,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Circle,
} from "lucide-react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [checking, setChecking] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  // PASSWORD REQUIREMENTS

  const requirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      met: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      met: /[a-z]/.test(password),
    },
    {
      label: "One number",
      met: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      met: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const strength = requirements.filter(
    (item) => item.met
  ).length;

  const strengthLabel =
    strength <= 2
      ? "Weak"
      : strength <= 4
      ? "Medium"
      : "Strong";

  const strengthColor =
    strength <= 2
      ? "bg-red-500"
      : strength <= 4
      ? "bg-amber-500"
      : "bg-emerald-500";

  // VALIDATE AUTHENTICATED USER

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const supabase = createClient();

        const { data, error } =
          await supabase.auth.getUser();

        if (!active) return;

        if (error || !data.user) {
          setValidSession(false);
        } else {
          setValidSession(true);
        }
      } catch {
        if (active) setValidSession(false);
      } finally {
        if (active) setChecking(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // UPDATE PASSWORD

  async function handlePasswordUpdate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || !validSession) return;

    setError("");
    setWarning("");

    if (strength !== 5) {
      setError(
        "Please meet all password requirements."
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

      const { data, error: userError } =
        await supabase.auth.getUser();

      if (userError || !data.user) {
        setValidSession(false);
        return;
      }

      const { error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) {
        throw updateError;
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

      // SIGN OUT AFTER PASSWORD CHANGE

      try {
        const { error: signOutError } =
          await supabase.auth.signOut({
            scope: "global",
          });

        if (signOutError) {
          setWarning(
            "Password updated, but automatic sign-out failed."
          );
        }
      } catch {
        setWarning(
          "Password updated, but automatic sign-out failed."
        );
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-6 text-white">

      {/* BACKGROUND EFFECTS */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-teal-500/10 blur-[120px]" />

      <section className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl sm:p-10">

        {/* BRAND LOGO */}

        <Link
          href="/"
          className="mx-auto flex w-fit items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600">
            <Layers size={27} />
          </div>

          <span className="text-2xl font-bold">
            Career
            <span className="text-emerald-400">
              Flow
            </span>
          </span>
        </Link>

        <div className="my-8 border-t border-slate-800" />

        {checking ? (

          /* SESSION LOADING */

          <div className="py-12 text-center">

            <LoaderCircle
              size={38}
              className="mx-auto animate-spin text-emerald-400"
            />

            <h2 className="mt-5 text-xl font-semibold">
              Verifying your session
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              Checking your account access.
            </p>

          </div>

        ) : success ? (

          /* SUCCESS SCREEN */

          <div className="text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={40} />
            </div>

            <h1 className="mt-6 text-3xl font-bold">
              Password updated!
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              Your password has been successfully
              updated. You can now sign in using
              your new password.
            </p>

            {warning && (
              <p role="alert" className="mt-4 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-400">
                {warning}
              </p>
            )}

            {loading ? (
              <p className="mt-7 text-sm text-slate-400">
                Finishing password update...
              </p>
            ) : (
              <Link
                href="/login"
                className="mt-8 flex items-center justify-center gap-3 rounded-xl bg-emerald-600 p-4 font-semibold hover:bg-emerald-500"
              >
                Continue to Sign in
                <ArrowRight size={19} />
              </Link>
            )}

          </div>

        ) : !validSession ? (

          /* INVALID SESSION SCREEN */

          <div className="text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-500/10 text-red-400">
              <AlertCircle size={38} />
            </div>

            <h1 className="mt-6 text-2xl font-bold">
              Invalid or expired session
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              Your password recovery session is
              invalid or has expired. Please
              request a new password reset link.
            </p>

            <Link
              href="/forgot-password"
              className="mt-8 flex items-center justify-center gap-3 rounded-xl bg-emerald-600 p-4 font-semibold hover:bg-emerald-500"
            >
              Request New Link
              <ArrowRight size={19} />
            </Link>

            <Link
              href="/login"
              className="mt-5 block text-sm text-emerald-400"
            >
              Back to Sign in
            </Link>

          </div>

        ) : (

          /* RESET PASSWORD FORM */

          <>

            <div className="text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <LockKeyhole size={36} />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-widest text-emerald-400">
                Secure account recovery
              </p>

              <h1 className="mt-4 text-3xl font-bold">
                Create a new password
              </h1>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                Choose a strong password to protect
                your CareerFlow account.
              </p>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="mt-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
              >
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />
                {error}
              </div>
            )}

            <form
              onSubmit={handlePasswordUpdate}
              className="mt-8 space-y-5"
            >

              {/* NEW PASSWORD */}

              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  New password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 focus-within:border-emerald-500">

                  <Lock
                    size={19}
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    required
                    minLength={8}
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
                      setShowPassword(!showPassword)
                    }
                    className="text-slate-500 hover:text-white"
                  >
                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}
                  </button>

                </div>

              </div>

              {/* PASSWORD STRENGTH */}

              <div>

                <div className="flex gap-1.5">

                  {Array.from({ length: 5 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className={`h-1.5 flex-1 rounded-full transition-all ${
                          index < strength
                            ? strengthColor
                            : "bg-slate-800"
                        }`}
                      />
                    )
                  )}

                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Password strength:{" "}
                  <span
                    className={
                      strength === 5
                        ? "text-emerald-400"
                        : strength >= 3
                        ? "text-amber-400"
                        : "text-red-400"
                    }
                  >
                    {password ? strengthLabel : "Not entered"}
                  </span>
                </p>

              </div>

              {/* PASSWORD REQUIREMENTS */}

              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-4">

                {requirements.map((item) => (

                  <div
                    key={item.label}
                    className="flex items-center gap-2 text-xs"
                  >

                    {item.met ? (
                      <CheckCircle2
                        size={15}
                        className="text-emerald-400"
                      />
                    ) : (
                      <Circle
                        size={15}
                        className="text-slate-600"
                      />
                    )}

                    <span className={
                      item.met
                        ? "text-emerald-400"
                        : "text-slate-400"
                    }>
                      {item.label}
                    </span>

                  </div>

                ))}

              </div>

              {/* CONFIRM PASSWORD */}

              <div>

                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Confirm new password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 focus-within:border-emerald-500">

                  <Lock
                    size={19}
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    required
                    className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-slate-600"
                  />

                  {confirmPassword &&
                    password === confirmPassword && (
                      <CheckCircle2
                        size={18}
                        className="text-emerald-400"
                      />
                    )}

                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                    className="text-slate-500 hover:text-white"
                  >
                    {showConfirmPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}
                  </button>

                </div>

                {confirmPassword &&
                  password !== confirmPassword && (
                    <p className="mt-2 text-xs text-red-400">
                      Passwords do not match.
                    </p>
                  )}

              </div>

              {/* UPDATE PASSWORD BUTTON */}

              <button
                type="submit"
                disabled={
                  loading ||
                  strength !== 5 ||
                  password !== confirmPassword
                }
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 p-4 font-semibold transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />
                    Updating password...
                  </>
                ) : (
                  <>
                    Update Password
                    <ArrowRight size={19} />
                  </>
                )}

              </button>

            </form>

            <Link
              href="/login"
              className="mt-6 flex items-center justify-center gap-2 text-sm text-emerald-400 hover:text-emerald-300"
            >
              <ArrowLeft size={17} />
              Back to Sign in
            </Link>

          </>

        )}

        {/* SECURITY FOOTER */}

        <div className="mt-8 flex items-center justify-center gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500">

          <ShieldCheck
            size={17}
            className="text-emerald-500"
          />

          Secure password update

        </div>

      </section>

    </main>
  );
}
