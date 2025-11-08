import { protectedProcedure, publicProcedure, router } from "../index";
import { agentsRouter } from "./agents";
import { categoriesRouter } from "./categories";
import { analyticsRouter } from "./analytics-simple";
import { adminRouter } from "./admin";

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
