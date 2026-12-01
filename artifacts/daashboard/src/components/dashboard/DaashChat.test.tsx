import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const controlledReply = {
  content: "Ask the dealer for a complete out-the-door price before comparing offers.",
  citations: ["https://example.com/daash-source"],
};

const testState = vi.hoisted(() => {
  const persistedMessages: Array<{
    user_id: string;
    role: "user" | "assistant";
    content: string;
    citations?: string[] | null;
  }> = [];
  const user = { id: "shopper-test-id" };
  const insert = vi.fn(async (message) => {
    persistedMessages.push(message);
    return { data: null, error: null };
  });
  const invoke = vi.fn(async () => {
    // This models the API server's ownership of the assistant row.
    persistedMessages.push({
      user_id: user.id,
      role: "assistant",
      ...controlledReply,
    });
    return { data: controlledReply, error: null };
  });

  return { persistedMessages, user, insert, invoke };
});

vi.mock("@/integrations/supabase/client", () => {
  const historyQuery = {
    eq: () => historyQuery,
    order: () => historyQuery,
    limit: async () => ({
      data: [...testState.persistedMessages],
      error: null,
    }),
  };

  return {
    supabase: {
      auth: {
        getUser: vi.fn(async () => ({ data: { user: testState.user } })),
      },
      from: vi.fn(() => ({
        select: () => historyQuery,
        insert: testState.insert,
      })),
      functions: {
        invoke: testState.invoke,
      },
    },
  };
});

vi.mock("@/hooks/useDaashUserContext", () => ({
  useDaashUserContext: () => null,
}));

vi.mock("@/hooks/useHasPurchased", () => ({
  useHasPurchased: () => ({ hasPurchased: true, loading: false }),
}));

import { DaashChat } from "./DaashChat";

describe("DaashChat", () => {
  beforeEach(() => {
    testState.persistedMessages.length = 0;
  });

  it("shows a returned Daash reply without persisting a second assistant history row", async () => {
    const firstPage = render(<DaashChat />);

    fireEvent.click(screen.getByRole("button"));
    const input = await screen.findByPlaceholderText("Ask Daash anything...");

    fireEvent.change(input, {
      target: { value: "How should I compare dealer offers?" },
    });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(
      await screen.findByText(controlledReply.content),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        testState.persistedMessages.filter(
          (message) => message.role === "assistant",
        ),
      ).toHaveLength(1);
    });

    expect(testState.invoke).toHaveBeenCalledOnce();
    expect(
      testState.persistedMessages.filter(
        (message) => message.role === "assistant",
      )[0],
    ).toMatchObject({
      user_id: testState.user.id,
      role: "assistant",
      ...controlledReply,
    });

    firstPage.unmount();
    render(<DaashChat />);
    fireEvent.click(screen.getByRole("button"));

    expect(
      await screen.findAllByText(controlledReply.content),
    ).toHaveLength(1);
  });
});