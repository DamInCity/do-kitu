import { router } from "./trpc";
import { userRouter } from "./routers/user";
import { freelancerRouter } from "./routers/freelancer";
import { listingRouter } from "./routers/listing";
import { jobRouter } from "./routers/job";
import { categoryRouter } from "./routers/category";
import { proposalRouter } from "./routers/proposal";
import { orderRouter } from "./routers/order";
import { reviewRouter } from "./routers/review";
import { reportRouter } from "./routers/report";
import { notificationRouter } from "./routers/notification";

export const appRouter = router({
  user: userRouter,
  freelancer: freelancerRouter,
  listing: listingRouter,
  job: jobRouter,
  category: categoryRouter,
  proposal: proposalRouter,
  order: orderRouter,
  review: reviewRouter,
  report: reportRouter,
  notification: notificationRouter,
});

export type AppRouter = typeof appRouter;
