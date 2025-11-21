import "dotenv/config";
import { trpcServer } from "@hono/trpc-server";
import { appRouter } from "@techieagents/api";
import { createContext } from "@techieagents/api/context";
import { auth } from "@techieagents/auth";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

// Debug: Log router structure
console.log(
	"🔍 AppRouter procedures:",
	Object.keys(appRouter._def.procedures || {}),
);

const app = new Hono();

app.use(logger());
app.use(
	"/*",
	cors({
		origin: process.env.CORS_ORIGIN || "",
		allowMethods: ["GET", "POST", "OPTIONS"],
		allowHeaders: ["Content-Type", "Authorization"],
		credentials: true,
	}),
);

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.use(
	"/trpc/*",
	trpcServer({
		router: appRouter,
		createContext: (_opts, context) => {
			return createContext({ context });
		},
	}),
);

app.get("/", (c) => {
	return c.text("OK");
});

export default app;
