import { createDb } from "@do-kitu/db";
import { users } from "@do-kitu/db/schema";
import { appRouter } from "@do-kitu/api";
import { createCallerFactory } from "@do-kitu/api/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { eq } from "drizzle-orm";

const createCaller = createCallerFactory(appRouter);

export async function createServerCaller() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const db = createDb(process.env.DATABASE_URL!);

  let isAdmin = false;
  if (user) {
    const dbUser = await db.query.users.findFirst({
      where: eq(users.id, user.id),
      columns: { isAdmin: true },
    });
    isAdmin = dbUser?.isAdmin ?? false;
  }

  return createCaller({
    db,
    userId: user?.id ?? null,
    isAdmin,
  });
}
