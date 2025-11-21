import { describe, expect, it } from "vitest";
import * as schema from "./index";

/**
 * Schema Definition Tests
 * Ensures all tables and relations are properly defined
 */
describe("Database Schema", () => {
	describe("Table Definitions", () => {
		it("should export all Better-Auth tables", () => {
			expect(schema.user).toBeDefined();
			expect(schema.session).toBeDefined();
			expect(schema.account).toBeDefined();
			expect(schema.verification).toBeDefined();
		});

		it("should export user profile table", () => {
			expect(schema.userProfile).toBeDefined();
			expect(schema.userRoleEnum).toBeDefined();
		});

		it("should export agent tables", () => {
			expect(schema.agents).toBeDefined();
			expect(schema.media).toBeDefined();
			expect(schema.mediaTypeEnum).toBeDefined();
		});

		it("should export all relations", () => {
			expect(schema.userProfileRelations).toBeDefined();
			expect(schema.agentRelations).toBeDefined();
			expect(schema.mediaRelations).toBeDefined();
		});
	});

	describe("User Profile Schema", () => {
		it("should have required fields", () => {
			const fields = Object.keys(schema.userProfile);
			expect(fields).toContain("id");
			expect(fields).toContain("userId");
			expect(fields).toContain("role");
			expect(fields).toContain("displayName");
		});
	});

	describe("Agents Schema", () => {
		it("should have required fields", () => {
			const fields = Object.keys(schema.agents);
			expect(fields).toContain("id");
			expect(fields).toContain("name");
			expect(fields).toContain("description");
			expect(fields).toContain("summary");
			expect(fields).toContain("price");
			expect(fields).toContain("authorId");
		});
	});

	describe("Enums", () => {
		it("should define user role enum", () => {
			expect(schema.userRoleEnum).toBeDefined();
		});

		it("should define media type enum", () => {
			expect(schema.mediaTypeEnum).toBeDefined();
		});
	});
});
