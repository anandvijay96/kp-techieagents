import { protectedProcedure, publicProcedure, router } from "./index";
import { adminRouter } from "./routers/admin";
import { agentsRouter } from "./routers/agents";
import { analyticsRouter } from "./routers/analytics-simple";
import { authRouter } from "./routers/auth";
import { categoriesRouter } from "./routers/categories";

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
	admin: adminRouter,
});

export type AppRouter = typeof appRouter;
