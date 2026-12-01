import { randomUUID } from "node:crypto";
import { once } from "node:events";
import type { Server } from "node:http";
import express from "express";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chatMessagesTable, db } from "@workspace/db";

const testState = vi.hoisted(() => ({
  userId: "",
  reply: "Request an itemized out-the-door price before you compare offers.",
}));

vi.mock("@clerk/express", () => ({
  getAuth: () => ({ userId: testState.userId }),
}));

import functionsRouter from "../functions";

const nativeFetch = globalThis.fetch;
const originalOpenAiKey = process.env.OPENAI_API_KEY;
let server: Server | undefined;

function controlledProviderResponse() {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: testState.reply } }],
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    },
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use("/api/fn", functionsRouter);

  server = app.listen(0);
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not determine the test server port");
  }

  return `http://127.0.0.1:${address.port}`;
}

describe("Daash chat persistence", () => {
  beforeEach(() => {
    testState.userId = `daash-refresh-test-${randomUUID()}`;
    process.env.OPENAI_API_KEY = "test-openai-key";
    vi.stubGlobal(
      "fetch",
      vi.fn((input: string | URL | Request, init?: RequestInit) => {
        const url =
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.href
              : input.url;

        if (url === "https://api.openai.com/v1/chat/completions") {
          return Promise.resolve(controlledProviderResponse());
        }

        return nativeFetch(input, init);
      }),
    );
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => (error ? reject(error) : resolve()));
      });
      server = undefined;
    }

    await db
      .delete(chatMessagesTable)
      .where(eq(chatMessagesTable.userId, testState.userId));
    vi.unstubAllGlobals();

    if (originalOpenAiKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalOpenAiKey;
    }
  });

  it("stores one controlled assistant reply for the authenticated Daash route", async () => {
    const baseUrl = await startServer();
    const response = await nativeFetch(`${baseUrl}/api/fn/daash-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: "What should I request before comparing dealer offers?",
          },
        ],
      }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      content: testState.reply,
      citations: [],
    });

    const storedMessages = await db
      .select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.userId, testState.userId));
    const assistantMessages = storedMessages.filter(
      (message) => message.role === "assistant",
    );

    expect(assistantMessages).toHaveLength(1);
    expect(assistantMessages[0]).toMatchObject({
      userId: testState.userId,
      role: "assistant",
      content: testState.reply,
      citations: null,
    });
  });
});