import { categories } from "@do-kitu/db/schema";
import { publicProcedure, router } from "../trpc";
import { asc } from "drizzle-orm";

export const categoryRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.query.categories.findMany({
      orderBy: [asc(categories.name)],
    });
  }),
});
