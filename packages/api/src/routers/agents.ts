import {
	agentDownloads,
	agentMetrics,
	agents,
	agentViews,
	db,
	media,
} from "@techieagents/db";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../trpc";

/**
 * Agents Router
 * Handles CRUD operations for AI agents
 */

// Validation schemas
const createAgentSchema = z.object({
	// Basic Information
	name: z.string().min(3).max(100),
	tagline: z.string().min(10).max(150),
	description: z.string().min(20).max(500),
	summary: z.string().min(50).max(2000),
	categoryId: z.string().optional(),

	// Pricing & Licensing
	pricingModel: z
		.enum(["free", "freemium", "paid", "enterprise"])
		.default("free"),
	price: z.number().int().min(0).default(0),
	freeTrialDays: z.number().int().min(0).max(365).optional(),
	licenseName: z.string().default("MIT"),
	version: z
		.string()
		.regex(/^\d+\.\d+\.\d+$/)
		.default("1.0.0"),

	// Technical Details
	supportedPlatforms: z.array(z.string()).default([]),
	programmingLanguages: z.array(z.string()).default([]),
	frameworks: z.array(z.string()).default([]),
	apiIntegrations: z.array(z.string()).default([]),
	systemRequirements: z.string().optional(),

	// Media & Assets
	logoUrl: z.string().url().optional().or(z.literal("")),
	screenshots: z.array(z.string()).default([]),
	demoVideoUrl: z.string().url().optional().or(z.literal("")),
	documentationUrl: z.string().url().optional().or(z.literal("")),
	githubUrl: z.string().url().optional().or(z.literal("")),
	purchaseUrl: z.string().url().optional().or(z.literal("")),

	// Features & Use Cases
	keyFeatures: z.array(z.string()).min(1),
	useCases: z.array(z.string()).min(1),
	limitations: z.string().optional(),
	roadmap: z.string().optional(),

	// Support & Documentation
	supportEmail: z.string().email(),
	communityUrl: z.string().url().optional().or(z.literal("")),
	supportLevel: z
		.enum(["community", "email", "priority", "enterprise"])
		.default("community"),
	documentationQuality: z.enum(["basic", "good", "excellent"]).optional(),
	updateFrequency: z.enum(["rarely", "monthly", "weekly", "daily"]).optional(),

	// Compliance & Security
	gdprCompliant: z.boolean().default(false),
	soc2Certified: z.boolean().default(false),
	dataStorageLocation: z.string().optional(),
	privacyPolicyUrl: z.string().url().optional().or(z.literal("")),
	termsOfServiceUrl: z.string().url().optional().or(z.literal("")),
	securityMeasures: z.string().optional(),

	// SEO & Discovery
	seoTitle: z.string().max(60).optional(),
	seoDescription: z.string().max(160).optional(),
	keywords: z.array(z.string()).default([]),
	tags: z.array(z.string()).min(1).max(10),
	targetAudience: z.string().optional(),
});

const updateAgentSchema = createAgentSchema.partial().extend({
	id: z.string().uuid(),
	published: z.boolean().optional(),
});

const agentIdSchema = z.object({
	id: z.string().uuid(),
});

const listAgentsSchema = z.object({
	search: z.string().optional(),
	tags: z.array(z.string()).optional(),
	authorId: z.string().uuid().optional(),
	published: z.boolean().optional(),
	limit: z.number().int().min(1).max(100).default(20),
	offset: z.number().int().min(0).default(0),
});

export const agentsRouter = router({
	/**
	 * Create a new agent (ENGINEER role only)
	 */
	create: protectedProcedure
		.input(createAgentSchema)
		.mutation(async ({ input, ctx }) => {
			// Check if user is an ENGINEER
			if (ctx.session.user.role !== "ENGINEER") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only engineers can create agents",
				});
			}

			try {
				const [agent] = await db
					.insert(agents)
					.values({
						...input,
						categoryId: input.categoryId?.trim() || undefined,
						authorId: ctx.session.user.id,
						published: false,
					})
					.returning();

				return {
					success: true,
					agent,
				};
			} catch (error) {
				console.error("Error creating agent:", error);
				if (error instanceof Error) {
					console.error("Stack:", error.stack);
					// @ts-ignore
					if (error.code) console.error("Error Code:", error.code);
				}
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to create agent: " + (error as Error).message,
				});
			}
		}),

	/**
	 * Update an existing agent (owner only)
	 */
	update: protectedProcedure
		.input(updateAgentSchema)
		.mutation(async ({ input, ctx }) => {
			const { id, ...updateData } = input;

			// Check if agent exists and user is the owner
			const existingAgent = await db.query.agents.findFirst({
				where: eq(agents.id, id),
			});

			if (!existingAgent) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Agent not found",
				});
			}

			if (existingAgent.authorId !== ctx.session.user.id) {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "You can only update your own agents",
				});
			}

			try {
				const [updatedAgent] = await db
					.update(agents)
					.set({
						...updateData,
						updatedAt: new Date(),
					})
					.where(eq(agents.id, id))
					.returning();

				return {
					success: true,
					agent: updatedAgent,
				};
			} catch (error) {
				console.error("Error updating agent:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to update agent",
				});
			}
		}),

	/**
	 * Delete an agent (owner only)
	 */
	delete: protectedProcedure
		.input(agentIdSchema)
		.mutation(async ({ input, ctx }) => {
			// Check if agent exists and user is the owner
			const existingAgent = await db.query.agents.findFirst({
				where: eq(agents.id, input.id),
			});

			if (!existingAgent) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Agent not found",
				});
			}

			if (existingAgent.authorId !== ctx.session.user.id) {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "You can only delete your own agents",
				});
			}

			try {
				await db.delete(agents).where(eq(agents.id, input.id));

				return {
					success: true,
					message: "Agent deleted successfully",
				};
			} catch (error) {
				console.error("Error deleting agent:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to delete agent",
				});
			}
		}),

	/**
	 * Get a single agent by ID
	 */
	getById: publicProcedure.input(agentIdSchema).query(async ({ input }) => {
		const agent = await db.query.agents.findFirst({
			where: eq(agents.id, input.id),
			with: {
				author: true,
				media: {
					orderBy: (media, { asc }) => [asc(media.order)],
				},
			},
		});

		if (!agent) {
			throw new TRPCError({
				code: "NOT_FOUND",
				message: "Agent not found",
			});
		}

		return agent;
	}),

	/**
	 * List agents with filtering and pagination
	 */
	list: publicProcedure.input(listAgentsSchema).query(async ({ input }) => {
		const { search, tags, authorId, published, limit, offset } = input;

		// Build where conditions
		const conditions = [];

		if (search) {
			conditions.push(
				or(
					like(agents.name, `%${search}%`),
					like(agents.description, `%${search}%`),
				),
			);
		}

		if (authorId) {
			conditions.push(eq(agents.authorId, authorId));
		}

		if (published !== undefined) {
			conditions.push(eq(agents.published, published));
		}

		// Tags filtering (JSON array contains check)
		if (tags && tags.length > 0) {
			// For each tag, check if it exists in the tags JSON array
			const tagConditions = tags.map(
				(tag) =>
					sql`json_extract(${agents.tags}, '$') LIKE ${'%"' + tag + '"%'}`,
			);
			conditions.push(or(...tagConditions));
		}

		const where = conditions.length > 0 ? and(...conditions) : undefined;

		// Get agents with author info
		const agentsList = await db.query.agents.findMany({
			where,
			with: {
				author: {
					columns: {
						id: true,
						displayName: true,
					},
				},
				media: {
					where: eq(media.type, "IMAGE"),
					orderBy: (media, { asc }) => [asc(media.order)],
					limit: 1,
				},
			},
			orderBy: [desc(agents.createdAt)],
			limit,
			offset,
		});

		// Get total count for pagination
		const [countResult] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agents)
			.where(where);

		return {
			agents: agentsList,
			total: countResult.count,
			hasMore: offset + limit < countResult.count,
		};
	}),

	/**
	 * Get user's own agents (for dashboard)
	 */
	myAgents: protectedProcedure.query(async ({ ctx }) => {
		const myAgents = await db.query.agents.findMany({
			where: eq(agents.authorId, ctx.session.user.id),
			with: {
				media: {
					where: eq(media.type, "IMAGE"),
					orderBy: (media, { asc }) => [asc(media.order)],
					limit: 1,
				},
			},
			orderBy: [desc(agents.updatedAt)],
		});

		return myAgents;
	}),

	/**
	 * Toggle publish status (owner only)
	 */
	togglePublish: protectedProcedure
		.input(agentIdSchema)
		.mutation(async ({ input, ctx }) => {
			// Check if agent exists and user is the owner
			const existingAgent = await db.query.agents.findFirst({
				where: eq(agents.id, input.id),
			});

			if (!existingAgent) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Agent not found",
				});
			}

			if (existingAgent.authorId !== ctx.session.user.id) {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "You can only publish your own agents",
				});
			}

			try {
				const [updatedAgent] = await db
					.update(agents)
					.set({
						published: !existingAgent.published,
						updatedAt: new Date(),
					})
					.where(eq(agents.id, input.id))
					.returning();

				return {
					success: true,
					agent: updatedAgent,
				};
			} catch (error) {
				console.error("Error toggling publish status:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to update publish status",
				});
			}
		}),

	/**
	 * Get agent statistics for dashboard
	 */
	getStats: protectedProcedure.query(async ({ ctx }) => {
		// Only for ENGINEER role
		if (ctx.session.user.role !== "ENGINEER") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only engineers can view agent statistics",
			});
		}

		const userId = ctx.session.user.id;

		// Get counts
		const [totalAgents] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agents)
			.where(eq(agents.authorId, userId));

		const [publishedAgents] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agents)
			.where(and(eq(agents.authorId, userId), eq(agents.published, true)));

		const [draftAgents] = await db
			.select({ count: sql<number>`count(*)` })
			.from(agents)
			.where(and(eq(agents.authorId, userId), eq(agents.published, false)));

		return {
			total: totalAgents.count,
			published: publishedAgents.count,
			drafts: draftAgents.count,
		};
	}),

	/**
	 * Track agent download
	 */
	trackDownload: publicProcedure
		.input(
			z.object({
				agentId: z.string().uuid(),
				ipAddress: z.string().optional(),
				userAgent: z.string().optional(),
			}),
		)
		.mutation(async ({ input, ctx }) => {
			try {
				// Record download event
				await db.insert(agentDownloads).values({
					id: crypto.randomUUID(),
					agentId: input.agentId,
					userId: ctx.session?.user.id || null,
					ipAddress: input.ipAddress || null,
					userAgent: input.userAgent || null,
					downloadedAt: new Date().toISOString(),
				});

				// Update or create metrics
				const existing = await db
					.select()
					.from(agentMetrics)
					.where(eq(agentMetrics.agentId, input.agentId))
					.limit(1);

				if (existing.length > 0) {
					// Update existing metrics
					await db
						.update(agentMetrics)
						.set({
							downloads: sql`${agentMetrics.downloads} + 1`,
							updatedAt: new Date().toISOString(),
						})
						.where(eq(agentMetrics.agentId, input.agentId));
				} else {
					// Create new metrics
					await db.insert(agentMetrics).values({
						id: crypto.randomUUID(),
						agentId: input.agentId,
						downloads: 1,
						views: 0,
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
					});
				}

				return { success: true };
			} catch (error) {
				console.error("Failed to track download:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to track download",
				});
			}
		}),

	/**
	 * Track agent page view
	 */
	trackView: publicProcedure
		.input(
			z.object({
				agentId: z.string().uuid(),
				ipAddress: z.string().optional(),
				referrer: z.string().optional(),
			}),
		)
		.mutation(async ({ input, ctx }) => {
			try {
				// Record view event
				await db.insert(agentViews).values({
					id: crypto.randomUUID(),
					agentId: input.agentId,
					userId: ctx.session?.user.id || null,
					ipAddress: input.ipAddress || null,
					referrer: input.referrer || null,
					viewedAt: new Date().toISOString(),
				});

				// Update or create metrics
				const existing = await db
					.select()
					.from(agentMetrics)
					.where(eq(agentMetrics.agentId, input.agentId))
					.limit(1);

				if (existing.length > 0) {
					// Update existing metrics
					await db
						.update(agentMetrics)
						.set({
							views: sql`${agentMetrics.views} + 1`,
							updatedAt: new Date().toISOString(),
						})
						.where(eq(agentMetrics.agentId, input.agentId));
				} else {
					// Create new metrics
					await db.insert(agentMetrics).values({
						id: crypto.randomUUID(),
						agentId: input.agentId,
						downloads: 0,
						views: 1,
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
					});
				}

				return { success: true };
			} catch (error) {
				console.error("Failed to track view:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to track view",
				});
			}
		}),
});
