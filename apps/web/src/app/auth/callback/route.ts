import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createDb } from "@do-kitu/db";
import { users } from "@do-kitu/db/schema";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const redirect = searchParams.get("redirect") || "/dashboard";

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Upsert user in our users table
      const db = createDb(process.env.DATABASE_URL!);
      await db
        .insert(users)
        .values({
          id: data.user.id,
          email: data.user.email!,
          fullName:
            data.user.user_metadata?.full_name ||
            data.user.email?.split("@")[0] ||
            "User",
          phone: data.user.phone || null,
          avatarUrl: data.user.user_metadata?.avatar_url || null,
        })
        .onConflictDoNothing({ target: users.id });

      return NextResponse.redirect(`${origin}${redirect}`);
    }
  }

  // Auth error — redirect to login with error
  return NextResponse.redirect(`${origin}/auth/login?error=auth_callback_error`);
}
