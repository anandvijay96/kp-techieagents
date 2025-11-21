import type { AppRouter } from "@techieagents/api";
import { createTRPCClient, httpBatchLink } from "@trpc/client";

/**
 * tRPC Client for Frontend
 * Type-safe API calls to backend
 */
export const trpc = createTRPCClient<AppRouter>({
	links: [
		httpBatchLink({
			url: `${import.meta.env.VITE_SERVER_URL}/trpc`,
			headers() {
				return {
					"Content-Type": "application/json",
				};
			},
		}),
	],
});
