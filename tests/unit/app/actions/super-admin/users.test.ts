import { describe, it, expect, vi, beforeEach } from "vitest";
import { enrichUsersWithOrgRoles } from "@/app/actions/super-admin/users";

const { mockSelect, mockFrom, mockWhere, mockGroupBy } = vi.hoisted(() => {
  const mockQueryBuilder: any = {
    select: vi.fn(),
    from: vi.fn(),
    where: vi.fn(),
    groupBy: vi.fn(),
  };

  mockQueryBuilder.select.mockImplementation(() => mockQueryBuilder);
  mockQueryBuilder.from.mockImplementation(() => mockQueryBuilder);
  mockQueryBuilder.where.mockImplementation(() => mockQueryBuilder);
  mockQueryBuilder.groupBy.mockImplementation(() => mockQueryBuilder);

  return {
    mockSelect: mockQueryBuilder.select,
    mockFrom: mockQueryBuilder.from,
    mockWhere: mockQueryBuilder.where,
    mockGroupBy: mockQueryBuilder.groupBy,
    mockQueryBuilder,
  };
});

vi.mock("@/lib/db", () => ({
  db: {
    select: mockSelect,
    from: mockFrom,
    where: mockWhere,
    groupBy: mockGroupBy,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {},
  orgMembers: { userId: "mock-userId", role: "mock-role" },
  organizations: { ownerId: "mock-ownerId" },
}));

vi.mock("drizzle-orm", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...(actual as any),
    inArray: vi.fn().mockReturnValue("mock-inArray"),
    sql: Object.assign(
      vi.fn().mockReturnValue({ as: vi.fn().mockReturnValue("mock-sql") }),
      {
        as: vi.fn(),
      },
    ),
  };
});

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: vi.fn(),
}));

vi.mock("@/app/actions/super-admin/_shared", () => ({
  requireAdmin: vi.fn().mockResolvedValue({ success: true }),
}));

describe("enrichUsersWithOrgRoles", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should handle empty user array", async () => {
    const result = await enrichUsersWithOrgRoles([]);
    expect(result).toEqual([]);
    expect(mockSelect).not.toHaveBeenCalled();
  });

  it("should accurately map organization roles with correct priority", async () => {
    const users = [
      { id: "1", role: "user" }, // owner
      { id: "2", role: "user" }, // admin
      { id: "3", role: "user" }, // member
      { id: "4", role: "user" }, // none
      { id: "5", role: "super-admin" }, // super-admin
    ];

    let groupByCallCount = 0;
    mockGroupBy.mockImplementation(() => {
      groupByCallCount++;
      return Promise.resolve([
        { userId: "1", role: "member" },
        { userId: "2", role: "admin" },
        { userId: "3", role: "member" },
      ]);
    });

    mockWhere.mockImplementation(() => {
      if (groupByCallCount > 0) {
        return Promise.resolve([{ ownerId: "1" }]);
      }
      return { groupBy: mockGroupBy }; // return object with groupBy to continue chain
    });

    const result = await enrichUsersWithOrgRoles(users);

    expect(result).toEqual([
      { id: "1", role: "user", orgRole: "owner" },
      { id: "2", role: "user", orgRole: "admin" },
      { id: "3", role: "user", orgRole: "member" },
      { id: "4", role: "user", orgRole: null },
      { id: "5", role: "super-admin", orgRole: null },
    ]);
  });
});
