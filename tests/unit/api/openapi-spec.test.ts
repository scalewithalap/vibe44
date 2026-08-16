/**
 * =============================================================================
 * OPENAPI SPEC UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/api/openapi.ts — verifies the openApiSpec object conforms
 * to required OpenAPI 3.0 structure and contains critical fields.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { openApiSpec } from "@/lib/api/openapi";

// =============================================================================
// SPEC STRUCTURE
// =============================================================================

describe("openApiSpec", () => {
  describe("root fields", () => {
    it("should have openapi version string starting with 3.0", () => {
      expect(openApiSpec.openapi).toMatch(/^3\.0\.\d+$/);
    });

    it("should have an info object", () => {
      expect(openApiSpec.info).toBeDefined();
      expect(typeof openApiSpec.info).toBe("object");
    });

    it("should have paths object", () => {
      expect(openApiSpec.paths).toBeDefined();
      expect(typeof openApiSpec.paths).toBe("object");
    });

    it("should have components object", () => {
      expect(openApiSpec.components).toBeDefined();
    });
  });

  // ===========================================================================
  // INFO
  // ===========================================================================

  describe("info", () => {
    it("should have a non-empty title", () => {
      expect(openApiSpec.info.title).toBeTruthy();
      expect(typeof openApiSpec.info.title).toBe("string");
    });

    it("should have a version", () => {
      expect(openApiSpec.info.version).toBeTruthy();
    });

    it("should have a description", () => {
      expect(openApiSpec.info.description).toBeTruthy();
    });

    it("should have contact info with email", () => {
      expect(openApiSpec.info.contact).toBeDefined();
      expect(openApiSpec.info.contact.email).toBeTruthy();
    });
  });

  // ===========================================================================
  // SERVERS
  // ===========================================================================

  describe("servers", () => {
    it("should have at least one server entry", () => {
      expect(openApiSpec.servers.length).toBeGreaterThanOrEqual(1);
    });

    it("should have a URL ending with /api", () => {
      expect(openApiSpec.servers[0].url).toMatch(/\/api$/);
    });
  });

  // ===========================================================================
  // CRITICAL PATHS
  // ===========================================================================

  describe("paths", () => {
    it("should define /health endpoint", () => {
      expect(openApiSpec.paths["/health"]).toBeDefined();
      expect(openApiSpec.paths["/health"].get).toBeDefined();
    });

    it("should define /user/profile endpoint", () => {
      expect(openApiSpec.paths["/user/profile"]).toBeDefined();
    });

    it("should define /billing/checkout endpoint", () => {
      expect(openApiSpec.paths["/billing/checkout"]).toBeDefined();
    });

    it("should define /support/tickets endpoint", () => {
      expect(openApiSpec.paths["/support/tickets"]).toBeDefined();
    });

    it("should require bearerAuth on authenticated endpoints", () => {
      const profileGet = openApiSpec.paths["/user/profile"].get;
      expect(profileGet.security).toEqual(
        expect.arrayContaining([{ bearerAuth: [] }]),
      );
    });
  });

  // ===========================================================================
  // SECURITY SCHEMES
  // ===========================================================================

  describe("security schemes", () => {
    it("should define bearerAuth security scheme", () => {
      expect(openApiSpec.components.securitySchemes.bearerAuth).toBeDefined();
      expect(openApiSpec.components.securitySchemes.bearerAuth.type).toBe(
        "http",
      );
      expect(openApiSpec.components.securitySchemes.bearerAuth.scheme).toBe(
        "bearer",
      );
    });
  });

  // ===========================================================================
  // SCHEMAS
  // ===========================================================================

  describe("schemas", () => {
    const requiredSchemas = [
      "HealthResponse",
      "DependencyStatus",
      "Profile",
      "ApiKey",
      "Subscription",
      "Invoice",
      "SupportTicket",
    ];

    for (const schema of requiredSchemas) {
      it(`should define ${schema} schema`, () => {
        const schemas = openApiSpec.components.schemas as Record<
          string,
          { type: string }
        >;
        expect(schemas[schema]).toBeDefined();
        expect(schemas[schema].type).toBe("object");
      });
    }

    it("should document only supported profile roles", () => {
      const schemas = openApiSpec.components.schemas as Record<
        string,
        { properties?: Record<string, { enum?: string[] }> }
      >;

      expect(schemas.Profile.properties?.role?.enum).toEqual([
        "user",
        "super-admin",
      ]);
    });
  });

  // ===========================================================================
  // TAGS
  // ===========================================================================

  describe("tags", () => {
    it("should define all required tag groups", () => {
      const tagNames = openApiSpec.tags.map((t: { name: string }) => t.name);
      expect(tagNames).toContain("Health");
      expect(tagNames).toContain("User");
      expect(tagNames).toContain("Billing");
      expect(tagNames).toContain("Support");
      expect(tagNames).toContain("Admin");
    });
  });
});
