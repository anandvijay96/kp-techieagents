import { account, db, session, user, verification } from "@techieagents/db";
import { type BetterAuthOptions, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

/**
 * Better-Auth Configuration
 * Handles authentication with email/password and OAuth providers
 */
export const auth = betterAuth<BetterAuthOptions>({
	database: drizzleAdapter(db, {
		provider: "sqlite",
		schema: {
			user,
			session,
			account,
			verification,
		},
	}),
	trustedOrigins: [process.env.CORS_ORIGIN || ""],
	user: {
		additionalFields: {
			role: {
				type: "string",
				required: true,
				defaultValue: "ENGINEER",
				input: true, // Allow role to be set during sign-up
			},
		},
	},
	emailAndPassword: {
		enabled: true,
	},
	socialProviders: {
		// OAuth providers will be configured when credentials are available
		// google: {
		// 	clientId: process.env.GOOGLE_CLIENT_ID || "",
		// 	clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
		// },
		// github: {
		// 	clientId: process.env.GITHUB_CLIENT_ID || "",
		// 	clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
		// },
	},
	advanced: {
		defaultCookieAttributes: {
			sameSite: "lax", // Changed from "none" for local development
			secure: process.env.NODE_ENV === "production",
			httpOnly: true,
		},
	},
});
