import type { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, profilesTable } from "@workspace/db";

const progressItems = z.array(z.string().trim().min(1).max(160)).max(100);

export const ignitionProgressRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("get") }),
  z.object({
    action: z.literal("merge"),
    read_topics: progressItems,
    tools_used: z.array(z.enum(["affordability", "interest-rate"])).max(2),
  }),
  z.object({ action: z.literal("reset") }),
]);

type StoredProgress = {
  readTopics: string[];
  toolsUsed: string[];
};

export function mergeIgnitionProgress(
  current: StoredProgress,
  incoming: { read_topics: string[]; tools_used: string[] },
): StoredProgress {
  return {
    readTopics: [...new Set([...current.readTopics, ...incoming.read_topics])],
    toolsUsed: [...new Set([...current.toolsUsed, ...incoming.tools_used])],
  };
}

export async function ignitionProgressHandler(
  req: Request,
  res: Response,
  userId: string,
) {
  const parsed = ignitionProgressRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid Ignition Index progress.",
    });
  }

  try {
    const profile = await db.transaction(async (tx) => {
      await tx
        .insert(profilesTable)
        .values({ userId })
        .onConflictDoNothing({ target: profilesTable.userId });

      const [current] = await tx
        .select()
        .from(profilesTable)
        .where(eq(profilesTable.userId, userId))
        .for("update")
        .limit(1);
      if (!current) throw new Error("Progress profile could not be initialized");

      if (parsed.data.action === "get") return current;

      const progress =
        parsed.data.action === "reset"
          ? { readTopics: [], toolsUsed: [] }
          : mergeIgnitionProgress(current, parsed.data);

      const [updated] = await tx
        .update(profilesTable)
        .set({
          readTopics: progress.readTopics,
          toolsUsed: progress.toolsUsed,
          updatedAt: new Date(),
        })
        .where(eq(profilesTable.userId, userId))
        .returning();
      if (!updated) throw new Error("Ignition Index progress update was not confirmed");
      return updated;
    });

    return res.json({
      read_topics: profile.readTopics,
      tools_used: profile.toolsUsed,
    });
  } catch (error) {
    req.log.error({ error }, "Ignition Index progress update failed");
    return res.status(500).json({
      error: "Ignition Index progress could not be saved. Please try again.",
    });
  }
}