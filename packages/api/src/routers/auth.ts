import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { auth } from "@techieagents/auth";
import { db, userProfile } from "@techieagents/db";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

/**
 * Authentication Router
 * Handles user signup, login, session management
 */

// Validation schemas
const signupSchema = z.object({
	email: z.string().email("Invalid email format"),
	password: z
		.string()
		.min(8, "Password must be at least 8 characters")
		.regex(/[A-Z]/, "Password must contain at least one uppercase letter")
		.regex(/[a-z]/, "Password must contain at least one lowercase letter")
		.regex(/[0-9]/, "Password must contain at least one number"),
	displayName: z.string().min(2, "Display name must be at least 2 characters"),
	role: z.enum(["ENGINEER", "ENTERPRISE"]).default("ENGINEER"),
});

const loginSchema = z.object({
	email: z.string().email("Invalid email format"),
	password: z.string().min(1, "Password is required"),
});

export const authRouter = router({
	/**
	 * Sign up a new user
	 * Creates both auth user and user profile
	 */
	signup: publicProcedure
		.input(signupSchema)
		.mutation(async ({ input }) => {
			try {
				// Create auth user via Better-Auth
				const authUser = await auth.api.signUpEmail({
					body: {
						email: input.email,
						password: input.password,
						name: input.displayName,
					},
				});

				if (!authUser) {
					throw new TRPCError({
						code: "INTERNAL_SERVER_ERROR",
						message: "Failed to create user",
					});
				}

				// Create user profile
				const [profile] = await db
					.insert(userProfile)
					.values({
						userId: authUser.user.id,
						role: input.role,
						displayName: input.displayName,
						mfaEnabled: false,
					})
					.returning();

				return {
					success: true,
					user: {
						id: authUser.user.id,
						email: authUser.user.email,
						displayName: profile.displayName,
						role: profile.role,
					},
				};
			} catch (error) {
				console.error("Signup error:", error);
				
				// Handle duplicate email
				if (error instanceof Error && error.message.includes("unique")) {
					throw new TRPCError({
						code: "CONFLICT",
						message: "Email already registered",
					});
				}

				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to create account",
				});
			}
		}),

	/**
	 * Log in existing user
	 * Returns session token
	 */
	login: publicProcedure
		.input(loginSchema)
		.mutation(async ({ input }) => {
			try {
				const session = await auth.api.signInEmail({
					body: {
						email: input.email,
						password: input.password,
					},
				});

				if (!session) {
					throw new TRPCError({
						code: "UNAUTHORIZED",
						message: "Invalid email or password",
					});
				}

				return {
					success: true,
					session: session.session,
				};
			} catch (error) {
				console.error("Login error:", error);
				throw new TRPCError({
					code: "UNAUTHORIZED",
					message: "Invalid email or password",
				});
			}
		}),

	/**
	 * Log out current user
	 * Invalidates session
	 */
	logout: protectedProcedure.mutation(async ({ ctx }) => {
		try {
			await auth.api.signOut({
				headers: ctx.headers,
			});

			return {
				success: true,
				message: "Logged out successfully",
			};
		} catch (error) {
			console.error("Logout error:", error);
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "Failed to log out",
			});
		}
	}),

	/**
	 * Get current user session and profile
	 */
	getSession: protectedProcedure.query(async ({ ctx }) => {
		try {
			// Session already validated by protectedProcedure
			const userId = ctx.session.user.id;

			// Fetch user profile
			const [profile] = await db
				.select()
				.from(userProfile)
				.where(eq(userProfile.userId, userId));

			if (!profile) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "User profile not found",
				});
			}

			return {
				user: {
					id: userId,
					email: ctx.session.user.email,
					displayName: profile.displayName,
					role: profile.role,
					mfaEnabled: profile.mfaEnabled,
					bio: profile.bio,
					createdAt: profile.createdAt,
				},
			};
		} catch (error) {
			console.error("Get session error:", error);
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "Failed to fetch session",
			});
		}
	}),

	/**
	 * Update user profile
	 */
	updateProfile: protectedProcedure
		.input(
			z.object({
				displayName: z.string().min(2).optional(),
				bio: z.string().max(500).optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			try {
				const userId = ctx.session.user.id;

				const [updated] = await db
					.update(userProfile)
					.set({
						...input,
						updatedAt: new Date(),
					})
					.where(eq(userProfile.userId, userId))
					.returning();

				return {
					success: true,
					profile: updated,
				};
			} catch (error) {
				console.error("Update profile error:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to update profile",
				});
			}
		}),
});
