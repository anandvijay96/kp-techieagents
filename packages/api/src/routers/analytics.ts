import {
	agentDownloads,
	agentMetrics,
	agents,
	agentViews,
	db,
} from "@techieagents/db";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";

/**
 * Analytics Router
 * Provides analytics data for engineers to track their agents' performance
 */

export const analyticsRouter = router({
	/**
	 * Get engineer's dashboard stats
	 */
	getDashboardStats: protectedProcedure.query(async ({ ctx }) => {
		if ((ctx.session.user as any).role !== "ENGINEER") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only engineers can view dashboard statistics",
			});
		}

		const userId = ctx.session.user.id;

		// Get total agents count
		const [totalResult] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agents)
			.where(eq(agents.authorId, userId));

		// Get published agents count
		const [publishedResult] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agents)
			.where(and(eq(agents.authorId, userId), eq(agents.published, true)));

		// Get total downloads (sum across all agents)
		const [downloadsResult] = await db
			.select({
				total: sql<number>`COALESCE(SUM(${agentMetrics.downloads}), 0)`,
			})
			.from(agentMetrics)
			.innerJoin(agents, eq(agents.id, agentMetrics.agentId))
			.where(eq(agents.authorId, userId));

		// Get total views
		const [viewsResult] = await db
			.select({ total: sql<number>`COALESCE(SUM(${agentMetrics.views}), 0)` })
			.from(agentMetrics)
			.innerJoin(agents, eq(agents.id, agentMetrics.agentId))
			.where(eq(agents.authorId, userId));

		// Get downloads in last 7 days
		const sevenDaysAgo = new Date();
		sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

		const [recentDownloadsResult] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agentDownloads)
			.innerJoin(agents, eq(agents.id, agentDownloads.agentId))
			.where(
				and(
					eq(agents.authorId, userId),
					gte(agentDownloads.downloadedAt, sevenDaysAgo.toISOString()),
				),
			);

		return {
			totalAgents: totalResult.count,
			publishedAgents: publishedResult.count,
			draftAgents: totalResult.count - publishedResult.count,
			totalDownloads: downloadsResult.total,
			totalViews: viewsResult.total,
			downloadsLast7Days: recentDownloadsResult.count,
		};
	}),

	/**
	 * Get per-agent performance metrics
	 */
	getAgentPerformance: protectedProcedure.query(async ({ ctx }) => {
		if ((ctx.session.user as any).role !== "ENGINEER") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only engineers can view agent performance",
			});
		}

		const userId = ctx.session.user.id;

		// Get all user's agents with their metrics
		const agentsWithMetrics = await db
			.select({
				id: agents.id,
				name: agents.name,
				published: agents.published,
				createdAt: agents.createdAt,
				updatedAt: agents.updatedAt,
				downloads: sql<number>`COALESCE(${agentMetrics.downloads}, 0)`,
				views: sql<number>`COALESCE(${agentMetrics.views}, 0)`,
			})
			.from(agents)
			.leftJoin(agentMetrics, eq(agents.id, agentMetrics.agentId))
			.where(eq(agents.authorId, userId))
			.orderBy(desc(agents.updatedAt));

		// Calculate conversion rate for each agent
		const performance = agentsWithMetrics.map((agent) => {
			const conversionRate =
				agent.views > 0
					? ((agent.downloads / agent.views) * 100).toFixed(2)
					: "0.00";

			return {
				...agent,
				conversionRate: Number.parseFloat(conversionRate),
			};
		});

		return performance;
	}),

	/**
	 * Get download trend over specified days
	 */
	getDownloadTrend: protectedProcedure
		.input(z.object({ days: z.number().default(30) }))
		.query(async ({ ctx, input }) => {
			if ((ctx.session.user as any).role !== "ENGINEER") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only engineers can view download trends",
				});
			}

			const userId = ctx.session.user.id;
			const daysAgo = new Date();
			daysAgo.setDate(daysAgo.getDate() - input.days);

			// Get daily download counts for last 30 days
			const downloads = await db
				.select({
					date: sql<string>`DATE(${agentDownloads.downloadedAt})`,
					count: sql<number>`count(*)`,
				})
				.from(agentDownloads)
				.innerJoin(agents, eq(agents.id, agentDownloads.agentId))
				.where(
					and(
						eq(agents.authorId, userId),
						gte(agentDownloads.downloadedAt, daysAgo.toISOString()),
					),
				)
				.groupBy(sql`DATE(${agentDownloads.downloadedAt})`)
				.orderBy(sql`DATE(${agentDownloads.downloadedAt})`);

			return downloads;
		}),

	/**
	 * Get top 5 performing agents
	 */
	getTopAgents: protectedProcedure.query(async ({ ctx }) => {
		if ((ctx.session.user as any).role !== "ENGINEER") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only engineers can view top agents",
			});
		}

		const userId = ctx.session.user.id;

		const topAgents = await db
			.select({
				name: agents.name,
				downloads: agentMetrics.downloads,
			})
			.from(agents)
			.innerJoin(agentMetrics, eq(agents.id, agentMetrics.agentId))
			.where(eq(agents.authorId, userId))
			.orderBy(desc(agentMetrics.downloads))
			.limit(5);

		return topAgents;
	}),

	/**
	 * Get recent activity (downloads)
	 */
	getRecentActivity: protectedProcedure
		.input(z.object({ limit: z.number().default(10) }))
		.query(async ({ ctx, input }) => {
			if ((ctx.session.user as any).role !== "ENGINEER") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only engineers can view recent activity",
				});
			}

			const userId = ctx.session.user.id;

			const recentDownloads = await db
				.select({
					agentName: agents.name,
					downloadedAt: agentDownloads.downloadedAt,
					userId: agentDownloads.userId,
				})
				.from(agentDownloads)
				.innerJoin(agents, eq(agents.id, agentDownloads.agentId))
				.where(eq(agents.authorId, userId))
				.orderBy(desc(agentDownloads.downloadedAt))
				.limit(input.limit);

			return recentDownloads;
		}),
});
