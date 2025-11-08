import { router, publicProcedure, protectedProcedure } from "./index";
import { authRouter } from "./routers/auth";
import { agentsRouter } from "./routers/agents";
import { categoriesRouter } from "./routers/categories";
import { analyticsRouter } from "./routers/analytics-simple";

/**
 * Main API Router
 * Combines all feature routers
 */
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
	auth: authRouter,
	agents: agentsRouter,
	categories: categoriesRouter,
	analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;
