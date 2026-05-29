import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@do-kitu/api";
import { createDb } from "@do-kitu/db";
import { users } from "@do-kitu/db/schema";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { eq } from "drizzle-orm";

const handler = async (req: Request) => {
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

  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => ({
      db,
      userId: user?.id ?? null,
      isAdmin,
    }),
  });
};

export { handler as GET, handler as POST };
