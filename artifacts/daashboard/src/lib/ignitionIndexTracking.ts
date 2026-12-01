// Client-side tracking for Ignition Index signals.
// Persists to the user's profile so progress follows them across devices,
// with a localStorage cache for instant sync UI updates.

import { supabase } from "@/integrations/supabase/client";

const TOPICS_KEY = "daash.readTopics";
const TOOLS_KEY = "daash.toolsUsed";

function readSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function writeSet(key: string, set: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
    window.dispatchEvent(new CustomEvent("ignition-index-updated"));
  } catch {
    // ignore
  }
}

async function syncProgress(action: "get" | "merge" | "reset") {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return {
      readTopics: readSet(TOPICS_KEY),
      toolsUsed: readSet(TOOLS_KEY),
    };
  }

  const body =
    action === "merge"
      ? {
          action,
          read_topics: [...readSet(TOPICS_KEY)],
          tools_used: [...readSet(TOOLS_KEY)],
        }
      : { action };
  const { data, error } = await supabase.functions.invoke("ignition-progress", {
    body,
  });
  if (error) throw error;
  return {
    readTopics: new Set<string>(
      Array.isArray(data?.read_topics) ? data.read_topics : [],
    ),
    toolsUsed: new Set<string>(
      Array.isArray(data?.tools_used) ? data.tools_used : [],
    ),
  };
}

export function markTopicRead(slug: string) {
  if (!slug) return;
  const set = readSet(TOPICS_KEY);
  if (set.has(slug)) return;
  set.add(slug);
  writeSet(TOPICS_KEY, set);
  void syncProgress("merge").then((progress) => {
    writeSet(TOPICS_KEY, progress.readTopics);
    writeSet(TOOLS_KEY, progress.toolsUsed);
  }).catch((error) => {
    console.error("Failed to save topic completion:", error);
  });
}

export function getReadTopics(): Set<string> {
  return readSet(TOPICS_KEY);
}

export function markToolUsed(tool: "affordability" | "interest-rate") {
  const set = readSet(TOOLS_KEY);
  if (set.has(tool)) return;
  set.add(tool);
  writeSet(TOOLS_KEY, set);
  void syncProgress("merge").then((progress) => {
    writeSet(TOPICS_KEY, progress.readTopics);
    writeSet(TOOLS_KEY, progress.toolsUsed);
  }).catch((error) => {
    console.error("Failed to save tool completion:", error);
  });
}

export function getToolsUsed(): Set<string> {
  return readSet(TOOLS_KEY);
}

/**
 * Hydrate local cache from the user's profile. Merges server + local so
 * anything tracked while signed out isn't lost after signing in.
 */
export async function hydrateIgnitionProgressFromProfile(userId: string) {
  if (!userId) return;
  try {
    const server = await syncProgress("get");

    const localTopics = readSet(TOPICS_KEY);
    const localTools = readSet(TOOLS_KEY);

    const mergedTopics = new Set<string>([...server.readTopics, ...localTopics]);
    const mergedTools = new Set<string>([...server.toolsUsed, ...localTools]);

    writeSet(TOPICS_KEY, mergedTopics);
    writeSet(TOOLS_KEY, mergedTools);

    if (
      mergedTopics.size > server.readTopics.size ||
      mergedTools.size > server.toolsUsed.size
    ) {
      const confirmed = await syncProgress("merge");
      writeSet(TOPICS_KEY, confirmed.readTopics);
      writeSet(TOOLS_KEY, confirmed.toolsUsed);
    }
  } catch (error) {
    console.error("Failed to load Ignition Index progress:", error);
  }
}

/**
 * Reset all Ignition Index tracking progress (read topics and tools used)
 * from both localStorage and the user's profile. This leaves actual app data
 * (vehicles, budgets, credit score, etc.) untouched.
 */
export async function clearIgnitionProgress() {
  let userId: string | undefined;

  // Clear the local cache and notify the hook before waiting on the profile
  // request so the checklist updates immediately after confirmation.
  try {
    const { data: auth } = await supabase.auth.getUser();
    userId = auth.user?.id;
  } catch {
    // Continue with the local reset even if auth lookup is unavailable.
  }

  try {
    localStorage.removeItem(TOPICS_KEY);
    localStorage.removeItem(TOOLS_KEY);
  } catch {
    // Keep the update event below best effort if storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent("ignition-index-updated"));

  if (!userId) return;

  try {
    await syncProgress("reset");
  } catch (error) {
    console.error("Failed to reset Ignition Index progress:", error);
  }
}
