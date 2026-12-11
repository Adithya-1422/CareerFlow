
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

import {
  Layers,
  Mail,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  MailCheck,
} from "lucide-react";

export default function ForgotPasswordPage() {

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // PASSWORD RECOVERY REQUEST

  async function handleResetRequest(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || success) return;

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo:
              `${window.location.origin}/reset-password`,
          }
        );

      if (resetError) {
        throw resetError;
      }

      setSuccess(true);

    } catch {
      setError(
        "Unable to process your request. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-6 text-white">

      {/* DECORATIVE BACKGROUND */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-teal-500/10 blur-[120px]" />

      {/* RECOVERY CARD */}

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

        {success ? (

          /* SUCCESS MESSAGE */

          <div className="text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-400">

              <MailCheck size={38} />

            </div>

            <h1 className="mt-6 text-3xl font-bold">
              Check your inbox
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-400">

              If an account exists for the email
              address you entered, you will receive
              a password reset link.

            </p>

            <div className="mt-5 break-all rounded-xl border border-slate-700 bg-slate-800 p-4 text-sm">

              {email}

            </div>

            <p className="mt-5 text-xs leading-6 text-slate-500">

              Check your spam folder if you cannot
              find the email.

            </p>

            <Link
              href="/login"
              className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 p-4 font-semibold hover:bg-emerald-500"
            >

              Return to Sign in
              <ArrowRight size={18} />

            </Link>

          </div>

        ) : (

          <>

            {/* HEADING */}

            <div className="text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">

                <KeyRound size={36} />

              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-widest text-emerald-400">
                Account recovery
              </p>

              <h1 className="mt-4 text-3xl font-bold">
                Forgot your password?
              </h1>

              <p className="mt-4 text-sm leading-7 text-slate-400">

                Enter your registered email address
                to receive a secure password reset
                link.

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

            {/* RECOVERY FORM */}

            <form
              onSubmit={handleResetRequest}
              className="mt-8 space-y-5"
            >

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >

                  Email address

                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 focus-within:border-emerald-500">

                  <Mail
                    size={20}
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

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-600 px-5 py-4 font-semibold transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {loading ? (

                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />

                    Sending reset link...
                  </>

                ) : (

                  <>
                    Send Reset Link
                    <ArrowRight size={19} />
                  </>

                )}

              </button>

            </form>

            {/* BACK TO LOGIN */}

            <Link
              href="/login"
              className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300"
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

          Secure account recovery

        </div>

      </section>

    </main>
  );
}
