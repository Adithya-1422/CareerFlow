
"use client";


import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  LogOut,
  LoaderCircle,
  AlertCircle,
  X,
  ShieldCheck,
} from "lucide-react";

export default function LogoutButton() {

  const router = useRouter();

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // SIGN OUT FUNCTION

  async function handleLogout() {

    if (loading) return;

    setLoading(true);
    setError("");

    try {

      const supabase = createClient();

      const { error: logoutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (logoutError) {
        throw logoutError;
      }

      setShowConfirmation(false);

      router.replace("/login");
      router.refresh();

    } catch {

      setError(
        "Unable to sign out. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }

  return (

    <>

      {/* LOGOUT BUTTON */}

      <button
        type="button"
        onClick={() => {
          setError("");
          setShowConfirmation(true);
        }}
        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-500 transition hover:bg-red-500/10"
      >

        <LogOut size={19} />

        Sign out

      </button>

      {/* CONFIRMATION MODAL */}

      {showConfirmation && createPortal(

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm"
          onClick={() => {
            if (!loading) {
              setShowConfirmation(false);
            }
          }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="relative w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-8 text-white shadow-2xl"
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              aria-label="Close confirmation"
              disabled={loading}
              onClick={() =>
                setShowConfirmation(false)
              }
              className="absolute right-5 top-5 text-slate-400 hover:text-white disabled:opacity-50"
            >

              <X size={21} />

            </button>

            {/* LOGOUT ICON */}

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-500/10 text-red-400">

              <LogOut size={36} />

            </div>

            {/* CONFIRMATION HEADING */}

            <h2
              id="logout-title"
              className="mt-6 text-center text-2xl font-bold"
            >

              Sign out of CareerFlow?

            </h2>

            <p className="mt-4 text-center text-sm leading-7 text-slate-400">

              You will need to sign in again to
              access your career workspace.

            </p>

            {/* ERROR MESSAGE */}

            {error && (

              <div
                role="alert"
                className="mt-5 flex items-center gap-2 rounded-xl bg-red-500/10 p-4 text-sm text-red-400"
              >

                <AlertCircle size={18} />

                {error}

              </div>

            )}

            {/* ACTION BUTTONS */}

            <div className="mt-8 grid grid-cols-2 gap-3">

              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  setShowConfirmation(false)
                }
                className="rounded-xl border border-slate-700 bg-slate-800 p-3.5 text-sm font-semibold transition hover:bg-slate-700 disabled:opacity-50"
              >

                Cancel

              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 p-3.5 text-sm font-semibold transition hover:bg-red-500 disabled:opacity-50"
              >

                {loading ? (

                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                    Signing out...
                  </>

                ) : (

                  <>
                    <LogOut size={18} />
                    Sign out
                  </>

                )}

              </button>

            </div>

            {/* SECURITY FOOTER */}

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-800 pt-5 text-xs text-slate-500">

              <ShieldCheck
                size={16}
                className="text-emerald-500"
              />

              Secure session management

            </div>

          </section>

        </div>,
        document.body
      )}

    </>
  );
}
