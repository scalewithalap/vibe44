/**
 * =============================================================================
 * PROJECT SCHEMAS — UNIT TESTS
 * =============================================================================
 *
 * Tests for getProjectSchemas (create, update, delete) from lib/validations.
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { getProjectSchemas } from "@/lib/validations";

// Stub translation function — returns the key as the error message
const t = (key: string) => key;

const schemas = getProjectSchemas(t);

// =============================================================================
// CREATE SCHEMA
// =============================================================================

describe("getProjectSchemas → create", () => {
  it("accepts valid input", () => {
    const result = schemas.create.safeParse({
      title: "My Project",
      description: "A test project",
      status: "active",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty title", () => {
    const result = schemas.create.safeParse({
      title: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("titleRequired");
    }
  });

  it("rejects title exceeding 100 chars", () => {
    const result = schemas.create.safeParse({
      title: "a".repeat(101),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("titleTooLong");
    }
  });

  it("defaults status to 'active'", () => {
    const result = schemas.create.safeParse({ title: "Test" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("active");
    }
  });

  it("rejects invalid status enum value", () => {
    const result = schemas.create.safeParse({
      title: "Test",
      status: "invalid_status",
    });
    expect(result.success).toBe(false);
  });

  it("allows optional description", () => {
    const result = schemas.create.safeParse({ title: "No Desc" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBeUndefined();
    }
  });
});

// =============================================================================
// UPDATE SCHEMA
// =============================================================================

describe("getProjectSchemas → update", () => {
  const validUUID = "550e8400-e29b-41d4-a716-446655440000";

  it("accepts valid partial update", () => {
    const result = schemas.update.safeParse({
      id: validUUID,
      title: "Updated Title",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid UUID", () => {
    const result = schemas.update.safeParse({
      id: "not-a-uuid",
      title: "Updated",
    });
    expect(result.success).toBe(false);
  });

  it("allows nullable description", () => {
    const result = schemas.update.safeParse({
      id: validUUID,
      description: null,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBeNull();
    }
  });
});

// =============================================================================
// DELETE SCHEMA
// =============================================================================

describe("getProjectSchemas → delete", () => {
  it("accepts valid UUID", () => {
    const result = schemas.delete.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid UUID", () => {
    const result = schemas.delete.safeParse({ id: "bad-id" });
    expect(result.success).toBe(false);
  });

  it("rejects missing id", () => {
    const result = schemas.delete.safeParse({});
    expect(result.success).toBe(false);
  });
});
