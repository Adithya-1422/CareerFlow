
import {
  NextResponse,
  type NextRequest,
} from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {

  const { searchParams, origin } =
    new URL(request.url);

  const tokenHash =
    searchParams.get("token_hash");

  const type =
    searchParams.get("type");

  // VALIDATE AUTHENTICATION PARAMETERS

  if (
    !tokenHash ||
    (type !== "email" && type !== "recovery")
  ) {
    return NextResponse.redirect(
      new URL(
        "/login?error=invalid_confirmation",
        origin
      )
    );
  }

  try {

    // CREATE SUPABASE SERVER CLIENT

    const supabase = await createClient();

    // VERIFY AUTHENTICATION TOKEN

    const { error } =
      await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });

    // HANDLE INVALID OR EXPIRED TOKEN

    if (error) {

      const errorPath =
        type === "recovery"
          ? "/forgot-password?error=invalid_recovery"
          : "/login?error=confirmation_failed";

      return NextResponse.redirect(
        new URL(errorPath, origin)
      );
    }

    // PASSWORD RECOVERY REDIRECT

    if (type === "recovery") {
      return NextResponse.redirect(
        new URL("/reset-password", origin)
      );
    }

    // EMAIL VERIFICATION REDIRECT

    return NextResponse.redirect(
      new URL("/dashboard", origin)
    );

  } catch {

    const errorPath =
      type === "recovery"
        ? "/forgot-password?error=recovery_failed"
        : "/login?error=verification_failed";

    return NextResponse.redirect(
      new URL(errorPath, origin)
    );
  }
}
