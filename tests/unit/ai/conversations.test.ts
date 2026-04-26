import { describe, expect, it, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
  select: vi.fn(),
  from: vi.fn(),
  where: vi.fn(),
  limit: vi.fn(),
  eq: vi.fn((column, value) => ({ column, value })),
  and: vi.fn((...clauses) => ({ clauses })),
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: mocks.select,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  aiConversations: {
    id: "ai_conversations.id",
    userId: "ai_conversations.user_id",
  },
  aiMessages: {},
  profiles: {},
}));

vi.mock("drizzle-orm", () => ({
  eq: mocks.eq,
  and: mocks.and,
  desc: vi.fn(),
  sql: vi.fn(),
}));

import { getConversationForUser } from "@/lib/ai/conversations";

describe("getConversationForUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.select.mockReturnValue({ from: mocks.from });
    mocks.from.mockReturnValue({ where: mocks.where });
    mocks.where.mockReturnValue({ limit: mocks.limit });
  });

  it("returns a conversation only when the id belongs to the user", async () => {
    mocks.limit.mockResolvedValueOnce([{ id: "conv_123" }]);

    const result = await getConversationForUser("conv_123", "user_123");

    expect(result).toEqual({ id: "conv_123" });
    expect(mocks.eq).toHaveBeenCalledWith("ai_conversations.id", "conv_123");
    expect(mocks.eq).toHaveBeenCalledWith("ai_conversations.user_id", "user_123");
    expect(mocks.and).toHaveBeenCalled();
  });

  it("returns null when the conversation is not owned by the user", async () => {
    mocks.limit.mockResolvedValueOnce([]);

    const result = await getConversationForUser("conv_other", "user_123");

    expect(result).toBeNull();
  });
});
