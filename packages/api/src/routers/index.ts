import { protectedProcedure, publicProcedure, router } from "../index";
import { adminRouter } from "./admin";
import { agentsRouter } from "./agents";
import { analyticsRouter } from "./analytics-simple";
import { categoriesRouter } from "./categories";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	privateData: protectedProcedure.query(({ ctx }) => {
		return {
			message: "This is private",
			user: ctx.session.user,
		};
	}),
	agents: agentsRouter,
	categories: categoriesRouter,
	analytics: analyticsRouter,
	admin: adminRouter,
});
export type AppRouter = typeof appRouter;
